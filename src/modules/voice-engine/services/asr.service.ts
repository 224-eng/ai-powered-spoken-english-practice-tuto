export interface TranscriptionResult {
  text: string;
  duration?: number;
}

// 清理 ASR 返回文本中的思考标签和多余格式
function cleanASRText(text: string): string {
  return text
    .replace(/<think>[\s\S]*?<\/think>/g, "")
    .replace(/<chinese>[\s\S]*?<\/chinese>/g, "")
    .replace(/<english>[\s\S]*?<\/english>/g, "")
    .replace(/<[^>]+>/g, "") // 清理其他 XML 标签
    .replace(/^\d+\.\s*/, "") // 清理开头的编号，如 "1. "
    .trim();
}

// OpenAI Whisper 格式
async function transcribeWithOpenAI(
  audioBlob: Blob,
  apiKey: string,
  baseURL: string,
  model: string
): Promise<TranscriptionResult> {
  const arrayBuffer = await audioBlob.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const boundary = `----FormBoundary${Date.now()}`;
  const filename = "audio.webm";

  const parts: Buffer[] = [];
  parts.push(
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: ${audioBlob.type || "audio/webm"}\r\n\r\n`
    )
  );
  parts.push(buffer);
  parts.push(Buffer.from("\r\n"));
  parts.push(
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="model"\r\n\r\n${model}\r\n`
    )
  );
  parts.push(
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="language"\r\n\r\nen\r\n`
    )
  );
  parts.push(Buffer.from(`--${boundary}--\r\n`));

  const body = Buffer.concat(parts);

  const response = await fetch(`${baseURL}/audio/transcriptions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": `multipart/form-data; boundary=${boundary}`,
    },
    body,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI ASR 错误 (${response.status}): ${errorText}`);
  }

  const result = await response.json();
  return { text: cleanASRText(result.text) };
}

// mimo-v2.5-asr 格式
async function transcribeWithMimo(
  audioBlob: Blob,
  apiKey: string,
  baseURL: string,
  model: string
): Promise<TranscriptionResult> {
  // 将音频转换为 Base64
  const arrayBuffer = await audioBlob.arrayBuffer();
  const base64Audio = Buffer.from(arrayBuffer).toString("base64");

  // mimo 只支持 wav/mp3，浏览器录音是 webm，需要指定正确的 MIME
  // 尝试使用 audio/webm，如果不支持再报错
  const mimeType = audioBlob.type || "audio/webm";
  const dataUrl = `data:${mimeType};base64,${base64Audio}`;

  const requestBody = {
    model,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "input_audio",
            input_audio: {
              data: dataUrl,
            },
          },
        ],
      },
    ],
    asr_options: {
      language: "en",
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
    throw new Error(`mimo ASR 错误 (${response.status}): ${errorText}`);
  }

  const result = await response.json();

  // mimo 返回的是 chat completion 格式，需要从回复中提取文本
  let text = result.choices?.[0]?.message?.content || "";

  return { text: cleanASRText(text) };
}

export async function transcribeAudio(
  audioBlob: Blob
): Promise<TranscriptionResult> {
  const provider = process.env.ASR_PROVIDER || "openai";
  const apiKey =
    process.env.ASR_API_KEY ||
    process.env.SILICONFLOW_API_KEY ||
    process.env.OPENAI_API_KEY;
  const baseURL =
    process.env.ASR_BASE_URL ||
    process.env.OPENAI_BASE_URL ||
    "https://api.openai.com/v1";
  const model =
    process.env.ASR_MODEL || process.env.WHISPER_MODEL || "whisper-1";

  console.log("ASR 调试:", {
    provider,
    apiKeyPrefix: apiKey ? apiKey.slice(0, 8) + "..." : "undefined",
    baseURL,
    model,
    blobSize: audioBlob.size,
  });

  if (!apiKey) {
    throw new Error("ASR API Key 未配置");
  }

  if (provider === "mimo") {
    return transcribeWithMimo(
      audioBlob,
      apiKey,
      baseURL || "https://api.xiaomimimo.com/v1",
      model || "mimo-v2.5-asr"
    );
  }

  return transcribeWithOpenAI(audioBlob, apiKey, baseURL, model);
}
