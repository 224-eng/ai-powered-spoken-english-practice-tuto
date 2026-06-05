"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { ReportCard } from "@/components/report/ReportCard";
import { getReportAPI } from "@/lib/api-client";
import type { ReportData } from "@/lib/api-client";

export default function ReportPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;

  const [report, setReport] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const data = await getReportAPI(sessionId);
        setReport(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "加载报告失败");
      } finally {
        setIsLoading(false);
      }
    };

    fetchReport();
  }, [sessionId]);

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-foreground border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl p-8">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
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
