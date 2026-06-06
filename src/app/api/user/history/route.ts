import { NextRequest, NextResponse } from "next/server";
import { historyService } from "@/modules/user-data";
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

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const status = searchParams.get("status") || undefined;

    const result = await historyService.getHistory(user.id, {
      page,
      pageSize,
      status,
    });

    // 格式化时长显示
    const formattedItems = result.items.map((item) => ({
      ...item,
      durationFormatted: historyService.formatDuration(item.duration),
      averageScoreFormatted: Math.round(item.averageScore),
      startedAt: item.startedAt.toISOString(),
      endedAt: item.endedAt?.toISOString() || null,
    }));

    return NextResponse.json({
      success: true,
      data: {
        ...result,
        items: formattedItems,
      },
    });
  } catch (error) {
    console.error("查询历史记录失败:", error);
    return NextResponse.json(
      { success: false, error: "查询历史记录失败" },
      { status: 500 }
    );
  }
}
