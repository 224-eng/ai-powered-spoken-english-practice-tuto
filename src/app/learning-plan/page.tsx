"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { LearningPlanForm } from "@/components/learning-plan/LearningPlanForm";
import { WeeklyProgress } from "@/components/learning-plan/WeeklyProgress";
import type { LearningPlan, LearningProgress } from "@/lib/api-client";
import { getLearningPlanAPI, getLearningProgressAPI } from "@/lib/api-client";

export default function LearningPlanPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth(true);
  const [plan, setPlan] = useState<LearningPlan | null>(null);
  const [progress, setProgress] = useState<LearningProgress | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchData = async () => {
      try {
        const [planData, progressData] = await Promise.all([
          getLearningPlanAPI(),
          getLearningProgressAPI(),
        ]);
        setPlan(planData);
        setProgress(progressData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "加载失败");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated]);

  const handlePlanUpdated = (updatedPlan: LearningPlan) => {
    setPlan(updatedPlan);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-foreground border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8 p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">学习计划</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          设定目标，保持学习节奏
        </p>
      </div>

      {/* 本周进度 */}
      {progress && <WeeklyProgress progress={progress} />}

      {/* 学习计划设置 */}
      {plan && (
        <LearningPlanForm plan={plan} onUpdated={handlePlanUpdated} />
      )}
    </div>
  );
}
