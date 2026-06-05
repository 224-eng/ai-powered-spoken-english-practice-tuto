export interface TranscriptionResult {
  text: string;
  duration?: number;
}

export async function transcribeAudio(
  audioBlob: Blob
): Promise<TranscriptionResult> {
  const apiKey = process.env.ASR_API_KEY || process.env.SILICONFLOW_API_KEY || process.env.OPENAI_API_KEY;
  const baseURL = process.env.ASR_BASE_URL || process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.ASR_MODEL || process.env.WHISPER_MODEL || "whisper-1";

  console.log("ASR 调试:", {
    apiKeyPrefix: apiKey ? apiKey.slice(0, 8) + "..." : "undefined",
    baseURL,
    model,
    blobSize: audioBlob.size,
  });

  // 将 Blob 转换为 Buffer
  const arrayBuffer = await audioBlob.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // 手动构建 multipart/form-data
  const boundary = `----FormBoundary${Date.now()}`;
  const filename = "audio.webm";

  const parts: Buffer[] = [];

  // file 字段
  parts.push(
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: ${audioBlob.type || "audio/webm"}\r\n\r\n`
    )
  );
  parts.push(buffer);
  parts.push(Buffer.from("\r\n"));

  // model 字段
  parts.push(
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="model"\r\n\r\n${model}\r\n`
    )
  );

  // language 字段
  parts.push(
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="language"\r\n\r\nen\r\n`
    )
  );

  // 结束标记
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
    console.error(`ASR 错误 (${response.status}):`, errorText);
    throw new Error(`语音识别失败: ${response.status} ${errorText}`);
  }

  const result = await response.json();
  return { text: result.text };
}
