import { Button } from "@/components/ui/button";
import type { ActiveSession } from "@/lib/api-client";

interface ActiveSessionCardProps {
  session: ActiveSession;
  onResume: (sessionId: string) => void;
}

export function ActiveSessionCard({ session, onResume }: ActiveSessionCardProps) {
  const timeAgo = getTimeAgo(session.startedAt);

  return (
    <div className="rounded-lg border border-border bg-card p-4 transition-colors hover:border-foreground/20">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-xl">
            {session.sceneIcon}
          </div>
          <div>
            <h3 className="font-medium">{session.sceneName}</h3>
            <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <span>第 {session.totalTurns} 轮</span>
              <span>·</span>
              <span>{timeAgo}</span>
            </div>
            {session.lastMessage && (
              <p className="mt-2 line-clamp-1 text-sm text-muted-foreground">
                {session.lastRole === "user" ? "你: " : "AI: "}
                {session.lastMessage}
              </p>
            )}
          </div>
        </div>
        <Button
          size="sm"
          onClick={() => onResume(session.id)}
        >
          继续
        </Button>
      </div>
    </div>
  );
}

function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "刚刚";
  if (diffMins < 60) return `${diffMins} 分钟前`;
  if (diffHours < 24) return `${diffHours} 小时前`;
  if (diffDays < 7) return `${diffDays} 天前`;
  return date.toLocaleDateString("zh-CN");
}
