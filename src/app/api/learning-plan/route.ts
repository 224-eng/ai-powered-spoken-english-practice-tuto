import { NextRequest, NextResponse } from "next/server";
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

    // 获取用户的学习计划
    let learningPlan = await prisma.learningPlan.findUnique({
      where: { userId: user.id },
    });

    // 如果没有学习计划，创建默认计划
    if (!learningPlan) {
      learningPlan = await prisma.learningPlan.create({
        data: {
          userId: user.id,
          weeklyGoal: 5,
          dailyMinutes: 15,
          reminderEnabled: true,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: learningPlan,
    });
  } catch (error) {
    console.error("获取学习计划失败:", error);
    return NextResponse.json(
      { success: false, error: "获取学习计划失败" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { weeklyGoal, dailyMinutes, reminderEnabled, reminderTime } = body;

    // 验证参数
    if (weeklyGoal !== undefined && (weeklyGoal < 1 || weeklyGoal > 7)) {
      return NextResponse.json(
        { success: false, error: "每周目标应在 1-7 之间" },
        { status: 400 }
      );
    }

    if (dailyMinutes !== undefined && (dailyMinutes < 5 || dailyMinutes > 120)) {
      return NextResponse.json(
        { success: false, error: "每日目标应在 5-120 分钟之间" },
        { status: 400 }
      );
    }

    // 更新或创建学习计划
    const learningPlan = await prisma.learningPlan.upsert({
      where: { userId: user.id },
      update: {
        weeklyGoal,
        dailyMinutes,
        reminderEnabled,
        reminderTime,
      },
      create: {
        userId: user.id,
        weeklyGoal: weeklyGoal || 5,
        dailyMinutes: dailyMinutes || 15,
        reminderEnabled: reminderEnabled !== false,
        reminderTime,
      },
    });

    return NextResponse.json({
      success: true,
      data: learningPlan,
    });
  } catch (error) {
    console.error("更新学习计划失败:", error);
    return NextResponse.json(
      { success: false, error: "更新学习计划失败" },
      { status: 500 }
    );
  }
}
