import type { LeaderboardUser } from "@/lib/api-client";

interface LeaderboardListProps {
  users: LeaderboardUser[];
}

export function LeaderboardList({ users }: LeaderboardListProps) {
  if (users.length === 0) {
    return (
      <div className="rounded-lg border border-border p-8 text-center text-muted-foreground">
        暂无数据
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {users.map((user) => (
        <div
          key={user.id}
          className={`flex items-center gap-4 rounded-lg border p-4 ${
            user.isCurrentUser
              ? "border-foreground/30 bg-muted/50"
              : "border-border"
          }`}
        >
          {/* 排名 */}
          <div className="flex h-10 w-10 items-center justify-center">
            {user.rank <= 3 ? (
              <span className="text-2xl">
                {user.rank === 1 ? "🥇" : user.rank === 2 ? "🥈" : "🥉"}
              </span>
            ) : (
              <span className="text-lg font-medium text-muted-foreground">
                {user.rank}
              </span>
            )}
          </div>

          {/* 头像 */}
          <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center overflow-hidden">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.displayName}
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            ) : (
              <span className="text-lg text-muted-foreground">
                {user.displayName.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          {/* 用户信息 */}
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">
              {user.displayName}
              {user.isCurrentUser && (
                <span className="ml-2 text-xs text-muted-foreground">(我)</span>
              )}
            </p>
            <p className="text-sm text-muted-foreground">
              {user.completedSessions} 次练习 · 平均 {user.averageScore} 分
            </p>
          </div>

          {/* 积分 */}
          <div className="text-right">
            <p className="text-lg font-semibold">{user.totalPoints}</p>
            <p className="text-xs text-muted-foreground">积分</p>
          </div>
        </div>
      ))}
    </div>
  );
}
