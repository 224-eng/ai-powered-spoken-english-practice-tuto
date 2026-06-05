"use client";

import { cn } from "@/lib/utils";

interface ScoreDisplayProps {
  label: string;
  score: number;
  maxScore?: number;
  className?: string;
}

export function ScoreDisplay({ label, score, maxScore = 100, className }: ScoreDisplayProps) {
  const percentage = (score / maxScore) * 100;

  const getColor = () => {
    if (percentage >= 80) return "text-green-600";
    if (percentage >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getBgColor = () => {
    if (percentage >= 80) return "bg-green-100";
    if (percentage >= 60) return "bg-yellow-100";
    return "bg-red-100";
  };

  return (
    <div className={cn("flex flex-col items-center gap-1", className)}>
      <div
        className={cn(
          "flex h-16 w-16 items-center justify-center rounded-full text-lg font-bold",
          getColor(),
          getBgColor()
        )}
      >
        {Math.round(score)}
      </div>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

interface ScoreOverviewProps {
  overallScore: number;
  fluency: number;
  accuracy: number;
  completeness: number;
  className?: string;
}

export function ScoreOverview({
  overallScore,
  fluency,
  accuracy,
  completeness,
  className,
}: ScoreOverviewProps) {
  return (
    <div className={cn("flex items-center justify-center gap-6", className)}>
      <ScoreDisplay label="整体" score={overallScore} />
      <ScoreDisplay label="流利度" score={fluency} />
      <ScoreDisplay label="准确度" score={accuracy} />
      <ScoreDisplay label="完整度" score={completeness} />
    </div>
  );
}
