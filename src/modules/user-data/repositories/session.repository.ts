import { prisma } from "@/lib/prisma";
import { Session, Turn, GrammarCorrection, Report } from "@prisma/client";

export type SessionWithDetails = Session & {
  turns: Turn[];
  grammarCorrections: GrammarCorrection[];
  report: Report | null;
};

export interface SessionSummary {
  id: string;
  sceneId: string;
  persona: string;
  difficulty: string;
  status: string;
  totalTurns: number;
  averageScore: number;
  duration: number;
  startedAt: Date;
  endedAt: Date | null;
}

export class SessionRepository {
  async findById(id: string): Promise<SessionWithDetails | null> {
    return prisma.session.findUnique({
      where: { id },
      include: {
        turns: { orderBy: { turnIndex: "asc" } },
        grammarCorrections: true,
        report: true,
      },
    });
  }

  async findByUserId(
    userId: string,
    options?: {
      status?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<SessionSummary[]> {
    const { status, limit = 20, offset = 0 } = options || {};

    return prisma.session.findMany({
      where: {
        userId,
        ...(status ? { status } : {}),
      },
      select: {
        id: true,
        sceneId: true,
        persona: true,
        difficulty: true,
        status: true,
        totalTurns: true,
        averageScore: true,
        duration: true,
        startedAt: true,
        endedAt: true,
      },
      orderBy: { startedAt: "desc" },
      take: limit,
      skip: offset,
    });
  }

  async countByUserId(userId: string, status?: string): Promise<number> {
    return prisma.session.count({
      where: {
        userId,
        ...(status ? { status } : {}),
      },
    });
  }

  async updateStatus(
    id: string,
    status: string,
    data?: { endedAt?: Date; duration?: number; averageScore?: number }
  ): Promise<Session> {
    return prisma.session.update({
      where: { id },
      data: {
        status,
        ...data,
      },
    });
  }

  async updateAverageScore(id: string, averageScore: number): Promise<Session> {
    return prisma.session.update({
      where: { id },
      data: { averageScore },
    });
  }

  async getTurns(sessionId: string): Promise<Turn[]> {
    return prisma.turn.findMany({
      where: { sessionId },
      orderBy: { turnIndex: "asc" },
    });
  }

  async getGrammarCorrections(sessionId: string): Promise<GrammarCorrection[]> {
    return prisma.grammarCorrection.findMany({
      where: { sessionId },
      orderBy: { turnIndex: "asc" },
    });
  }
}

export const sessionRepository = new SessionRepository();
