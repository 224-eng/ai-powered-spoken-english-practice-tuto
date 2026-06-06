import type { LearningProgress } from "@/lib/api-client";

interface WeeklyProgressProps {
  progress: LearningProgress;
}

const dayNames = ["一", "二", "三", "四", "五", "六", "日"];

export function WeeklyProgress({ progress }: WeeklyProgressProps) {
  const weeklyPercentage = Math.min(
    100,
    Math.round((progress.weeklySessions / progress.weeklyGoal) * 100)
  );

  const dailyPercentage = Math.min(
    100,
    Math.round((progress.todayMinutes / progress.dailyMinutesGoal) * 100)
  );

  return (
    <div className="space-y-6">
      {/* 本周目标进度 */}
      <div className="rounded-lg border border-border p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium">本周目标</h2>
          <span className="text-sm text-muted-foreground">
            {progress.weeklySessions} / {progress.weeklyGoal} 次
          </span>
        </div>
        <div className="h-3 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-foreground transition-all duration-500"
            style={{ width: `${weeklyPercentage}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {weeklyPercentage >= 100
            ? "本周目标已达成！"
            : `还差 ${progress.weeklyGoal - progress.weeklySessions} 次达成目标`}
        </p>
      </div>

      {/* 今日练习时长 */}
      <div className="rounded-lg border border-border p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium">今日练习</h2>
          <span className="text-sm text-muted-foreground">
            {progress.todayMinutes} / {progress.dailyMinutesGoal} 分钟
          </span>
        </div>
        <div className="h-3 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-foreground transition-all duration-500"
            style={{ width: `${dailyPercentage}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {dailyPercentage >= 100
            ? "今日目标已达成！"
            : `还差 ${progress.dailyMinutesGoal - progress.todayMinutes} 分钟达成目标`}
        </p>
      </div>

      {/* 本周每天练习情况 */}
      <div className="rounded-lg border border-border p-6">
        <h2 className="text-lg font-medium mb-4">本周练习记录</h2>
        <div className="grid grid-cols-7 gap-2">
          {progress.dailyStats.map((day, index) => (
            <div
              key={day.date}
              className={`flex flex-col items-center gap-1 ${
                day.isToday ? "font-medium" : ""
              }`}
            >
              <span className="text-xs text-muted-foreground">
                {dayNames[index]}
              </span>
              <div
                className={`h-10 w-10 rounded-lg flex items-center justify-center text-sm ${
                  day.count > 0
                    ? "bg-foreground text-background"
                    : day.isToday
                    ? "border-2 border-foreground"
                    : "bg-muted"
                }`}
              >
                {day.count > 0 ? day.count : ""}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
