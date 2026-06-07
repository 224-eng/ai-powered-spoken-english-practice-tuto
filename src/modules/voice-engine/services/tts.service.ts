export interface SynthesizeResult {
  audioBuffer: Buffer;
  contentType: string;
}

// OpenAI TTS 格式
async function synthesizeWithOpenAI(
  text: string,
  apiKey: string,
  baseURL: string,
  model: string,
  voice: string
): Promise<SynthesizeResult> {
  const response = await fetch(`${baseURL}/audio/speech`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      input: text,
      voice,
      response_format: "mp3",
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI TTS 错误 (${response.status}): ${errorText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return {
    audioBuffer: Buffer.from(arrayBuffer),
    contentType: "audio/mpeg",
  };
}

// mimo-v2.5-tts 格式（也使用 chat/completions 端点）
async function synthesizeWithMimo(
  text: string,
  apiKey: string,
  baseURL: string,
  model: string,
  voice: string
): Promise<SynthesizeResult> {
  const requestBody = {
    model,
    messages: [
      {
        role: "user",
        content: "请朗读以下内容",
      },
      {
        role: "assistant",
        content: text,
      },
    ],
    audio: {
      voice,
    },
  };

  const response = await fetch(`${baseURL}/chat/completions`, {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`mimo TTS 错误 (${response.status}): ${errorText}`);
  }

  // mimo TTS 可能返回 base64 音频或直接返回音频流
  const result = await response.json();

  // 尝试从响应中提取音频
  if (result.choices?.[0]?.message?.audio) {
    // 如果返回 base64 音频
    const base64Audio = result.choices[0].message.audio;
    const audioBuffer = Buffer.from(base64Audio, "base64");
    return { audioBuffer, contentType: "audio/mpeg" };
  }

  // 如果返回的是音频 URL 或其他格式，需要根据实际响应调整
  throw new Error("mimo TTS 响应格式不支持，请检查 API 文档");
}

export async function synthesizeSpeech(
  text: string,
  voice?: string
): Promise<SynthesizeResult> {
  const provider = process.env.TTS_PROVIDER || "openai";
  const apiKey =
    process.env.TTS_API_KEY ||
    process.env.SILICONFLOW_API_KEY ||
    process.env.OPENAI_API_KEY;
  const baseURL =
    process.env.TTS_BASE_URL ||
    process.env.OPENAI_BASE_URL ||
    "https://api.openai.com/v1";
  const model = process.env.TTS_MODEL || "tts-1";

  // mimo 只需要简单音色名，其他提供商需要 模型名:角色名 格式
  let ttsVoice: string;
  if (voice) {
    ttsVoice = voice;
  } else if (provider === "mimo") {
    ttsVoice = process.env.TTS_VOICE || "Mia";
  } else {
    ttsVoice = process.env.TTS_VOICE || `${model}:alex`;
  }

  console.log("TTS 调试:", {
    provider,
    apiKeyPrefix: apiKey ? apiKey.slice(0, 8) + "..." : "undefined",
    baseURL,
    model,
    voice: ttsVoice,
    textLength: text.length,
  });

  if (!apiKey) {
    throw new Error("TTS API Key 未配置");
  }

  if (provider === "mimo") {
    return synthesizeWithMimo(
      text,
      apiKey,
      baseURL || "https://api.xiaomimimo.com/v1",
      model || "mimo-v2.5-tts",
      ttsVoice
    );
  }

  return synthesizeWithOpenAI(text, apiKey, baseURL, model, ttsVoice);
}
