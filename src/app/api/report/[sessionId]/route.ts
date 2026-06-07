import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reportGenerator } from "@/modules/report";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params;

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: "缺少 sessionId" },
        { status: 400 }
      );
    }

    // 检查是否已有报告
    const existingReport = await prisma.report.findUnique({
      where: { sessionId },
    });

    if (existingReport) {
      // 获取场景名称
      const session = await prisma.session.findUnique({
        where: { id: sessionId },
        select: { sceneId: true },
      });
      const { getSceneInfo } = await import("@/modules/conversation/scenes");
      const sceneInfo = session ? getSceneInfo(session.sceneId) : null;

      return NextResponse.json({
        success: true,
        data: {
          sessionId,
          sceneName: sceneInfo?.name || "口语练习",
          content: existingReport.content,
          averageScore: existingReport.averageScore,
          totalTurns: existingReport.totalTurns,
          duration: existingReport.duration,
          errorSummary: existingReport.errorSummary,
          topErrors: existingReport.topErrors,
          createdAt: existingReport.createdAt,
        },
      });
    }

    // 生成新报告
    const reportData = await reportGenerator.generateReport(sessionId);

    // 保存报告到数据库
    const savedReport = await prisma.report.create({
      data: {
        sessionId,
        content: reportData.content,
        averageScore: reportData.averageScore,
        totalTurns: reportData.totalTurns,
        duration: reportData.duration,
        errorSummary: reportData.topErrors.join("; "),
        topErrors: JSON.stringify(reportData.topErrors),
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...reportData,
        createdAt: savedReport.createdAt,
      },
    });
  } catch (error) {
    console.error("获取报告失败:", error);
    return NextResponse.json(
      { success: false, error: "获取报告失败" },
      { status: 500 }
    );
  }
}
