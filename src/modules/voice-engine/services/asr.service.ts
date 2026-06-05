import { openai } from "@/lib/openai";

export interface TranscriptionResult {
  text: string;
  duration?: number;
}

export async function transcribeAudio(
  audioBlob: Blob
): Promise<TranscriptionResult> {
  try {
    // 将 Blob 转换为 File 对象（OpenAI API 需要）
    const audioFile = new File([audioBlob], "audio.webm", {
      type: audioBlob.type,
    });

    // 调用 OpenAI Whisper API
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: "whisper-1",
      language: "en", // 指定英语
      response_format: "json",
    });

    return {
      text: transcription.text,
    };
  } catch (error) {
    console.error("语音识别失败:", error);
    throw new Error(
      error instanceof Error ? error.message : "语音识别服务异常"
    );
  }
}

export async function transcribeAudioWithTimestamps(
  audioBlob: Blob
): Promise<TranscriptionResult & { words?: Array<{ word: string; start: number; end: number }> }> {
  try {
    const audioFile = new File([audioBlob], "audio.webm", {
      type: audioBlob.type,
    });

    // 使用 verbose_json 格式获取 word-level 时间戳
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: "whisper-1",
      language: "en",
      response_format: "verbose_json",
      timestamp_granularities: ["word"],
    });

    return {
      text: transcription.text,
      duration: transcription.duration,
      words: transcription.words as Array<{ word: string; start: number; end: number }>,
    };
  } catch (error) {
    console.error("语音识别失败:", error);
    throw new Error(
      error instanceof Error ? error.message : "语音识别服务异常"
    );
  }
}
