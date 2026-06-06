import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pointsService } from "@/modules/user-data";
import { getCurrentUser } from "@/lib/session";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    const userId = user.id;

    // 获取积分历史
    const pointsHistory = await pointsService.getPointsHistory(userId, { limit: 10 });

    // 获取练习统计
    const totalSessions = await prisma.session.count({
      where: { userId },
    });

    const completedSessions = await prisma.session.count({
      where: { userId, status: "completed" },
    });

    const totalTurns = await prisma.session.aggregate({
      where: { userId, status: "completed" },
      _sum: { totalTurns: true },
    });

    const averageScore = await prisma.session.aggregate({
      where: { userId, status: "completed", averageScore: { gt: 0 } },
      _avg: { averageScore: true },
    });

    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          displayName: user.displayName || "学习者",
          avatarUrl: user.avatarUrl,
          totalPoints: user.totalPoints,
          createdAt: user.createdAt,
        },
        stats: {
          totalSessions,
          completedSessions,
          totalTurns: totalTurns._sum.totalTurns || 0,
          averageScore: Math.round(averageScore._avg.averageScore || 0),
        },
        pointsHistory,
      },
    });
  } catch (error) {
    console.error("获取用户信息失败:", error);
    return NextResponse.json(
      { success: false, error: "获取用户信息失败" },
      { status: 500 }
    );
  }
}
