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
          orderBy: { turnIndex: "asc" },
        },
        report: true,
      },
      orderBy: { startedAt: "desc" },
    });

    // 生成报告内容
    let content = `SpeakEasy 英语口语练习报告\n`;
    content += `用户: ${user.displayName || user.email}\n`;
    content += `导出时间: ${new Date().toLocaleString("zh-CN")}\n`;
    content += `${"=".repeat(60)}\n\n`;

    // 统计概览
    const totalSessions = sessions.length;
    const totalTurns = sessions.reduce((sum, s) => sum + s.totalTurns, 0);
    const totalDuration = sessions.reduce((sum, s) => sum + s.duration, 0);
    const avgScore =
      sessions.length > 0
        ? Math.round(
            sessions.reduce((sum, s) => sum + s.averageScore, 0) / sessions.length
          )
        : 0;

    content += `练习概览\n`;
    content += `${"─".repeat(40)}\n`;
    content += `总练习次数: ${totalSessions}\n`;
    content += `总对话轮次: ${totalTurns}\n`;
    content += `总练习时长: ${formatDuration(totalDuration)}\n`;
    content += `平均发音分: ${avgScore}\n\n`;

    // 每次练习详情
    content += `练习详情\n`;
    content += `${"=".repeat(60)}\n\n`;

    for (const session of sessions) {
      const scene = getSceneById(session.sceneId);
      const sceneName = scene?.name || session.sceneId;

      content += `场景: ${sceneName}\n`;
      content += `时间: ${session.startedAt.toLocaleString("zh-CN")}\n`;
      content += `轮次: ${session.totalTurns}\n`;
      content += `平均分: ${Math.round(session.averageScore)}\n`;
      content += `时长: ${formatDuration(session.duration)}\n`;

      if (session.report) {
        content += `\n课后报告:\n${session.report.content}\n`;
      }

      content += `${"─".repeat(40)}\n\n`;
    }

    // 返回文本文件（可直接复制到 Word 或其他工具生成 PDF）
    return new NextResponse(content, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": `attachment; filename="speakeasy-report-${new Date().toISOString().split("T")[0]}.txt"`,
      },
    });
  } catch (error) {
    console.error("导出报告失败:", error);
    return NextResponse.json(
      { success: false, error: "导出报告失败" },
      { status: 500 }
    );
  }
}

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes === 0) {
    return `${remainingSeconds}秒`;
  }
  return `${minutes}分${remainingSeconds > 0 ? `${remainingSeconds}秒` : ""}`;
}
