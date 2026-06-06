"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { updateProfileAPI } from "@/lib/api-client";

interface ProfileEditFormProps {
  currentDisplayName: string;
  currentAvatarUrl: string | null;
  onUpdated: (data: { displayName: string; avatarUrl: string | null }) => void;
  onCancel: () => void;
}

export function ProfileEditForm({
  currentDisplayName,
  currentAvatarUrl,
  onUpdated,
  onCancel,
}: ProfileEditFormProps) {
  const [displayName, setDisplayName] = useState(currentDisplayName);
  const [avatarUrl, setAvatarUrl] = useState(currentAvatarUrl || "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);

    try {
      const result = await updateProfileAPI({
        displayName: displayName.trim(),
        avatarUrl: avatarUrl.trim() || undefined,
      });
      onUpdated({
        displayName: result.displayName,
        avatarUrl: result.avatarUrl,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="rounded-lg border border-border p-6 space-y-4">
      <h2 className="text-lg font-medium">编辑资料</h2>

      {/* 头像预览 */}
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center overflow-hidden">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="头像"
              className="h-full w-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <span className="text-2xl text-muted-foreground">
              {displayName.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div className="flex-1">
          <label className="text-sm font-medium">头像链接</label>
          <input
            type="text"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://example.com/avatar.jpg"
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            填入图片 URL 地址
          </p>
        </div>
      </div>

      {/* 昵称 */}
      <div>
        <label className="text-sm font-medium">昵称</label>
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="输入昵称"
          maxLength={20}
          className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
        <p className="mt-1 text-xs text-muted-foreground">
          {displayName.length}/20 字符
        </p>
      </div>

      {/* 错误提示 */}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* 按钮 */}
      <div className="flex gap-3">
        <Button onClick={handleSave} disabled={isSaving} className="flex-1">
          {isSaving ? "保存中..." : "保存"}
        </Button>
        <Button variant="outline" onClick={onCancel} className="flex-1">
          取消
        </Button>
      </div>
    </div>
  );
}
