"use client";

import { cn } from "@/lib/utils";

interface ReportCardProps {
  sceneName: string;
  totalTurns: number;
  duration: number;
  averageScore: number;
  content: string;
  className?: string;
}

export function ReportCard({
  sceneName,
  totalTurns,
  duration,
  averageScore,
  content,
  className,
}: ReportCardProps) {
  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    if (minutes === 0) {
      return `${remainingSeconds}秒`;
    }
    return `${minutes}分${remainingSeconds > 0 ? `${remainingSeconds}秒` : ""}`;
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return "bg-green-100";
    if (score >= 60) return "bg-yellow-100";
    return "bg-red-100";
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* 头部统计 */}
      <div className="rounded-lg border border-border p-6">
        <h2 className="text-lg font-semibold mb-4">{sceneName}</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div
              className={cn(
                "mx-auto flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold",
                getScoreColor(averageScore),
                getScoreBgColor(averageScore)
              )}
            >
              {averageScore}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">平均分</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-semibold">{totalTurns}</p>
            <p className="mt-1 text-sm text-muted-foreground">对话轮次</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-semibold">{formatDuration(duration)}</p>
            <p className="mt-1 text-sm text-muted-foreground">练习时长</p>
          </div>
        </div>
      </div>

      {/* 报告内容 */}
      <div className="rounded-lg border border-border p-6">
        <h3 className="text-base font-semibold mb-4">练习总结</h3>
        <div className="prose prose-sm max-w-none">
          {content.split("\n").map((paragraph, index) => (
            <p key={index} className="text-sm leading-relaxed text-foreground">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
