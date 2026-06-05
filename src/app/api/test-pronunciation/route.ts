import { NextRequest, NextResponse } from "next/server";
import { assessPronunciation } from "@/modules/assessment";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userText, expectedText, context } = body;

    const result = await assessPronunciation({
      userText: userText || "I am a software engineer and I like coding",
      expectedText: expectedText || "I am a software engineer and I enjoy programming",
      context: context || "The interviewer asked: What do you do for a living?",
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("评分测试失败:", error);
    return NextResponse.json(
      { success: false, error: "评分测试失败" },
      { status: 500 }
    );
  }
}
