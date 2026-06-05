"use client";

import { cn } from "@/lib/utils";

interface PointsBadgeProps {
  points: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function PointsBadge({ points, className, size = "md" }: PointsBadgeProps) {
  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-3 py-1",
    lg: "text-base px-4 py-1.5",
  };

  const getPointsColor = (points: number) => {
    if (points >= 100) return "bg-yellow-100 text-yellow-800 border-yellow-300";
    if (points >= 50) return "bg-green-100 text-green-800 border-green-300";
    if (points >= 20) return "bg-blue-100 text-blue-800 border-blue-300";
    return "bg-gray-100 text-gray-800 border-gray-300";
  };

  const getPointsIcon = (points: number) => {
    if (points >= 100) return "⭐";
    if (points >= 50) return "🌟";
    if (points >= 20) return "✨";
    return "💫";
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border font-medium",
        sizeClasses[size],
        getPointsColor(points),
        className
      )}
    >
      <span>{getPointsIcon(points)}</span>
      <span>{points} 积分</span>
    </span>
  );
}

interface PointsResultProps {
  pointsEarned: number;
  reason: string;
  totalPoints: number;
  className?: string;
}

export function PointsResult({ pointsEarned, reason, totalPoints, className }: PointsResultProps) {
  return (
    <div className={cn("rounded-lg border border-green-200 bg-green-50 p-4", className)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-green-800">获得积分</p>
          <p className="text-xs text-green-600">{reason}</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-green-700">+{pointsEarned}</p>
          <p className="text-xs text-green-600">总计 {totalPoints}</p>
        </div>
      </div>
    </div>
  );
}
