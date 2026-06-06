import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "20");
    const offset = (page - 1) * pageSize;

    // 获取排行榜数据（按积分降序）
    const users = await prisma.user.findMany({
      select: {
        id: true,
        displayName: true,
        avatarUrl: true,
        totalPoints: true,
        _count: {
          select: {
            sessions: {
              where: { status: "completed" },
            },
          },
        },
      },
      orderBy: { totalPoints: "desc" },
      skip: offset,
      take: pageSize,
    });

    // 获取每个用户的平均分
    const leaderboard = await Promise.all(
      users.map(async (u, index) => {
        const avgScore = await prisma.session.aggregate({
          where: {
            userId: u.id,
            status: "completed",
            averageScore: { gt: 0 },
          },
          _avg: { averageScore: true },
        });

        return {
          rank: offset + index + 1,
          id: u.id,
          displayName: u.displayName || "学习者",
          avatarUrl: u.avatarUrl,
          totalPoints: u.totalPoints,
          completedSessions: u._count.sessions,
          averageScore: Math.round(avgScore._avg.averageScore || 0),
          isCurrentUser: user?.id === u.id,
        };
      })
    );

    // 获取总用户数
    const total = await prisma.user.count();

    // 获取当前用户排名（如果不在当前页）
    let currentUserRank = null;
    if (user) {
      const higherUsers = await prisma.user.count({
        where: {
          totalPoints: { gt: user.totalPoints },
        },
      });
      currentUserRank = higherUsers + 1;
    }

    return NextResponse.json({
      success: true,
      data: {
        leaderboard,
        total,
        page,
        pageSize,
        hasMore: offset + pageSize < total,
        currentUserRank,
      },
    });
  } catch (error) {
    console.error("获取排行榜失败:", error);
    return NextResponse.json(
      { success: false, error: "获取排行榜失败" },
      { status: 500 }
    );
  }
}
