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

  // mimo TTS 返回格式
  const result = await response.json();
  console.log("mimo TTS 响应:", JSON.stringify(result, null, 2).slice(0, 500));

  // 尝试从响应中提取音频
  const message = result.choices?.[0]?.message;

  // 检查各种可能的音频格式
  if (message?.audio) {
    const audioData = message.audio;

    // 如果是字符串（base64）
    if (typeof audioData === "string") {
      const audioBuffer = Buffer.from(audioData, "base64");
      return { audioBuffer, contentType: "audio/mpeg" };
    }

    // 如果是对象，可能包含 data 或 url 字段
    if (typeof audioData === "object") {
      if (audioData.data) {
        const audioBuffer = Buffer.from(audioData.data, "base64");
        return { audioBuffer, contentType: audioData.content_type || "audio/mpeg" };
      }
      if (audioData.url) {
        // 如果返回的是 URL，需要再次请求获取音频
        const audioResponse = await fetch(audioData.url);
        const arrayBuffer = await audioResponse.arrayBuffer();
        return {
          audioBuffer: Buffer.from(arrayBuffer),
          contentType: "audio/mpeg",
        };
      }
    }
  }

  // 如果 message.content 包含音频数据
  if (message?.content && typeof message.content === "string") {
    // 可能是 base64 编码的音频
    try {
      const audioBuffer = Buffer.from(message.content, "base64");
      if (audioBuffer.length > 100) {
        return { audioBuffer, contentType: "audio/mpeg" };
      }
    } catch {
      // 不是 base64，忽略
    }
  }

  throw new Error("mimo TTS 响应格式不支持: " + JSON.stringify(result).slice(0, 200));
}

export async function synthesizeSpeech(
  text: string,
  voice?: string
): Promise<SynthesizeResult> {
  const { getTTSConfig } = await import("@/lib/settings");
  const config = await getTTSConfig();

  // mimo 只需要简单音色名，其他提供商需要 模型名:角色名 格式
  let ttsVoice: string;
  if (voice) {
    ttsVoice = voice;
  } else if (config.provider === "mimo") {
    ttsVoice = config.voice || "Mia";
  } else {
    ttsVoice = config.voice || `${config.model}:alex`;
  }

  console.log("TTS 调试:", {
    provider: config.provider,
    apiKeyPrefix: config.apiKey ? config.apiKey.slice(0, 8) + "..." : "undefined",
    baseURL: config.baseURL,
    model: config.model,
    voice: ttsVoice,
    textLength: text.length,
  });

  if (!config.apiKey) {
    throw new Error("TTS API Key 未配置");
  }

  if (config.provider === "mimo") {
    return synthesizeWithMimo(
      text,
      config.apiKey,
      config.baseURL || "https://api.xiaomimimo.com/v1",
      config.model || "mimo-v2.5-tts",
      ttsVoice
    );
  }

  return synthesizeWithOpenAI(text, config.apiKey, config.baseURL, config.model, ttsVoice);
}
