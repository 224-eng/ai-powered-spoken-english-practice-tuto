import { NextResponse } from "next/server";
import { achievementService } from "@/modules/achievement";

export async function POST() {
  try {
    await achievementService.seedAchievements();

    return NextResponse.json({
      success: true,
      message: "成就数据初始化成功",
    });
  } catch (error) {
    console.error("初始化成就数据失败:", error);
    return NextResponse.json(
      { success: false, error: "初始化成就数据失败" },
      { status: 500 }
    );
  }
}
