import type { Achievement } from "@/lib/api-client";

interface AchievementListProps {
  achievements: Achievement[];
}

const categoryLabels: Record<string, string> = {
  practice: "练习",
  score: "分数",
  points: "积分",
  streak: "连续",
};

export function AchievementList({ achievements }: AchievementListProps) {
  // 按分类分组
  const grouped = achievements.reduce((acc, achievement) => {
    const category = achievement.category;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(achievement);
    return acc;
  }, {} as Record<string, Achievement[]>);

  return (
    <div className="space-y-8">
      {Object.entries(grouped).map(([category, items]) => (
        <div key={category} className="space-y-3">
          <h2 className="text-lg font-medium">
            {categoryLabels[category] || category}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((achievement) => (
              <div
                key={achievement.id}
                className={`rounded-lg border p-4 transition-colors ${
                  achievement.unlocked
                    ? "border-foreground/30 bg-muted/50"
                    : "border-border opacity-60"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-lg text-2xl ${
                      achievement.unlocked ? "bg-foreground/10" : "bg-muted"
                    }`}
                  >
                    {achievement.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{achievement.name}</h3>
                      {achievement.unlocked && (
                        <span className="text-xs text-green-600">✓ 已解锁</span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {achievement.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
