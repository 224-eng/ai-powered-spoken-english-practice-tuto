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
