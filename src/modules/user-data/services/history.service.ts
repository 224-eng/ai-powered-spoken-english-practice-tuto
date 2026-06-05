import { sessionRepository, SessionSummary } from "../repositories/session.repository";
import { getSceneById } from "@/modules/conversation/scenes";

export interface HistoryItem {
  id: string;
  sceneId: string;
  sceneName: string;
  sceneIcon: string;
  persona: string;
  difficulty: string;
  status: string;
  totalTurns: number;
  averageScore: number;
  duration: number;
  startedAt: Date;
  endedAt: Date | null;
}

export interface HistoryListResult {
  items: HistoryItem[];
  total: number;
  hasMore: boolean;
}

export class HistoryService {
  async getHistory(
    userId: string,
    options?: {
      status?: string;
      page?: number;
      pageSize?: number;
    }
  ): Promise<HistoryListResult> {
    const { status, page = 1, pageSize = 10 } = options || {};
    const offset = (page - 1) * pageSize;

    const [sessions, total] = await Promise.all([
      sessionRepository.findByUserId(userId, {
        status,
        limit: pageSize,
        offset,
      }),
      sessionRepository.countByUserId(userId, status),
    ]);

    const items: HistoryItem[] = sessions.map((session) => {
      const scene = getSceneById(session.sceneId);
      return {
        id: session.id,
        sceneId: session.sceneId,
        sceneName: scene?.name || session.sceneId,
        sceneIcon: scene?.icon || "📚",
        persona: session.persona,
        difficulty: session.difficulty,
        status: session.status,
        totalTurns: session.totalTurns,
        averageScore: session.averageScore,
        duration: session.duration,
        startedAt: session.startedAt,
        endedAt: session.endedAt,
      };
    });

    return {
      items,
      total,
      hasMore: offset + pageSize < total,
    };
  }

  async getSessionDetail(sessionId: string) {
    const session = await sessionRepository.findById(sessionId);
    if (!session) {
      return null;
    }

    const scene = getSceneById(session.sceneId);
    return {
      ...session,
      sceneName: scene?.name || session.sceneId,
      sceneIcon: scene?.icon || "📚",
    };
  }

  formatDuration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    if (minutes === 0) {
      return `${remainingSeconds}秒`;
    }
    return `${minutes}分${remainingSeconds > 0 ? `${remainingSeconds}秒` : ""}`;
  }
}

export const historyService = new HistoryService();
