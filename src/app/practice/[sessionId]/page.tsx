"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { ChatBubble } from "@/components/conversation/ChatBubble";
import { RecordButton } from "@/components/ui/record-button";
import { Button } from "@/components/ui/button";
import { ScoreOverview } from "@/components/assessment/ScoreDisplay";
import { WordHighlight } from "@/components/assessment/WordHighlight";
import { ErrorList } from "@/components/assessment/ErrorList";
import {
  transcribeAudioAPI,
  synthesizeSpeechAPI,
  replyConversationAPI,
  endConversationAPI,
  assessPronunciationAPI,
  checkGrammarAPI,
  getSessionDetailAPI,
} from "@/lib/api-client";
import type { AssessPronunciationResult, CheckGrammarResult } from "@/lib/api-client";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  audioUrl?: string;
  assessment?: AssessPronunciationResult;
  grammar?: CheckGrammarResult;
}

export default function PracticePage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth(true);
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentAudioUrl, setCurrentAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [totalTurns, setTotalTurns] = useState(0);
  const [isMaxTurns, setIsMaxTurns] = useState(false);
  const [userAvatarUrl, setUserAvatarUrl] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 获取用户头像
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchUserProfile = async () => {
      try {
        const response = await fetch("/api/user/profile");
        const result = await response.json();
        if (result.success && result.data.user.avatarUrl) {
          setUserAvatarUrl(result.data.user.avatarUrl);
        }
      } catch (err) {
        console.error("获取用户头像失败:", err);
      }
    };

    fetchUserProfile();
  }, [isAuthenticated]);

  // 加载会话历史（支持恢复对话）
  useEffect(() => {
    if (!isAuthenticated) return;

    const loadSessionHistory = async () => {
      try {
        const data = await getSessionDetailAPI(sessionId);
        const { session, turns } = data;

        // 更新轮次信息
        setTotalTurns(session.totalTurns);
        setIsMaxTurns(session.totalTurns >= 10);

        // 如果有历史对话记录，加载到消息列表
        if (turns.length > 0) {
          const historicalMessages: Message[] = turns.map((turn) => ({
            id: turn.id,
            role: turn.role as "user" | "assistant",
            content: turn.text,
            timestamp: new Date(turn.createdAt).toLocaleTimeString(),
          }));
          setMessages(historicalMessages);
        } else {
          // 新对话，从 sessionStorage 加载开场白
          const openingLine = sessionStorage.getItem(`openingLine-${sessionId}`);
          if (openingLine) {
            setMessages([
              {
                id: "opening",
                role: "assistant",
                content: openingLine,
                timestamp: new Date().toLocaleTimeString(),
              },
            ]);
          }
        }
      } catch (err) {
        console.error("加载会话历史失败:", err);
        // 回退到 sessionStorage 方式
        const openingLine = sessionStorage.getItem(`openingLine-${sessionId}`);
        if (openingLine) {
          setMessages([
            {
              id: "opening",
              role: "assistant",
              content: openingLine,
              timestamp: new Date().toLocaleTimeString(),
            },
          ]);
        }
      }
    };

    loadSessionHistory();
  }, [sessionId, isAuthenticated]);

  const handleRecordingComplete = async (audioBlob: Blob) => {
    setIsLoading(true);
    setError(null);

    try {
      // 1. 语音识别
      const transcription = await transcribeAudioAPI(audioBlob);
      const userText = transcription.text;

      // 2. 添加用户消息（先不包含评分）
      const userMessageId = `user-${Date.now()}`;
      const userMessage: Message = {
        id: userMessageId,
        role: "user",
        content: userText,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, userMessage]);

      // 3. 先调用对话回复 API（创建用户消息并获取 AI 回复）
      const replyResult = await replyConversationAPI({
        sessionId,
        userMessage: userText,
      });

      // 使用 reply API 返回的 turnIndex（数据库中的实际索引）
      const userTurnIndex = replyResult.turnIndex - 1;

      // 4. 并行调用发音评分和语法纠错
      const [pronunciationResult, grammarResult] = await Promise.all([
        assessPronunciationAPI({
          sessionId,
          turnIndex: userTurnIndex,
          userText,
          expectedText: messages[messages.length - 1]?.content || "",
        }).catch((err) => {
          console.error("发音评分失败:", err);
          return null;
        }),
        checkGrammarAPI({
          sessionId,
          turnIndex: userTurnIndex,
          text: userText,
        }).catch((err) => {
          console.error("语法检查失败:", err);
          return null;
        }),
      ]);

      // 4. 更新用户消息，添加评分结果
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === userMessageId
            ? {
                ...msg,
                assessment: pronunciationResult || undefined,
                grammar: grammarResult || undefined,
              }
            : msg
        )
      );

      // 5. 添加 AI 回复
      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: replyResult.reply,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, aiMessage]);

      // 6. 更新轮次
      setTotalTurns(replyResult.totalTurns);
      setIsMaxTurns(replyResult.isMaxTurns);

      // 7. 生成 AI 语音
      console.log("TTS 调试 - replyResult.reply:", replyResult.reply);
      console.log("TTS 调试 - reply 长度:", replyResult.reply?.length);
      if (replyResult.reply && replyResult.reply.trim()) {
        try {
          const audioBlob = await synthesizeSpeechAPI(replyResult.reply);
          const audioUrl = URL.createObjectURL(audioBlob);
          setCurrentAudioUrl(audioUrl);
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === aiMessage.id ? { ...msg, audioUrl } : msg
            )
          );
        } catch (ttsError) {
          console.error("TTS 失败:", ttsError);
        }
      } else {
        console.warn("TTS 跳过: reply 为空");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "处理失败");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndConversation = async () => {
    try {
      await endConversationAPI({ sessionId });
      // 跳转到历史页面，报告在后台异步生成
      router.push("/history?report=generating");
    } catch (err) {
      setError(err instanceof Error ? err.message : "结束对话失败");
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      {/* Header */}
      <div className="border-b border-border p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/")}
              className="text-muted-foreground"
            >
              ← 返回
            </Button>
            <div>
              <h1 className="text-lg font-semibold">练习对话</h1>
              <p className="text-sm text-muted-foreground">
                第 {totalTurns} / 10 轮
              </p>
            </div>
          </div>
          <Button variant="outline" onClick={handleEndConversation}>
            结束对话
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div key={message.id} className="space-y-2">
            <ChatBubble
              role={message.role}
              content={message.content}
              timestamp={message.timestamp}
              avatarUrl={message.role === "user" ? userAvatarUrl : null}
            />
            {message.audioUrl && (
              <div className="ml-11">
                <audio controls src={message.audioUrl} className="h-8 w-64" />
              </div>
            )}
            {/* 发音评分 */}
            {message.assessment && (
              <div className="ml-11 space-y-3 rounded-lg border border-border p-4">
                <ScoreOverview
                  overallScore={message.assessment.overallScore}
                  fluency={message.assessment.fluency}
                  accuracy={message.assessment.accuracy}
                  completeness={message.assessment.completeness}
                />
                {message.assessment.wordScores.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-medium text-muted-foreground">单词评分</p>
                    <WordHighlight wordScores={message.assessment.wordScores} />
                  </div>
                )}
                {message.assessment.feedback && (
                  <p className="text-sm text-muted-foreground">
                    {message.assessment.feedback}
                  </p>
                )}
              </div>
            )}
            {/* 语法纠错 */}
            {message.grammar && message.grammar.hasErrors && (
              <div className="ml-11">
                <ErrorList corrections={message.grammar.corrections} />
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-foreground border-t-transparent" />
            <span className="text-sm">AI 思考中...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Error */}
      {error && (
        <div className="border-t border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Max turns warning */}
      {isMaxTurns && (
        <div className="border-t border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-700">
          已达到最大对话轮次，请点击&quot;结束对话&quot;查看报告
        </div>
      )}

      {/* Recording area */}
      <div className="border-t border-border p-4">
        <div className="flex flex-col items-center gap-4">
          {isLoading ? (
            <div className="text-sm text-muted-foreground">处理中...</div>
          ) : (
            <RecordButton
              onRecordingComplete={handleRecordingComplete}
              disabled={isMaxTurns}
            />
          )}
        </div>
      </div>
    </div>
  );
}
