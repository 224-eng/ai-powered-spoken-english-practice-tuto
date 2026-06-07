import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { openai, createOpenAIClient } from "./openai";
import { anthropic, createAnthropicClient } from "./anthropic";
import { getLLMConfig } from "./settings";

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

// 获取 OpenAI 客户端（优先数据库配置，回退环境变量单例）
async function getOpenAIClient(): Promise<OpenAI> {
  const config = await getLLMConfig();
  if (config.provider === "openai" && config.apiKey) {
    return createOpenAIClient(config.apiKey, config.baseURL);
  }
  if (openai) return openai;
  throw new Error("未配置 OpenAI API Key");
}

// 获取 Anthropic 客户端
async function getAnthropicClient(): Promise<Anthropic> {
  const config = await getLLMConfig();
  if (config.provider === "anthropic" && config.apiKey) {
    return createAnthropicClient(config.apiKey, config.baseURL);
  }
  if (anthropic) return anthropic;
  throw new Error("未配置 Anthropic API Key");
}

export async function chatCompletion(
  options: ChatCompletionOptions
): Promise<ChatCompletionResult> {
  const {
    messages,
    provider,
    model,
    maxTokens = 1024,
    temperature = 0.7,
  } = options;

  const config = await getLLMConfig();
  const selectedProvider = provider || config.provider;
  const selectedModel = model || config.model;

  if (selectedProvider === "openai") {
    const client = await getOpenAIClient();
    return await openaiChat(client, messages, selectedModel, maxTokens, temperature);
  } else {
    const client = await getAnthropicClient();
    return await anthropicChat(client, messages, selectedModel, maxTokens, temperature);
  }
}

async function openaiChat(
  client: OpenAI,
  messages: ChatMessage[],
  model: string,
  maxTokens: number,
  temperature: number
): Promise<ChatCompletionResult> {
  const response = await client.chat.completions.create({
    model,
    messages,
    max_tokens: maxTokens,
    temperature,
  });

  const choice = response.choices[0];
  let content = choice.message.content || "";
  // 推理模型（如 DeepSeek R1）可能把实际内容放在 reasoning_content 中
  if (!content && (choice.message as any).reasoning_content) {
    content = (choice.message as any).reasoning_content;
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
  client: Anthropic,
  messages: ChatMessage[],
  model: string,
  maxTokens: number,
  temperature: number
): Promise<ChatCompletionResult> {
  const systemMessage = messages.find((m) => m.role === "system");
  const nonSystemMessages = messages.filter((m) => m.role !== "system");

  const response = await client.messages.create({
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
    provider,
    model,
    maxTokens = 1024,
    temperature = 0.7,
  } = options;

  const config = await getLLMConfig();
  const selectedProvider = provider || config.provider;
  const selectedModel = model || config.model;

  if (selectedProvider === "openai") {
    const client = await getOpenAIClient();
    yield* openaiChatStream(client, messages, selectedModel, maxTokens, temperature);
  } else {
    const client = await getAnthropicClient();
    yield* anthropicChatStream(client, messages, selectedModel, maxTokens, temperature);
  }
}

async function* openaiChatStream(
  client: OpenAI,
  messages: ChatMessage[],
  model: string,
  maxTokens: number,
  temperature: number
): AsyncGenerator<StreamChunk> {
  const stream = await client.chat.completions.create({
    model,
    messages,
    max_tokens: maxTokens,
    temperature,
    stream: true,
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta;
    // 推理模型可能把内容放在 reasoning_content 中
    const content = delta?.content || (delta as any)?.reasoning_content || "";
    const done = chunk.choices[0]?.finish_reason !== null;
    yield { content, done };
  }
}

async function* anthropicChatStream(
  client: Anthropic,
  messages: ChatMessage[],
  model: string,
  maxTokens: number,
  temperature: number
): AsyncGenerator<StreamChunk> {
  const systemMessage = messages.find((m) => m.role === "system");
  const nonSystemMessages = messages.filter((m) => m.role !== "system");

  const stream = await client.messages.stream({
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
