import Anthropic from "@anthropic-ai/sdk";

// 创建 Anthropic 客户端
export function createAnthropicClient(apiKey: string, baseURL?: string): Anthropic {
  return new Anthropic({ apiKey, baseURL });
}

// 默认单例（使用环境变量，作为 fallback）
const envApiKey = process.env.ANTHROPIC_API_KEY;
export const anthropic = envApiKey
  ? new Anthropic({
      apiKey: envApiKey,
      baseURL: process.env.ANTHROPIC_BASE_URL,
    })
  : null;
