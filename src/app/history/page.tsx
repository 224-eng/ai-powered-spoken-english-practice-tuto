"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { HistoryList } from "@/components/history/HistoryList";
import { Button } from "@/components/ui/button";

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

export default function HistoryPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth(true);
  const router = useRouter();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = async (pageNum: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/user/history?page=${pageNum}&pageSize=10`);
      const result = await response.json();

      if (result.success) {
        if (pageNum === 1) {
          setItems(result.data.items);
        } else {
          setItems((prev) => [...prev, ...result.data.items]);
        }
        setTotal(result.data.total);
        setHasMore(result.data.hasMore);
      } else {
        setError(result.error || "加载失败");
      }
    } catch (err) {
      setError("加载历史记录失败");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchHistory(1);
    }
  }, [isAuthenticated]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchHistory(nextPage);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">练习历史</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          共 {total} 条记录
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <HistoryList items={items} />

      {hasMore && (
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

      {isLoading && items.length === 0 && (
        <div className="flex justify-center p-8">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-foreground border-t-transparent" />
        </div>
      )}
    </div>
  );
}
