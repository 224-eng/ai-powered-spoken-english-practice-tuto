"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { HistoryList } from "@/components/history/HistoryList";
import { ActiveSessionCard } from "@/components/history/ActiveSessionCard";
import { Pagination } from "@/components/ui/pagination";
import type { ActiveSession } from "@/lib/api-client";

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
  return (
    <Suspense fallback={<div className="flex justify-center p-8"><div className="h-8 w-8 animate-spin rounded-full border-4 border-foreground border-t-transparent" /></div>}>
      <HistoryContent />
    </Suspense>
  );
}

function HistoryContent() {
  const { isAuthenticated, isLoading: authLoading } = useAuth(true);
  const router = useRouter();
  const searchParams = useSearchParams();
  const isReportGenerating = searchParams.get("report") === "generating";

  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>([]);
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showReportTip, setShowReportTip] = useState(isReportGenerating);

  const fetchActiveSessions = async () => {
    try {
      const response = await fetch("/api/conversation/active");
      const result = await response.json();

      if (result.success) {
        setActiveSessions(result.data.sessions);
      }
    } catch (err) {
      console.error("获取活跃会话失败:", err);
    }
  };

  const fetchHistory = async (pageNum: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/user/history?page=${pageNum}&pageSize=${pageSize}&status=completed`);
      const result = await response.json();

      if (result.success) {
        setItems(result.data.items);
        setTotal(result.data.total);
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
      fetchActiveSessions();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchHistory(page);
    }
  }, [isAuthenticated, page, pageSize]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  const handleResumeSession = (sessionId: string) => {
    router.push(`/practice/${sessionId}`);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">练习历史</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          共 {total} 条记录
        </p>
      </div>

      {/* 报告生成中提示 */}
      {showReportTip && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
              <div>
                <p className="text-sm font-medium text-blue-800">课后报告生成中</p>
                <p className="text-xs text-blue-600">
                  AI 正在分析您的练习数据，完成后可在此页面点击查看
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowReportTip(false)}
              className="text-blue-500 hover:text-blue-700"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* 未完成的对话 */}
      {activeSessions.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-medium">未完成的对话</h2>
          <div className="space-y-3">
            {activeSessions.map((session) => (
              <ActiveSessionCard
                key={session.id}
                session={session}
                onResume={handleResumeSession}
              />
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* 已完成的历史记录 */}
      <div className="space-y-3">
        <h2 className="text-lg font-medium">已完成的练习</h2>

        {isLoading ? (
          <div className="flex justify-center p-8">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-foreground border-t-transparent" />
          </div>
        ) : (
          <>
            <HistoryList items={items} />

            <Pagination
              total={total}
              page={page}
              pageSize={pageSize}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
            />
          </>
        )}
      </div>
    </div>
  );
}
