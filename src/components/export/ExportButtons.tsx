"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { exportCSV, exportReport } from "@/lib/api-client";

export function ExportButtons() {
  const [isExportingCSV, setIsExportingCSV] = useState(false);
  const [isExportingReport, setIsExportingReport] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExportCSV = async () => {
    setIsExportingCSV(true);
    setError(null);
    try {
      await exportCSV();
    } catch (err) {
      setError("导出 CSV 失败，请稍后重试");
    } finally {
      setIsExportingCSV(false);
    }
  };

  const handleExportReport = async () => {
    setIsExportingReport(true);
    setError(null);
    try {
      await exportReport();
    } catch (err) {
      setError("导出报告失败，请稍后重试");
    } finally {
      setIsExportingReport(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          variant="outline"
          onClick={handleExportCSV}
          disabled={isExportingCSV}
          className="flex items-center gap-2"
        >
          {isExportingCSV ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-foreground border-t-transparent" />
          ) : (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          )}
          {isExportingCSV ? "导出中..." : "导出练习数据 (CSV)"}
        </Button>

        <Button
          variant="outline"
          onClick={handleExportReport}
          disabled={isExportingReport}
          className="flex items-center gap-2"
        >
          {isExportingReport ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-foreground border-t-transparent" />
          ) : (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          )}
          {isExportingReport ? "导出中..." : "导出完整报告 (TXT)"}
        </Button>
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      <p className="text-xs text-muted-foreground">
        CSV 文件包含所有练习记录的详细数据，TXT 报告包含课后总结和分析。
      </p>
    </div>
  );
}
