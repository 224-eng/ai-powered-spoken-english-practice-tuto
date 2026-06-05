import { prisma } from "@/lib/prisma";

export interface PointsResult {
  pointsEarned: number;
  reason: string;
  totalPoints: number;
}

export class PointsService {
  // 积分规则
  private readonly POINTS_RULES = {
    COMPLETE_SESSION: 10, // 完成一次对话
    PER_TURN: 1, // 每轮对话
    HIGH_SCORE_BONUS: 5, // 高分奖励（80分以上）
    PERFECT_SCORE_BONUS: 10, // 满分奖励（95分以上）
    STREAK_BONUS: 3, // 连续练习奖励
  };

  async calculateAndAwardPoints(
    userId: string,
    sessionId: string,
    averageScore: number,
    totalTurns: number
  ): Promise<PointsResult> {
    let pointsEarned = 0;
    const reasons: string[] = [];

    // 1. 完成对话基础积分
    pointsEarned += this.POINTS_RULES.COMPLETE_SESSION;
    reasons.push(`完成对话 +${this.POINTS_RULES.COMPLETE_SESSION}`);

    // 2. 轮次积分
    const turnPoints = totalTurns * this.POINTS_RULES.PER_TURN;
    pointsEarned += turnPoints;
    reasons.push(`${totalTurns}轮对话 +${turnPoints}`);

    // 3. 高分奖励
    if (averageScore >= 95) {
      pointsEarned += this.POINTS_RULES.PERFECT_SCORE_BONUS;
      reasons.push(`满分奖励 +${this.POINTS_RULES.PERFECT_SCORE_BONUS}`);
    } else if (averageScore >= 80) {
      pointsEarned += this.POINTS_RULES.HIGH_SCORE_BONUS;
      reasons.push(`高分奖励 +${this.POINTS_RULES.HIGH_SCORE_BONUS}`);
    }

    // 4. 连续练习奖励（检查最近是否有练习）
    const recentSession = await prisma.session.findFirst({
      where: {
        userId,
        status: "completed",
        endedAt: { not: null },
        id: { not: sessionId },
      },
      orderBy: { endedAt: "desc" },
    });

    if (recentSession && recentSession.endedAt) {
      const hoursSinceLastSession =
        (Date.now() - recentSession.endedAt.getTime()) / (1000 * 60 * 60);
      if (hoursSinceLastSession < 24) {
        pointsEarned += this.POINTS_RULES.STREAK_BONUS;
        reasons.push(`连续练习 +${this.POINTS_RULES.STREAK_BONUS}`);
      }
    }

    // 保存积分记录
    await prisma.pointsLog.create({
      data: {
        userId,
        sessionId,
        points: pointsEarned,
        reason: reasons.join(", "),
      },
    });

    // 更新用户总积分
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        totalPoints: {
          increment: pointsEarned,
        },
      },
    });

    return {
      pointsEarned,
      reason: reasons.join(", "),
      totalPoints: user.totalPoints,
    };
  }

  async getUserPoints(userId: string): Promise<number> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { totalPoints: true },
    });
    return user?.totalPoints || 0;
  }

  async getPointsHistory(
    userId: string,
    options?: { limit?: number; offset?: number }
  ) {
    const { limit = 20, offset = 0 } = options || {};

    return prisma.pointsLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    });
  }
}

export const pointsService = new PointsService();
