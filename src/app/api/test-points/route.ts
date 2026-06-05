import { NextRequest, NextResponse } from "next/server";
import { pointsService } from "@/modules/user-data";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, averageScore, totalTurns } = body;

    const result = await pointsService.calculateAndAwardPoints(
      "default-user",
      sessionId || "test-session",
      averageScore || 85,
      totalTurns || 5
    );

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("积分测试失败:", error);
    return NextResponse.json(
      { success: false, error: "积分测试失败" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const points = await pointsService.getUserPoints("default-user");
    const history = await pointsService.getPointsHistory("default-user", { limit: 10 });

    return NextResponse.json({
      success: true,
      data: {
        totalPoints: points,
        history,
      },
    });
  } catch (error) {
    console.error("查询积分失败:", error);
    return NextResponse.json(
      { success: false, error: "查询积分失败" },
      { status: 500 }
    );
  }
}
