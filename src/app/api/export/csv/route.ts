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

    // 获取用户的所有已完成会话
    const sessions = await prisma.session.findMany({
      where: {
        userId: user.id,
        status: "completed",
      },
      include: {
        turns: {
          where: { role: "user" },
          orderBy: { turnIndex: "asc" },
        },
      },
      orderBy: { startedAt: "desc" },
    });

    // 生成 CSV 内容
    const csvRows: string[] = [];

    // 添加标题行
    csvRows.push(
      "会话ID,场景,人设,难度,轮次,平均分,时长(秒),积分,开始时间,结束时间"
    );

    // 添加数据行
    for (const session of sessions) {
      const scene = getSceneById(session.sceneId);
      const row = [
        session.id,
        scene?.name || session.sceneId,
        session.persona,
        session.difficulty,
        session.totalTurns,
        Math.round(session.averageScore),
        session.duration,
        session.pointsEarned,
        session.startedAt.toISOString(),
        session.endedAt?.toISOString() || "",
      ].map((val) => `"${val}"`).join(",");

      csvRows.push(row);
    }

    // 生成 CSV 文件内容
    const csvContent = csvRows.join("\n");

    // 返回 CSV 文件
    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="speakeasy-practice-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("导出数据失败:", error);
    return NextResponse.json(
      { success: false, error: "导出数据失败" },
      { status: 500 }
    );
  }
}
