import { NextRequest, NextResponse } from "next/server";
import { reportGenerator } from "@/modules/report";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId } = body;

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: "缺少 sessionId" },
        { status: 400 }
      );
    }

    const report = await reportGenerator.generateReport(sessionId);

    return NextResponse.json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error("生成报告失败:", error);
    return NextResponse.json(
      { success: false, error: "生成报告失败" },
      { status: 500 }
    );
  }
}
