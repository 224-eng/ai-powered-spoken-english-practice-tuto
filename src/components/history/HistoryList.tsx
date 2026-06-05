"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

interface HistoryItem {
  id: string;
  sceneId: string;
  sceneName: string;
  sceneIcon: string;
  persona: string;
  difficulty: string;
  status: string;
  totalTurns: number;
  averageScore: number;
  duration: number;
  durationFormatted: string;
  startedAt: string;
  endedAt: string | null;
}

interface HistoryListProps {
  items: HistoryItem[];
  className?: string;
}

export function HistoryList({ items, className }: HistoryListProps) {
  if (items.length === 0) {
    return (
      <div className={cn("rounded-lg border border-dashed p-8 text-center", className)}>
        <p className="text-muted-foreground">暂无练习记录</p>
        <Link href="/" className="mt-2 inline-block text-sm text-foreground underline">
          开始第一次练习
        </Link>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-100 text-blue-700";
      case "completed":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "进行中";
      case "completed":
        return "已完成";
      default:
        return status;
    }
  };

  const getDifficultyText = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return "初级";
      case "intermediate":
        return "中级";
      case "advanced":
        return "高级";
      default:
        return difficulty;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className={cn("space-y-4", className)}>
      {items.map((item) => (
        <Link
          key={item.id}
          href={`/report/${item.id}`}
          className="block rounded-lg border border-border p-4 transition-all hover:shadow-md"
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{item.sceneIcon}</span>
              <div>
                <h3 className="font-medium text-foreground">{item.sceneName}</h3>
                <p className="text-sm text-muted-foreground">
                  {getDifficultyText(item.difficulty)} · {item.totalTurns} 轮
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {item.status === "completed" && (
                <span className={cn("text-lg font-bold", getScoreColor(item.averageScore))}>
                  {Math.round(item.averageScore)}
                </span>
              )}
              <span className={cn("rounded-full px-2 py-0.5 text-xs", getStatusBadge(item.status))}>
                {getStatusText(item.status)}
              </span>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
            <span>{item.durationFormatted}</span>
            <span>·</span>
            <span>{new Date(item.startedAt).toLocaleDateString()}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
