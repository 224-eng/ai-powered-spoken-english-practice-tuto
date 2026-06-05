import type { TranscriptionResult } from "@/modules/voice-engine";

export async function transcribeAudioAPI(
  audioBlob: Blob
): Promise<TranscriptionResult> {
  const formData = new FormData();
  formData.append("audio", audioBlob);

  const response = await fetch("/api/voice/transcribe", {
    method: "POST",
    body: formData,
  });

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "语音识别失败");
  }

  return result.data;
}

export async function synthesizeSpeechAPI(
  text: string,
  voice?: string
): Promise<Blob> {
  const response = await fetch("/api/voice/synthesize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, voice }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "语音合成失败");
  }

  return response.blob();
}
