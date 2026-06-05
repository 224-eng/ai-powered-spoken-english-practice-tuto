import { NextRequest, NextResponse } from "next/server";
import { synthesizeSpeech } from "@/modules/voice-engine";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, voice } = body;

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { success: false, error: "缺少文本内容" },
        { status: 400 }
      );
    }

    const result = await synthesizeSpeech(text, voice);

    return new NextResponse(new Uint8Array(result.audioBuffer), {
      status: 200,
      headers: {
        "Content-Type": result.contentType,
        "Content-Length": result.audioBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("语音合成 API 错误:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "语音合成失败",
      },
      { status: 500 }
    );
  }
}
