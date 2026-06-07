import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { getSceneById } from "@/modules/conversation/scenes";
import { getPersonaById, getDifficultyById } from "@/modules/conversation/personas";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    const { sessionId } = await params;

    // 查询会话详情
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        turns: {
          orderBy: { turnIndex: "asc" },
        },
        grammarCorrections: {
          orderBy: { turnIndex: "asc" },
        },
      },
    });

    if (!session) {
      return NextResponse.json(
        { success: false, error: "会话不存在" },
        { status: 404 }
      );
    }

    // 验证会话属于当前用户
    if (session.userId !== user.id) {
      return NextResponse.json(
        { success: false, error: "无权访问此会话" },
        { status: 403 }
      );
    }

    // 获取场景、人设、难度配置
    const scene = getSceneById(session.sceneId);
    const persona = getPersonaById(session.persona);
    const difficulty = getDifficultyById(session.difficulty);

    // 按 turnIndex 分组语法纠错
    const grammarByTurn: Record<number, typeof session.grammarCorrections> = {};
    for (const gc of session.grammarCorrections) {
      if (!grammarByTurn[gc.turnIndex]) grammarByTurn[gc.turnIndex] = [];
      grammarByTurn[gc.turnIndex].push(gc);
    }

    // 格式化返回数据
    const turns = session.turns.map((turn) => ({
      id: turn.id,
      turnIndex: turn.turnIndex,
      role: turn.role,
      text: turn.text,
      score: turn.score,
      createdAt: turn.createdAt.toISOString(),
      grammarCorrections: (grammarByTurn[turn.turnIndex] || []).map((gc) => ({
        original: gc.original,
        corrected: gc.corrected,
        explanation: gc.explanation,
        example: gc.example,
        severity: gc.severity,
      })),
    }));

    return NextResponse.json({
      success: true,
      data: {
        session: {
          id: session.id,
          sceneId: session.sceneId,
          sceneName: scene?.name || session.sceneId,
          sceneIcon: scene?.icon || "💬",
          persona: session.persona,
          personaName: persona?.name || session.persona,
          difficulty: session.difficulty,
          difficultyName: difficulty?.name || session.difficulty,
          status: session.status,
          totalTurns: session.totalTurns,
          startedAt: session.startedAt.toISOString(),
          endedAt: session.endedAt?.toISOString() || null,
        },
        turns,
      },
    });
  } catch (error) {
    console.error("查询会话详情失败:", error);
    return NextResponse.json(
      { success: false, error: "查询会话详情失败" },
      { status: 500 }
    );
  }
}
