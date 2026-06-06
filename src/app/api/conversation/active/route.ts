import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { getSceneById } from "@/modules/conversation/scenes";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    // 查询用户的活跃会话
    const activeSessions = await prisma.session.findMany({
      where: {
        userId: user.id,
        status: "active",
      },
      include: {
        turns: {
          orderBy: { turnIndex: "desc" },
          take: 1,
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    // 格式化返回数据
    const sessions = activeSessions.map((session) => {
      const scene = getSceneById(session.sceneId);
      const lastTurn = session.turns[0];

      return {
        id: session.id,
        sceneId: session.sceneId,
        sceneName: scene?.name || session.sceneId,
        sceneIcon: scene?.icon || "💬",
        persona: session.persona,
        difficulty: session.difficulty,
        totalTurns: session.totalTurns,
        startedAt: session.startedAt.toISOString(),
        lastMessage: lastTurn?.text || null,
        lastRole: lastTurn?.role || null,
      };
    });

    return NextResponse.json({
      success: true,
      data: { sessions },
    });
  } catch (error) {
    console.error("查询活跃会话失败:", error);
    return NextResponse.json(
      { success: false, error: "查询活跃会话失败" },
      { status: 500 }
    );
  }
}
