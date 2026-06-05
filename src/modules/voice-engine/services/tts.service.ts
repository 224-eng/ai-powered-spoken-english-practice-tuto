export interface SynthesizeResult {
  audioBuffer: Buffer;
  contentType: string;
}

export async function synthesizeSpeech(
  text: string,
  voice?: string
): Promise<SynthesizeResult> {
  const apiKey = process.env.TTS_API_KEY || process.env.SILICONFLOW_API_KEY || process.env.OPENAI_API_KEY;
  const baseURL = process.env.TTS_BASE_URL || process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.TTS_MODEL || "FunAudioLLM/CosyVoice2-0.5B";
  const defaultVoice = `${model}:alex`;
  const ttsVoice = voice || process.env.TTS_VOICE || defaultVoice;

  console.log("TTS 调试:", {
    apiKeyPrefix: apiKey ? apiKey.slice(0, 8) + "..." : "undefined",
    baseURL,
    model,
    voice: ttsVoice,
    textLength: text.length,
  });

  const response = await fetch(`${baseURL}/audio/speech`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      input: text,
      voice: ttsVoice,
      response_format: "mp3",
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`TTS 错误 (${response.status}):`, errorText);
    throw new Error(`语音合成失败: ${response.status} ${errorText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const audioBuffer = Buffer.from(arrayBuffer);

  return {
    audioBuffer,
    contentType: "audio/mpeg",
  };
}
