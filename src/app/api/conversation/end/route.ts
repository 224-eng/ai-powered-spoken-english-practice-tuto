import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reportGenerator } from "@/modules/report";
import { achievementService } from "@/modules/achievement";
import { pointsService } from "@/modules/user-data/services/points.service";

interface EndConversationRequest {
  sessionId: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: EndConversationRequest = await request.json();
    const { sessionId } = body;

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: "缺少 sessionId" },
        { status: 400 }
      );
    }

    // 获取会话信息
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { turns: true },
    });

    if (!session) {
      return NextResponse.json(
        { success: false, error: "会话不存在" },
        { status: 404 }
      );
    }

    if (session.status !== "active") {
      return NextResponse.json(
        { success: false, error: "会话已结束" },
        { status: 400 }
      );
    }

    // 计算对话时长（秒）
    const now = new Date();
    const duration = Math.floor(
      (now.getTime() - session.startedAt.getTime()) / 1000
    );

    // 计算平均分（如果有评分的话）
    const scoredTurns = session.turns.filter((turn) => turn.score !== null);
    const averageScore =
      scoredTurns.length > 0
        ? scoredTurns.reduce((sum, turn) => sum + (turn.score || 0), 0) /
          scoredTurns.length
        : 0;

    // 更新会话状态
    const updatedSession = await prisma.session.update({
      where: { id: sessionId },
      data: {
        status: "completed",
        endedAt: now,
        duration,
        averageScore,
      },
    });

    // 计算并奖励积分
    let pointsResult = null;
    try {
      pointsResult = await pointsService.calculateAndAwardPoints(
        session.userId,
        sessionId,
        averageScore,
        session.totalTurns
      );
    } catch (err) {
      console.error("积分计算失败:", err);
    }

    // 自动生成报告（异步，不阻塞响应）
    reportGenerator.generateReport(sessionId).catch((err) => {
      console.error("自动生成报告失败:", err);
    });

    // 检查并解锁成就（异步，不阻塞响应）
    achievementService
      .checkAndUnlockAchievements(session.userId, sessionId)
      .catch((err) => {
        console.error("检查成就失败:", err);
      });

    return NextResponse.json({
      success: true,
      data: {
        sessionId: updatedSession.id,
        status: updatedSession.status,
        totalTurns: updatedSession.totalTurns,
        duration: updatedSession.duration,
        averageScore: updatedSession.averageScore,
        startedAt: updatedSession.startedAt,
        endedAt: updatedSession.endedAt,
        points: pointsResult
          ? {
              earned: pointsResult.pointsEarned,
              reason: pointsResult.reason,
              total: pointsResult.totalPoints,
            }
          : null,
      },
    });
  } catch (error) {
    console.error("结束对话失败:", error);
    return NextResponse.json(
      { success: false, error: "结束对话失败" },
      { status: 500 }
    );
  }
}
