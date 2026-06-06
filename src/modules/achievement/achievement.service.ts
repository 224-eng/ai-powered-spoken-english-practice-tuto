import { prisma } from "@/lib/prisma";

// 成就定义
const ACHIEVEMENTS = [
  {
    code: "first_practice",
    name: "新手上路",
    description: "完成第一次对话练习",
    icon: "🎯",
    category: "practice",
    requirement: 1,
  },
  {
    code: "practice_10",
    name: "勤奋学习者",
    description: "完成 10 次对话练习",
    icon: "📚",
    category: "practice",
    requirement: 10,
  },
  {
    code: "practice_50",
    name: "学习达人",
    description: "完成 50 次对话练习",
    icon: "🏆",
    category: "practice",
    requirement: 50,
  },
  {
    code: "high_scorer",
    name: "发音达人",
    description: "单次对话平均分达到 80 分以上",
    icon: "⭐",
    category: "score",
    requirement: 80,
  },
  {
    code: "perfect_scorer",
    name: "完美发音",
    description: "单次对话平均分达到 95 分以上",
    icon: "💎",
    category: "score",
    requirement: 95,
  },
  {
    code: "points_100",
    name: "积分新手",
    description: "累计获得 100 积分",
    icon: "🌟",
    category: "points",
    requirement: 100,
  },
  {
    code: "points_500",
    name: "积分达人",
    description: "累计获得 500 积分",
    icon: "👑",
    category: "points",
    requirement: 500,
  },
  {
    code: "streak_3",
    name: "三天连续",
    description: "连续 3 天练习",
    icon: "🔥",
    category: "streak",
    requirement: 3,
  },
  {
    code: "streak_7",
    name: "一周坚持",
    description: "连续 7 天练习",
    icon: "💪",
    category: "streak",
    requirement: 7,
  },
  {
    code: "scene_explorer",
    name: "场景探索者",
    description: "体验全部 5 个场景",
    icon: "🌍",
    category: "practice",
    requirement: 5,
  },
];

export class AchievementService {
  // 初始化成就数据
  async seedAchievements() {
    for (const achievement of ACHIEVEMENTS) {
      await prisma.achievement.upsert({
        where: { code: achievement.code },
        update: achievement,
        create: achievement,
      });
    }
  }

  // 检查并解锁成就
  async checkAndUnlockAchievements(
    userId: string,
    sessionId: string
  ): Promise<string[]> {
    const unlockedAchievements: string[] = [];

    // 获取用户数据
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        sessions: {
          where: { status: "completed" },
        },
      },
    });

    if (!user) return unlockedAchievements;

    // 获取当前会话
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
    });

    if (!session) return unlockedAchievements;

    // 1. 检查练习次数成就
    const practiceCount = user.sessions.length;
    const practiceAchievements = ACHIEVEMENTS.filter(
      (a) => a.category === "practice" && a.code.startsWith("practice_")
    );

    for (const achievement of practiceAchievements) {
      if (practiceCount >= achievement.requirement) {
        const unlocked = await this.unlockAchievement(userId, achievement.code);
        if (unlocked) unlockedAchievements.push(achievement.code);
      }
    }

    // 2. 检查首次练习
    if (practiceCount >= 1) {
      const unlocked = await this.unlockAchievement(userId, "first_practice");
      if (unlocked) unlockedAchievements.push("first_practice");
    }

    // 3. 检查分数成就
    if (session.averageScore >= 95) {
      const unlocked = await this.unlockAchievement(userId, "perfect_scorer");
      if (unlocked) unlockedAchievements.push("perfect_scorer");
    } else if (session.averageScore >= 80) {
      const unlocked = await this.unlockAchievement(userId, "high_scorer");
      if (unlocked) unlockedAchievements.push("high_scorer");
    }

    // 4. 检查积分成就
    const pointsAchievements = ACHIEVEMENTS.filter(
      (a) => a.category === "points"
    );

    for (const achievement of pointsAchievements) {
      if (user.totalPoints >= achievement.requirement) {
        const unlocked = await this.unlockAchievement(userId, achievement.code);
        if (unlocked) unlockedAchievements.push(achievement.code);
      }
    }

    // 5. 检查连续练习成就
    const streakDays = await this.calculateStreakDays(userId);
    const streakAchievements = ACHIEVEMENTS.filter(
      (a) => a.category === "streak"
    );

    for (const achievement of streakAchievements) {
      if (streakDays >= achievement.requirement) {
        const unlocked = await this.unlockAchievement(userId, achievement.code);
        if (unlocked) unlockedAchievements.push(achievement.code);
      }
    }

    // 6. 检查场景探索成就
    const uniqueScenes = new Set(user.sessions.map((s) => s.sceneId));
    if (uniqueScenes.size >= 5) {
      const unlocked = await this.unlockAchievement(userId, "scene_explorer");
      if (unlocked) unlockedAchievements.push("scene_explorer");
    }

    return unlockedAchievements;
  }

  // 解锁成就
  private async unlockAchievement(
    userId: string,
    achievementCode: string
  ): Promise<boolean> {
    const achievement = await prisma.achievement.findUnique({
      where: { code: achievementCode },
    });

    if (!achievement) return false;

    try {
      await prisma.userAchievement.create({
        data: {
          userId,
          achievementId: achievement.id,
        },
      });
      return true;
    } catch (error) {
      // 唯一约束冲突，说明已经解锁过
      return false;
    }
  }

  // 计算连续练习天数
  private async calculateStreakDays(userId: string): Promise<number> {
    const sessions = await prisma.session.findMany({
      where: {
        userId,
        status: "completed",
        endedAt: { not: null },
      },
      orderBy: { endedAt: "desc" },
      select: { endedAt: true },
    });

    if (sessions.length === 0) return 0;

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (const session of sessions) {
      if (!session.endedAt) continue;

      const sessionDate = new Date(session.endedAt);
      sessionDate.setHours(0, 0, 0, 0);

      const diffDays = Math.floor(
        (currentDate.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (diffDays === streak) {
        streak++;
      } else if (diffDays > streak) {
        break;
      }
    }

    return streak;
  }

  // 获取用户已解锁的成就
  async getUserAchievements(userId: string) {
    return prisma.userAchievement.findMany({
      where: { userId },
      include: { achievement: true },
      orderBy: { unlockedAt: "desc" },
    });
  }

  // 获取所有成就及解锁状态
  async getAllAchievements(userId: string) {
    const achievements = await prisma.achievement.findMany({
      orderBy: { category: "asc" },
    });

    const userAchievements = await prisma.userAchievement.findMany({
      where: { userId },
      select: { achievementId: true },
    });

    const unlockedIds = new Set(userAchievements.map((ua) => ua.achievementId));

    return achievements.map((achievement) => ({
      ...achievement,
      unlocked: unlockedIds.has(achievement.id),
    }));
  }
}

export const achievementService = new AchievementService();
