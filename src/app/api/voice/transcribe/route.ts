import { NextRequest, NextResponse } from "next/server";
import { transcribeAudio } from "@/modules/voice-engine";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio");

    if (!audioFile || !(audioFile instanceof Blob)) {
      return NextResponse.json(
        { success: false, error: "缺少音频文件" },
        { status: 400 }
      );
    }

    const result = await transcribeAudio(audioFile);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("语音识别 API 错误:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "语音识别失败",
      },
      { status: 500 }
    );
  }
}
