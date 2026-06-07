"use client";

import { cn } from "@/lib/utils";

interface ChatBubbleProps {
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
  avatarUrl?: string | null;
  className?: string;
}

export function ChatBubble({ role, content, timestamp, avatarUrl, className }: ChatBubbleProps) {
  const isUser = role === "user";

  return (
    <div
      className={cn(
        "flex gap-3",
        isUser ? "flex-row-reverse" : "flex-row",
        className
      )}
    >
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full overflow-hidden",
          isUser
            ? "bg-foreground text-background"
            : "bg-muted text-foreground"
        )}
      >
        {isUser && avatarUrl ? (
          <img
            src={avatarUrl}
            alt="头像"
            className="h-full w-full object-cover"
            onError={(e) => {
              // 头像加载失败时显示默认首字母
              (e.target as HTMLImageElement).style.display = "none";
              (e.target as HTMLImageElement).parentElement!.innerHTML = '<span class="text-sm">U</span>';
            }}
          />
        ) : (
          <span className="text-sm">{isUser ? "U" : "AI"}</span>
        )}
      </div>
      <div
        className={cn(
          "max-w-[80%] rounded-lg px-4 py-2",
          isUser
            ? "bg-foreground text-background"
            : "bg-muted text-foreground"
        )}
      >
        <p className="text-sm whitespace-pre-wrap">{content}</p>
        {timestamp && (
          <p
            className={cn(
              "mt-1 text-xs",
              isUser ? "text-background/70" : "text-muted-foreground"
            )}
          >
            {timestamp}
          </p>
        )}
      </div>
    </div>
  );
}
