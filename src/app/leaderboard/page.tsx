"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { LeaderboardList } from "@/components/leaderboard/LeaderboardList";
import { Pagination } from "@/components/ui/pagination";
import type { LeaderboardData } from "@/lib/api-client";
import { getLeaderboardAPI } from "@/lib/api-client";

export default function LeaderboardPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth(true);
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = async (pageNum: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getLeaderboardAPI(pageNum, pageSize);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchLeaderboard(page);
    }
  }, [isAuthenticated, page, pageSize]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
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
      {isLoading ? (
        <div className="flex justify-center p-8">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-foreground border-t-transparent" />
        </div>
      ) : (
        <>
          <LeaderboardList users={data.leaderboard} />

          <Pagination
            total={data.total}
            page={page}
            pageSize={pageSize}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        </>
      )}
    </div>
  );
}
