import { openai } from "./openai";
import { anthropic } from "./anthropic";

export type LLMProvider = "openai" | "anthropic";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatCompletionOptions {
  messages: ChatMessage[];
  provider?: LLMProvider;
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface ChatCompletionResult {
  content: string;
  provider: LLMProvider;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface StreamChunk {
  content: string;
  done: boolean;
}

const DEFAULT_MODELS: Record<LLMProvider, string> = {
  openai: process.env.LLM_MODEL || process.env.OPENAI_MODEL || "gpt-4o",
  anthropic: process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-20241022",
};

export async function chatCompletion(
  options: ChatCompletionOptions
): Promise<ChatCompletionResult> {
  const {
    messages,
    provider = "openai",
    model,
    maxTokens = 1024,
    temperature = 0.7,
  } = options;

  const selectedModel = model || DEFAULT_MODELS[provider];

  if (provider === "openai") {
    return await openaiChat(messages, selectedModel, maxTokens, temperature);
  } else {
    return await anthropicChat(messages, selectedModel, maxTokens, temperature);
  }
}

async function openaiChat(
  messages: ChatMessage[],
  model: string,
  maxTokens: number,
  temperature: number
): Promise<ChatCompletionResult> {
  const response = await openai.chat.completions.create({
    model,
    messages,
    max_tokens: maxTokens,
    temperature,
  });

  const choice = response.choices[0];

  // 优先使用 content，如果为空则尝试 reasoning_content（推理模型）
  let content = choice.message.content || "";
  if (!content && (choice.message as any).reasoning_content) {
    // 推理模型可能把实际内容放在 reasoning_content 中
    // 但通常 reasoning_content 是思考过程，不是最终答案
    // 如果 content 为空，说明 tokens 不够，需要增加 max_tokens
    console.warn("警告: content 为空，reasoning_content 存在，可能需要增加 max_tokens");
  }

  return {
    content,
    provider: "openai",
    model,
    usage: response.usage
      ? {
          promptTokens: response.usage.prompt_tokens,
          completionTokens: response.usage.completion_tokens,
          totalTokens: response.usage.total_tokens,
        }
      : undefined,
  };
}

async function anthropicChat(
  messages: ChatMessage[],
  model: string,
  maxTokens: number,
  temperature: number
): Promise<ChatCompletionResult> {
  // Anthropic requires system message to be separate
  const systemMessage = messages.find((m) => m.role === "system");
  const nonSystemMessages = messages.filter((m) => m.role !== "system");

  const response = await anthropic.messages.create({
    model,
    max_tokens: maxTokens,
    temperature,
    system: systemMessage?.content,
    messages: nonSystemMessages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
  });

  const content =
    response.content[0].type === "text" ? response.content[0].text : "";

  return {
    content,
    provider: "anthropic",
    model,
    usage: {
      promptTokens: response.usage.input_tokens,
      completionTokens: response.usage.output_tokens,
      totalTokens: response.usage.input_tokens + response.usage.output_tokens,
    },
  };
}

// 流式输出支持
export async function* chatCompletionStream(
  options: ChatCompletionOptions
): AsyncGenerator<StreamChunk> {
  const {
    messages,
    provider = "openai",
    model,
    maxTokens = 1024,
    temperature = 0.7,
  } = options;

  const selectedModel = model || DEFAULT_MODELS[provider];

  if (provider === "openai") {
    yield* openaiChatStream(messages, selectedModel, maxTokens, temperature);
  } else {
    yield* anthropicChatStream(messages, selectedModel, maxTokens, temperature);
  }
}

async function* openaiChatStream(
  messages: ChatMessage[],
  model: string,
  maxTokens: number,
  temperature: number
): AsyncGenerator<StreamChunk> {
  const stream = await openai.chat.completions.create({
    model,
    messages,
    max_tokens: maxTokens,
    temperature,
    stream: true,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || "";
    const done = chunk.choices[0]?.finish_reason !== null;
    yield { content, done };
  }
}

async function* anthropicChatStream(
  messages: ChatMessage[],
  model: string,
  maxTokens: number,
  temperature: number
): AsyncGenerator<StreamChunk> {
  const systemMessage = messages.find((m) => m.role === "system");
  const nonSystemMessages = messages.filter((m) => m.role !== "system");

  const stream = await anthropic.messages.stream({
    model,
    max_tokens: maxTokens,
    temperature,
    system: systemMessage?.content,
    messages: nonSystemMessages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
  });

  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      yield { content: event.delta.text, done: false };
    } else if (event.type === "message_stop") {
      yield { content: "", done: true };
    }
  }
}
