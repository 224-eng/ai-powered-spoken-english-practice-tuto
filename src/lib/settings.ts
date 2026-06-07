import { prisma } from "./prisma";

// 从数据库读取配置，回退到环境变量
async function getSetting(key: string, envKey: string, fallback = ""): Promise<string> {
  try {
    const setting = await prisma.setting.findUnique({ where: { key } });
    // 数据库有非空值时使用数据库值；否则回退到环境变量
    if (setting?.value && setting.value.trim() !== "") return setting.value;
  } catch {
    // 数据库查询失败时回退到 env
  }
  return process.env[envKey] || fallback;
}

// 从数据库读取配置，回退到多个环境变量（按优先级）
async function getSettingMultiEnv(key: string, envKeys: string[], fallback = ""): Promise<string> {
  try {
    const setting = await prisma.setting.findUnique({ where: { key } });
    if (setting?.value && setting.value.trim() !== "") return setting.value;
  } catch {
    // ignore
  }
  for (const envKey of envKeys) {
    if (process.env[envKey]) return process.env[envKey];
  }
  return fallback;
}

export interface LLMConfig {
  provider: "openai" | "anthropic";
  apiKey: string;
  baseURL: string;
  model: string;
}

export async function getLLMConfig(): Promise<LLMConfig> {
  const provider = (await getSetting("llm_provider", "LLM_PROVIDER", "openai")) as "openai" | "anthropic";

  if (provider === "anthropic") {
    return {
      provider,
      apiKey: await getSetting("llm_api_key", "ANTHROPIC_API_KEY"),
      baseURL: await getSetting("llm_base_url", "ANTHROPIC_BASE_URL", "https://api.anthropic.com"),
      model: await getSetting("llm_model", "ANTHROPIC_MODEL", "claude-3-5-sonnet-20241022"),
    };
  }

  return {
    provider,
    apiKey: await getSettingMultiEnv("llm_api_key", ["LLM_API_KEY", "OPENAI_API_KEY"]),
    baseURL: await getSettingMultiEnv("llm_base_url", ["LLM_BASE_URL", "OPENAI_BASE_URL"], "https://api.openai.com/v1"),
    model: await getSettingMultiEnv("llm_model", ["LLM_MODEL", "OPENAI_MODEL"], "gpt-4o"),
  };
}

export interface ASRConfig {
  provider: string;
  apiKey: string;
  baseURL: string;
  model: string;
}

export async function getASRConfig(): Promise<ASRConfig> {
  return {
    provider: await getSetting("asr_provider", "ASR_PROVIDER", "openai"),
    apiKey: await getSettingMultiEnv("asr_api_key", ["ASR_API_KEY", "SILICONFLOW_API_KEY", "OPENAI_API_KEY"]),
    baseURL: await getSettingMultiEnv("asr_base_url", ["ASR_BASE_URL", "OPENAI_BASE_URL"], "https://api.openai.com/v1"),
    model: await getSetting("asr_model", "ASR_MODEL", "whisper-1"),
  };
}

export interface TTSConfig {
  provider: string;
  apiKey: string;
  baseURL: string;
  model: string;
  voice: string;
}

export async function getTTSConfig(): Promise<TTSConfig> {
  return {
    provider: await getSetting("tts_provider", "TTS_PROVIDER", "openai"),
    apiKey: await getSettingMultiEnv("tts_api_key", ["TTS_API_KEY", "SILICONFLOW_API_KEY", "OPENAI_API_KEY"]),
    baseURL: await getSettingMultiEnv("tts_base_url", ["TTS_BASE_URL", "OPENAI_BASE_URL"], "https://api.openai.com/v1"),
    model: await getSetting("tts_model", "TTS_MODEL", "tts-1"),
    voice: await getSetting("tts_voice", "TTS_VOICE", "alloy"),
  };
}
