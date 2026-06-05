"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SceneSelector } from "@/components/conversation/SceneSelector";
import { Scene } from "@/modules/conversation/scenes";

export default function HomePage() {
  const [selectedScene, setSelectedScene] = useState<Scene | null>(null);
  const router = useRouter();

  const handleSceneSelect = (scene: Scene) => {
    setSelectedScene(scene);
    router.push(`/practice/${scene.id}`);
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
