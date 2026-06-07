"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { SceneSelector } from "@/components/conversation/SceneSelector";
import { PersonaToggle } from "@/components/conversation/PersonaToggle";
import { DifficultyPicker } from "@/components/conversation/DifficultyPicker";
import { Scene } from "@/modules/conversation/scenes";
import { Persona, DifficultyOption } from "@/modules/conversation/personas";
import { startConversationAPI } from "@/lib/api-client";
import type { StartConversationParams } from "@/lib/api-client";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  const [selectedScene, setSelectedScene] = useState<Scene | null>(null);
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyOption | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSceneSelect = (scene: Scene) => {
    setSelectedScene(scene);
  };

  const handleStartConversation = async () => {
    if (!selectedScene) return;

    setIsLoading(true);
    setError(null);

    try {
      const params: StartConversationParams = {
        sceneId: selectedScene.id,
        personaId: selectedPersona?.id || "friendly",
        difficultyId: selectedDifficulty?.id || "intermediate",
      };

      // 自定义场景传递场景数据
      if (selectedScene.id === "custom") {
        params.customScene = {
          name: selectedScene.name,
          description: selectedScene.description,
          icon: selectedScene.icon,
        };
      }

      const result = await startConversationAPI(params);

      // 将开场白存入 sessionStorage
      sessionStorage.setItem(`openingLine-${result.sessionId}`, result.openingLine);

      // 跳转到练习页面
      router.push(`/practice/${result.sessionId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "创建对话失败");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="pt-8 text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          练口语，从对话开始
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-muted-foreground">
          选择一个真实场景，与 AI 进行沉浸式英语对话。
          实时评测发音，智能纠错，生成课后报告。
        </p>
      </section>

      {/* Frontier features */}
      <section className="space-y-4">
        <h2 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          前沿功能（开发中）
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <button
            onClick={() => toast.info("数字人功能开发中，敬请期待")}
            className="rounded-lg border border-border/60 p-4 text-left transition-colors hover:bg-muted/50"
          >
            <p className="text-[13px] font-medium text-foreground">数字人对话</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              与虚拟数字人面对面交流
            </p>
          </button>
          <button
            onClick={() => toast.info("AI 视频功能开发中，敬请期待")}
            className="rounded-lg border border-border/60 p-4 text-left transition-colors hover:bg-muted/50"
          >
            <p className="text-[13px] font-medium text-foreground">AI 视频场景</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              沉浸式视频场景对话练习
            </p>
          </button>
          <button
            onClick={() => toast.info("情感识别功能开发中，敬请期待")}
            className="rounded-lg border border-border/60 p-4 text-left transition-colors hover:bg-muted/50"
          >
            <p className="text-[13px] font-medium text-foreground">情感识别</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              AI 感知你的情绪并调整回复
            </p>
          </button>
        </div>
      </section>

      {/* Scene Grid */}
      <section className="space-y-6">
        <h2 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          选择场景
        </h2>
        <SceneSelector
          selectedSceneId={selectedScene?.id ?? null}
          onSceneSelect={handleSceneSelect}
        />
      </section>

      {/* Persona & Difficulty */}
      {selectedScene && (
        <section className="space-y-6">
          <h2 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            选择人设
          </h2>
          <PersonaToggle
            selectedPersonaId={selectedPersona?.id ?? null}
            onPersonaSelect={setSelectedPersona}
          />

          <h2 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            选择难度
          </h2>
          <DifficultyPicker
            selectedDifficulty={selectedDifficulty?.id ?? null}
            onDifficultySelect={setSelectedDifficulty}
          />

          <div className="flex justify-center">
            <Button
              size="lg"
              onClick={handleStartConversation}
              disabled={isLoading}
            >
              {isLoading ? "创建中..." : "开始练习"}
            </Button>
          </div>
        </section>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Feature hint */}
      <section className="border-t border-border/60 pt-10">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <p className="text-[13px] font-medium text-foreground">语音识别</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              基于 Whisper 的高精度语音转文字
            </p>
          </div>
          <div>
            <p className="text-[13px] font-medium text-foreground">发音评测</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              逐词打分，精准定位发音问题
            </p>
          </div>
          <div>
            <p className="text-[13px] font-medium text-foreground">课后报告</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              练习总结与针对性改进建议
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
