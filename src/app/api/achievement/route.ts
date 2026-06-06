import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { achievementService } from "@/modules/achievement";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    const achievements = await achievementService.getAllAchievements(user.id);

    return NextResponse.json({
      success: true,
      data: achievements,
    });
  } catch (error) {
    console.error("获取成就列表失败:", error);
    return NextResponse.json(
      { success: false, error: "获取成就列表失败" },
      { status: 500 }
    );
  }
}
