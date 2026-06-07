import OpenAI from "openai";

// 创建 OpenAI 客户端
export function createOpenAIClient(apiKey: string, baseURL?: string): OpenAI {
  return new OpenAI({ apiKey, baseURL });
}

// 默认单例（使用环境变量，作为 fallback）
const envApiKey = process.env.LLM_API_KEY || process.env.OPENAI_API_KEY;
export const openai = envApiKey
  ? new OpenAI({
      apiKey: envApiKey,
      baseURL: process.env.LLM_BASE_URL || process.env.OPENAI_BASE_URL,
    })
  : null;
