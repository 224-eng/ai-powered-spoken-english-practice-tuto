"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ReportCard } from "@/components/report/ReportCard";
import { Button } from "@/components/ui/button";
import { getReportAPI } from "@/lib/api-client";
import type { ReportData } from "@/lib/api-client";

export default function ReportPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [report, setReport] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const data = await getReportAPI(sessionId);
        setReport(data);
        setIsGenerating(false);
      } catch (err) {
        // 如果报告还没生成，自动重试
        if (retryCount < 15) {
          setIsGenerating(true);
          setTimeout(() => {
            setRetryCount((prev) => prev + 1);
          }, 2000);
        } else {
          setError("报告生成超时");
          setIsGenerating(false);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchReport();
  }, [sessionId, retryCount]);

  if (isLoading || isGenerating) {
    return (
      <div className="mx-auto max-w-2xl p-8">
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-foreground border-t-transparent" />
          <div className="text-center">
            <p className="text-lg font-medium">课后报告生成中</p>
            <p className="mt-1 text-sm text-muted-foreground">
              AI 正在分析您的练习数据，请稍候...
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push("/history")}>
            返回历史记录
          </Button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl p-8">
        <div className="rounded-lg border border-border p-6 text-center">
          <p className="text-lg font-medium">报告生成中</p>
          <p className="mt-2 text-sm text-muted-foreground">
            报告仍在后台生成，您可以稍后在历史记录中查看
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setRetryCount(0);
                setIsLoading(true);
                setError(null);
              }}
            >
              刷新重试
            </Button>
            <Button onClick={() => router.push("/history")}>
              返回历史记录
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!report) {
    return null;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">课后报告</h1>
        <p className="mt-1 text-sm text-muted-foreground">练习总结与改进建议</p>
      </div>

      <ReportCard
        sceneName={report.sceneName || "口语练习"}
        totalTurns={report.totalTurns}
        duration={report.duration}
        averageScore={report.averageScore}
        content={report.content}
      />
    </div>
  );
}
