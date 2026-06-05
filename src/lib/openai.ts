import OpenAI from "openai";

// 优先使用 LLM_API_KEY，其次 OPENAI_API_KEY
const apiKey = process.env.LLM_API_KEY || process.env.OPENAI_API_KEY;
if (!apiKey) {
  throw new Error("Missing LLM_API_KEY or OPENAI_API_KEY environment variable");
}

export const openai = new OpenAI({
  apiKey,
  baseURL: process.env.LLM_BASE_URL || process.env.OPENAI_BASE_URL, // 可选：自定义 API endpoint
});
