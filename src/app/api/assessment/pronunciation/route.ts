import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { assessPronunciation } from "@/modules/assessment";

interface PronunciationAssessmentRequest {
  sessionId: string;
  turnIndex: number;
  userText: string;
  expectedText: string;
  provider?: "openai" | "anthropic";
}

export async function POST(request: NextRequest) {
  try {
    const body: PronunciationAssessmentRequest = await request.json();
    const { sessionId, turnIndex, userText, expectedText, provider } = body;

    if (!sessionId || turnIndex === undefined || !userText) {
      return NextResponse.json(
        { success: false, error: "缺少必要参数" },
        { status: 400 }
      );
    }

    // 获取会话信息和对话上下文
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        turns: {
          where: { turnIndex: { lt: turnIndex } },
          orderBy: { turnIndex: "asc" },
          take: 6, // 最近6条消息作为上下文
        },
      },
    });

    if (!session) {
      return NextResponse.json(
        { success: false, error: "会话不存在" },
        { status: 404 }
      );
    }

    // 构建上下文
    const context = session.turns
      .map((turn) => `${turn.role === "user" ? "User" : "AI"}: ${turn.text}`)
      .join("\n");

    // 调用发音评分服务
    const scoreResult = await assessPronunciation({
      userText,
      expectedText,
      context,
      provider,
    });

    // 更新 Turn 表的分数
    await prisma.turn.updateMany({
      where: {
        sessionId,
        turnIndex,
        role: "user",
      },
      data: {
        score: scoreResult.overallScore,
      },
    });

    return NextResponse.json({
      success: true,
      data: scoreResult,
    });
  } catch (error) {
    console.error("发音评分失败:", error);
    return NextResponse.json(
      { success: false, error: "发音评分失败" },
      { status: 500 }
    );
  }
}
