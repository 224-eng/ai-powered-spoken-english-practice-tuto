"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChatBubble } from "@/components/conversation/ChatBubble";
import { RecordButton } from "@/components/ui/record-button";
import { Button } from "@/components/ui/button";
import { transcribeAudioAPI, synthesizeSpeechAPI, replyConversationAPI, endConversationAPI } from "@/lib/api-client";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  audioUrl?: string;
}

export default function PracticePage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentAudioUrl, setCurrentAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [totalTurns, setTotalTurns] = useState(0);
  const [isMaxTurns, setIsMaxTurns] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 从 sessionStorage 加载开场白
  useEffect(() => {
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
  }, [sessionId]);

  const handleRecordingComplete = async (audioBlob: Blob) => {
    setIsLoading(true);
    setError(null);

    try {
      // 1. 语音识别
      const transcription = await transcribeAudioAPI(audioBlob);

      // 2. 添加用户消息
      const userMessage: Message = {
        id: `user-${Date.now()}`,
        role: "user",
        content: transcription.text,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, userMessage]);

      // 3. 调用对话回复 API
      const replyResult = await replyConversationAPI({
        sessionId,
        userMessage: transcription.text,
      });

      // 4. 添加 AI 回复
      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: replyResult.reply,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, aiMessage]);

      // 5. 更新轮次
      setTotalTurns(replyResult.totalTurns);
      setIsMaxTurns(replyResult.isMaxTurns);

      // 6. 生成 AI 语音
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
    } catch (err) {
      setError(err instanceof Error ? err.message : "处理失败");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndConversation = async () => {
    try {
      await endConversationAPI({ sessionId });
      router.push(`/report/${sessionId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "结束对话失败");
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      {/* Header */}
      <div className="border-b border-border p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold">练习对话</h1>
            <p className="text-sm text-muted-foreground">
              第 {totalTurns} / 10 轮
            </p>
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
            />
            {message.audioUrl && (
              <div className="ml-11">
                <audio controls src={message.audioUrl} className="h-8 w-64" />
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
