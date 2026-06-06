import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    // 获取学习计划
    const learningPlan = await prisma.learningPlan.findUnique({
      where: { userId: user.id },
    });

    // 计算本周的开始时间（周一）
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - diffToMonday);
    weekStart.setHours(0, 0, 0, 0);

    // 计算今天的开始时间
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);

    // 查询本周完成的会话数
    const weeklySessions = await prisma.session.count({
      where: {
        userId: user.id,
        status: "completed",
        endedAt: {
          gte: weekStart,
        },
      },
    });

    // 查询今天的练习时长（秒）
    const todaySessions = await prisma.session.aggregate({
      where: {
        userId: user.id,
        status: "completed",
        endedAt: {
          gte: todayStart,
        },
      },
      _sum: {
        duration: true,
      },
    });

    const todayMinutes = Math.floor((todaySessions._sum.duration || 0) / 60);

    // 获取本周每天的练习情况
    const dailyStats = [];
    for (let i = 0; i < 7; i++) {
      const dayStart = new Date(weekStart);
      dayStart.setDate(weekStart.getDate() + i);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayStart.getDate() + 1);

      const count = await prisma.session.count({
        where: {
          userId: user.id,
          status: "completed",
          endedAt: {
            gte: dayStart,
            lt: dayEnd,
          },
        },
      });

      dailyStats.push({
        date: dayStart.toISOString().split("T")[0],
        count,
        isToday: dayStart.toDateString() === now.toDateString(),
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        weeklyGoal: learningPlan?.weeklyGoal || 5,
        dailyMinutesGoal: learningPlan?.dailyMinutes || 15,
        weeklySessions,
        todayMinutes,
        dailyStats,
      },
    });
  } catch (error) {
    console.error("获取学习进度失败:", error);
    return NextResponse.json(
      { success: false, error: "获取学习进度失败" },
      { status: 500 }
    );
  }
}
