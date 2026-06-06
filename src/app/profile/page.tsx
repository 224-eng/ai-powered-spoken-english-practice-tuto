"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { PointsBadge, PointsResult } from "@/components/user/PointsBadge";
import { ProfileEditForm } from "@/components/profile/ProfileEditForm";
import { ExportButtons } from "@/components/export/ExportButtons";
import { Button } from "@/components/ui/button";

interface UserProfile {
  user: {
    id: string;
    email: string;
    displayName: string;
    avatarUrl: string | null;
    totalPoints: number;
    createdAt: string;
  };
  stats: {
    totalSessions: number;
    completedSessions: number;
    totalTurns: number;
    averageScore: number;
  };
  pointsHistory: {
    id: string;
    points: number;
    reason: string;
    createdAt: string;
  }[];
}

export default function ProfilePage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchProfile = async () => {
      try {
        const response = await fetch("/api/user/profile");
        const result = await response.json();

        if (result.success) {
          setProfile(result.data);
        } else {
          setError(result.error || "加载失败");
        }
      } catch (err) {
        setError("加载用户信息失败");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [isAuthenticated]);

  const handleProfileUpdated = (data: { displayName: string; avatarUrl: string | null }) => {
    if (profile) {
      setProfile({
        ...profile,
        user: {
          ...profile.user,
          displayName: data.displayName,
          avatarUrl: data.avatarUrl,
        },
      });
    }
    setIsEditing(false);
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

  if (!profile) {
    return null;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8 p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">个人主页</h1>
        <p className="mt-1 text-sm text-muted-foreground">学习数据与积分</p>
      </div>

      {/* 用户信息 */}
      {isEditing ? (
        <ProfileEditForm
          currentDisplayName={profile.user.displayName}
          currentAvatarUrl={profile.user.avatarUrl}
          onUpdated={handleProfileUpdated}
          onCancel={() => setIsEditing(false)}
        />
      ) : (
        <div className="rounded-xl border border-border p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-xl overflow-hidden">
              {profile.user.avatarUrl ? (
                <img
                  src={profile.user.avatarUrl}
                  alt="头像"
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                <span className="text-2xl text-muted-foreground">
                  {profile.user.displayName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex-1">
              <p className="text-lg font-medium">{profile.user.displayName}</p>
              <PointsBadge points={profile.user.totalPoints} size="sm" />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
            >
              编辑资料
            </Button>
          </div>
        </div>
      )}

      {/* 统计数据 */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border p-5">
          <p className="text-2xl font-semibold">{profile.stats.completedSessions}</p>
          <p className="mt-1 text-sm text-muted-foreground">完成练习</p>
        </div>
        <div className="rounded-xl border border-border p-5">
          <p className="text-2xl font-semibold">{profile.stats.averageScore}</p>
          <p className="mt-1 text-sm text-muted-foreground">平均发音分</p>
        </div>
        <div className="rounded-xl border border-border p-5">
          <p className="text-2xl font-semibold">{profile.stats.totalTurns}</p>
          <p className="mt-1 text-sm text-muted-foreground">总对话轮次</p>
        </div>
      </div>

      {/* 积分历史 */}
      {profile.pointsHistory.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">积分记录</h2>
          <div className="space-y-2">
            {profile.pointsHistory.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-lg border border-border p-3"
              >
                <div>
                  <p className="text-sm">{log.reason}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(log.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className="text-sm font-medium text-green-600">
                  +{log.points}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 数据导出 */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">数据导出</h2>
        <div className="rounded-xl border border-border p-6">
          <ExportButtons />
        </div>
      </div>
    </div>
  );
}
