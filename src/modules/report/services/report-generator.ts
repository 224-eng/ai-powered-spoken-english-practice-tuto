import { prisma } from "@/lib/prisma";
import { chatCompletion } from "@/lib/llm-adapter";
import { getSceneById } from "@/modules/conversation/scenes";

export interface ReportData {
  sessionId: string;
  sceneName: string;
  totalTurns: number;
  duration: number;
  averageScore: number;
  scoreBreakdown: {
    fluency: number;
    accuracy: number;
    completeness: number;
  };
  topErrors: string[];
  grammarCorrections: {
    original: string;
    corrected: string;
    explanation: string;
  }[];
  content: string;
}

export class ReportGenerator {
  async generateReport(sessionId: string): Promise<ReportData> {
    // 获取会话数据
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        turns: {
          where: { role: "user" },
          orderBy: { turnIndex: "asc" },
        },
        grammarCorrections: true,
      },
    });

    if (!session) {
      throw new Error("会话不存在");
    }

    const scene = getSceneById(session.sceneId);

    // 计算评分统计
    const scoredTurns = session.turns.filter((t) => t.score !== null);
    const averageScore =
      scoredTurns.length > 0
        ? scoredTurns.reduce((sum, t) => sum + (t.score || 0), 0) / scoredTurns.length
        : 0;

    // 统计语法错误类型
    const errorTypes: Record<string, number> = {};
    session.grammarCorrections.forEach((gc) => {
      const key = gc.severity;
      errorTypes[key] = (errorTypes[key] || 0) + 1;
    });

    const topErrors = Object.entries(errorTypes)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([type, count]) => {
        const typeMap: Record<string, string> = {
          high: "严重错误",
          medium: "中等错误",
          low: "轻微错误",
        };
        return `${typeMap[type] || type}: ${count}处`;
      });

    // 生成报告内容
    const reportContent = await this.generateReportContent({
      sceneName: scene?.name || session.sceneId,
      totalTurns: session.totalTurns,
      duration: session.duration,
      averageScore,
      grammarCorrections: session.grammarCorrections.map((gc) => ({
        original: gc.original,
        corrected: gc.corrected,
        explanation: gc.explanation,
      })),
    });

    return {
      sessionId,
      sceneName: scene?.name || session.sceneId,
      totalTurns: session.totalTurns,
      duration: session.duration,
      averageScore: Math.round(averageScore),
      scoreBreakdown: {
        fluency: Math.round(averageScore * 0.9), // 模拟数据
        accuracy: Math.round(averageScore * 0.95),
        completeness: Math.round(averageScore * 0.85),
      },
      topErrors,
      grammarCorrections: session.grammarCorrections.map((gc) => ({
        original: gc.original,
        corrected: gc.corrected,
        explanation: gc.explanation,
      })),
      content: reportContent,
    };
  }

  private async generateReportContent(data: {
    sceneName: string;
    totalTurns: number;
    duration: number;
    averageScore: number;
    grammarCorrections: { original: string; corrected: string; explanation: string }[];
  }): Promise<string> {
    const prompt = `你是一位专业的英语口语老师，请根据以下练习数据生成一份中文课后报告。

练习场景：${data.sceneName}
对话轮次：${data.totalTurns}轮
练习时长：${this.formatDuration(data.duration)}
平均发音分：${data.averageScore}分（满分100）

语法纠错记录：
${data.grammarCorrections.length > 0
  ? data.grammarCorrections.map((gc) => `- ${gc.original} → ${gc.corrected}：${gc.explanation}`).join("\n")
  : "无语法错误"
}

请生成一份简洁的课后报告，包含：
1. 整体评价（2-3句话）
2. 发音方面的优点和待改进点
3. 语法方面的优点和待改进点
4. 针对性练习建议（2-3条）

请直接输出报告内容，不要添加标题或格式标记。`;

    const response = await chatCompletion({
      messages: [
        { role: "system", content: "你是一位专业的英语口语老师，善于给出建设性的反馈。" },
        { role: "user", content: prompt },
      ],
      maxTokens: 2000,
      temperature: 0.7,
    });

    return response.content;
  }

  formatDuration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    if (minutes === 0) {
      return `${remainingSeconds}秒`;
    }
    return `${minutes}分${remainingSeconds > 0 ? `${remainingSeconds}秒` : ""}`;
  }
}

export const reportGenerator = new ReportGenerator();
