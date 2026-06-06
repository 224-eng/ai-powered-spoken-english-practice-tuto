"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { AchievementList } from "@/components/achievement/AchievementList";
import type { Achievement } from "@/lib/api-client";
import { getAchievementsAPI, seedAchievementsAPI } from "@/lib/api-client";

export default function AchievementPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth(true);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAchievements = async () => {
    try {
      const data = await getAchievementsAPI();
      setAchievements(data);
    } catch (err) {
      // 如果获取失败，尝试初始化成就数据
      try {
        await seedAchievementsAPI();
        const data = await getAchievementsAPI();
        setAchievements(data);
      } catch (seedErr) {
        setError(seedErr instanceof Error ? seedErr.message : "加载失败");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchAchievements();
    }
  }, [isAuthenticated]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalCount = achievements.length;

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
    <div className="mx-auto max-w-2xl space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">成就徽章</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          已解锁 {unlockedCount} / {totalCount} 个成就
        </p>
      </div>

      {/* 进度条 */}
      <div className="h-3 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-foreground transition-all duration-500"
          style={{ width: `${(unlockedCount / totalCount) * 100}%` }}
        />
      </div>

      {/* 成就列表 */}
      <AchievementList achievements={achievements} />
    </div>
  );
}
