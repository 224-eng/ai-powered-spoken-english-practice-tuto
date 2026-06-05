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
