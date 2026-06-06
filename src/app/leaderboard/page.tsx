"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { LeaderboardList } from "@/components/leaderboard/LeaderboardList";
import { Button } from "@/components/ui/button";
import type { LeaderboardData } from "@/lib/api-client";
import { getLeaderboardAPI } from "@/lib/api-client";

export default function LeaderboardPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth(true);
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = async (pageNum: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getLeaderboardAPI(pageNum, 20);
      if (pageNum === 1) {
        setData(result);
      } else {
        setData((prev) =>
          prev
            ? {
                ...result,
                leaderboard: [
                  ...prev.leaderboard,
                  ...result.leaderboard,
                ],
              }
            : result
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchLeaderboard(1);
    }
  }, [isAuthenticated]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchLeaderboard(nextPage);
  };

  if (isLoading && !data) {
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

  if (!data) {
    return null;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">排行榜</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          共 {data.total} 位学习者
        </p>
      </div>

      {/* 当前用户排名 */}
      {data.currentUserRank && (
        <div className="rounded-lg border border-foreground/20 bg-muted/50 p-4">
          <p className="text-sm text-muted-foreground">我的排名</p>
          <p className="text-2xl font-semibold">第 {data.currentUserRank} 名</p>
        </div>
      )}

      {/* 排行榜列表 */}
      <LeaderboardList users={data.leaderboard} />

      {/* 加载更多 */}
      {data.hasMore && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={handleLoadMore}
            disabled={isLoading}
          >
            {isLoading ? "加载中..." : "加载更多"}
          </Button>
        </div>
      )}
    </div>
  );
}
