import type { TranscriptionResult } from "@/modules/voice-engine";

export async function transcribeAudioAPI(
  audioBlob: Blob
): Promise<TranscriptionResult> {
  const formData = new FormData();
  formData.append("audio", audioBlob);

  const response = await fetch("/api/voice/transcribe", {
    method: "POST",
    body: formData,
  });

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "语音识别失败");
  }

  return result.data;
}

export async function synthesizeSpeechAPI(
  text: string,
  voice?: string
): Promise<Blob> {
  const response = await fetch("/api/voice/synthesize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, voice }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "语音合成失败");
  }

  return response.blob();
}

export interface StartConversationParams {
  sceneId: string;
  personaId?: string;
  difficultyId?: string;
  provider?: "openai" | "anthropic";
  customScene?: {
    name: string;
    description: string;
    icon: string;
  };
}

export interface StartConversationResult {
  sessionId: string;
  openingLine: string;
  scene: {
    id: string;
    name: string;
    icon: string;
  };
  persona: {
    id: string;
    name: string;
    icon: string;
  };
  difficulty: {
    id: string;
    name: string;
  };
}

export async function startConversationAPI(
  params: StartConversationParams
): Promise<StartConversationResult> {
  const response = await fetch("/api/conversation/start", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "创建对话失败");
  }

  return result.data;
}

export interface ReplyParams {
  sessionId: string;
  userMessage: string;
  provider?: "openai" | "anthropic";
}

export interface ReplyResult {
  reply: string;
  turnIndex: number;
  totalTurns: number;
  isMaxTurns: boolean;
  remainingTurns: number;
}

export interface StreamEvent {
  type: "start" | "content" | "done" | "error";
  turnIndex?: number;
  content?: string;
  totalTurns?: number;
  isMaxTurns?: boolean;
  remainingTurns?: number;
  cleanedText?: string;
  error?: string;
}

export async function replyConversationStreamAPI(
  params: ReplyParams,
  onEvent: (event: StreamEvent) => void
): Promise<void> {
  const response = await fetch("/api/conversation/reply-stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "对话回复失败");
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error("无法读取流");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        try {
          const event: StreamEvent = JSON.parse(line.slice(6));
          onEvent(event);
          if (event.type === "done" || event.type === "error") return;
        } catch {
          // ignore parse errors
        }
      }
    }
  }
}

export async function replyConversationAPI(
  params: ReplyParams
): Promise<ReplyResult> {
  const response = await fetch("/api/conversation/reply", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "对话回复失败");
  }

  return result.data;
}

export interface EndConversationParams {
  sessionId: string;
}

export interface EndConversationResult {
  sessionId: string;
  status: string;
  totalTurns: number;
  duration: number;
  averageScore: number;
  startedAt: string;
  endedAt: string;
}

export async function endConversationAPI(
  params: EndConversationParams
): Promise<EndConversationResult> {
  const response = await fetch("/api/conversation/end", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "结束对话失败");
  }

  return result.data;
}

export interface AssessPronunciationParams {
  sessionId: string;
  turnIndex: number;
  userText: string;
  expectedText: string;
  provider?: "openai" | "anthropic";
}

export interface WordScore {
  word: string;
  score: number;
  isCorrect: boolean;
  issue?: string;
}

export interface AssessPronunciationResult {
  overallScore: number;
  fluency: number;
  accuracy: number;
  completeness: number;
  wordScores: WordScore[];
  feedback: string;
  suggestions: string[];
}

export async function assessPronunciationAPI(
  params: AssessPronunciationParams
): Promise<AssessPronunciationResult> {
  const response = await fetch("/api/assessment/pronunciation", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "发音评分失败");
  }

  return result.data;
}

export interface CheckGrammarParams {
  sessionId: string;
  turnIndex: number;
  text: string;
  provider?: "openai" | "anthropic";
}

export interface GrammarCorrection {
  original: string;
  corrected: string;
  explanation: string;
  example: string;
  severity: "low" | "medium" | "high";
  type: string;
}

export interface CheckGrammarResult {
  hasErrors: boolean;
  corrections: GrammarCorrection[];
  overallFeedback: string;
  correctedText: string;
}

export async function checkGrammarAPI(
  params: CheckGrammarParams
): Promise<CheckGrammarResult> {
  const response = await fetch("/api/assessment/grammar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "语法检查失败");
  }

  return result.data;
}

export interface ReportData {
  sessionId: string;
  sceneName?: string;
  content: string;
  averageScore: number;
  totalTurns: number;
  duration: number;
  errorSummary?: string;
  topErrors?: string[];
  createdAt?: string;
}

export async function getReportAPI(sessionId: string): Promise<ReportData> {
  const response = await fetch(`/api/report/${sessionId}`);

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "获取报告失败");
  }

  return result.data;
}

export interface ActiveSession {
  id: string;
  sceneId: string;
  sceneName: string;
  sceneIcon: string;
  persona: string;
  difficulty: string;
  totalTurns: number;
  startedAt: string;
  lastMessage: string | null;
  lastRole: string | null;
}

export async function getActiveSessionsAPI(): Promise<ActiveSession[]> {
  const response = await fetch("/api/conversation/active");

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "查询活跃会话失败");
  }

  return result.data.sessions;
}

export interface SessionTurnGrammar {
  original: string;
  corrected: string;
  explanation: string;
  example: string;
  severity: string;
}

export interface SessionTurn {
  id: string;
  turnIndex: number;
  role: string;
  text: string;
  score: number | null;
  createdAt: string;
  grammarCorrections?: SessionTurnGrammar[];
}

export interface SessionDetail {
  id: string;
  sceneId: string;
  sceneName: string;
  sceneIcon: string;
  persona: string;
  personaName: string;
  difficulty: string;
  difficultyName: string;
  status: string;
  totalTurns: number;
  startedAt: string;
  endedAt: string | null;
}

export async function getSessionDetailAPI(
  sessionId: string
): Promise<{ session: SessionDetail; turns: SessionTurn[] }> {
  const response = await fetch(`/api/conversation/${sessionId}`);

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "获取会话详情失败");
  }

  return result.data;
}

export interface LearningPlan {
  id: string;
  userId: string;
  weeklyGoal: number;
  dailyMinutes: number;
  reminderEnabled: boolean;
  reminderTime: string | null;
  createdAt: string;
  updatedAt: string;
}

export async function getLearningPlanAPI(): Promise<LearningPlan> {
  const response = await fetch("/api/learning-plan");

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "获取学习计划失败");
  }

  return result.data;
}

export interface UpdateLearningPlanParams {
  weeklyGoal?: number;
  dailyMinutes?: number;
  reminderEnabled?: boolean;
  reminderTime?: string;
}

export async function updateLearningPlanAPI(
  params: UpdateLearningPlanParams
): Promise<LearningPlan> {
  const response = await fetch("/api/learning-plan", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "更新学习计划失败");
  }

  return result.data;
}

export interface LearningProgress {
  weeklyGoal: number;
  dailyMinutesGoal: number;
  weeklySessions: number;
  todayMinutes: number;
  dailyStats: {
    date: string;
    count: number;
    isToday: boolean;
  }[];
}

export async function getLearningProgressAPI(): Promise<LearningProgress> {
  const response = await fetch("/api/learning-plan/progress");

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "获取学习进度失败");
  }

  return result.data;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  totalPoints: number;
  createdAt: string;
}

export interface UpdateProfileParams {
  displayName?: string;
  avatarUrl?: string;
}

export async function updateProfileAPI(
  params: UpdateProfileParams
): Promise<UserProfile> {
  const response = await fetch("/api/user/update-profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "更新个人资料失败");
  }

  return result.data;
}

export interface LeaderboardUser {
  rank: number;
  id: string;
  displayName: string;
  avatarUrl: string | null;
  totalPoints: number;
  completedSessions: number;
  averageScore: number;
  isCurrentUser: boolean;
}

export interface LeaderboardData {
  leaderboard: LeaderboardUser[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  currentUserRank: number | null;
}

export async function getLeaderboardAPI(
  page = 1,
  pageSize = 20
): Promise<LeaderboardData> {
  const response = await fetch(
    `/api/leaderboard?page=${page}&pageSize=${pageSize}`
  );

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "获取排行榜失败");
  }

  return result.data;
}

export interface Achievement {
  id: string;
  code: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  requirement: number;
  unlocked: boolean;
}

export async function getAchievementsAPI(): Promise<Achievement[]> {
  const response = await fetch("/api/achievement");

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "获取成就列表失败");
  }

  return result.data;
}

export async function seedAchievementsAPI(): Promise<void> {
  const response = await fetch("/api/achievement/seed", {
    method: "POST",
  });

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "初始化成就数据失败");
  }
}

export async function translateAPI(
  text: string,
  provider?: "openai" | "anthropic"
): Promise<string> {
  const response = await fetch("/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, provider }),
  });

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "翻译失败");
  }

  return result.data.translation;
}

export async function exportCSV(): Promise<void> {
  const response = await fetch("/api/export/csv");

  if (!response.ok) {
    throw new Error("导出 CSV 失败");
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `speakeasy-practice-${new Date().toISOString().split("T")[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}

export async function exportReport(): Promise<void> {
  const response = await fetch("/api/export/pdf");

  if (!response.ok) {
    throw new Error("导出报告失败");
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `speakeasy-report-${new Date().toISOString().split("T")[0]}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}
