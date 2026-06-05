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
  console.log("OpenAI 请求参数:", { model, maxTokens, temperature });
  console.log("消息数量:", messages.length);

  const response = await openai.chat.completions.create({
    model,
    messages,
    max_tokens: maxTokens,
    temperature,
  });

  console.log("OpenAI 原始响应:", JSON.stringify(response, null, 2));

  const choice = response.choices[0];
  const content = choice.message.content || "";

  console.log("提取的内容:", content);
  console.log("内容长度:", content.length);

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
