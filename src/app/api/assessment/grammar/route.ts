import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkGrammar } from "@/modules/assessment";

interface GrammarCheckRequest {
  sessionId: string;
  turnIndex: number;
  text: string;
  provider?: "openai" | "anthropic";
}

export async function POST(request: NextRequest) {
  try {
    const body: GrammarCheckRequest = await request.json();
    const { sessionId, turnIndex, text, provider } = body;

    if (!sessionId || turnIndex === undefined || !text) {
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

    // 调用语法纠错服务
    const grammarResult = await checkGrammar({
      text,
      context,
      provider,
    });

    // 如果有语法错误，保存到 GrammarCorrection 表
    if (grammarResult.hasErrors && grammarResult.corrections.length > 0) {
      await prisma.grammarCorrection.createMany({
        data: grammarResult.corrections.map((correction) => ({
          sessionId,
          turnIndex,
          original: correction.original,
          corrected: correction.corrected,
          explanation: correction.explanation,
          example: correction.example,
          severity: correction.severity,
        })),
      });
    }

    return NextResponse.json({
      success: true,
      data: grammarResult,
    });
  } catch (error) {
    console.error("语法检查失败:", error);
    return NextResponse.json(
      { success: false, error: "语法检查失败" },
      { status: 500 }
    );
  }
}
