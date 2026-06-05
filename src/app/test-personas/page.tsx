"use client";

import { useState } from "react";
import { PersonaToggle } from "@/components/conversation/PersonaToggle";
import { DifficultyPicker } from "@/components/conversation/DifficultyPicker";
import { Persona, DifficultyOption } from "@/modules/conversation/personas";

export default function TestPersonasPage() {
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyOption | null>(null);

  return (
    <div className="mx-auto max-w-2xl space-y-8 p-8">
      <h1 className="text-2xl font-bold">人设与难度选择测试</h1>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">选择 AI 人设</h2>
        <PersonaToggle
          selectedPersonaId={selectedPersona?.id ?? null}
          onPersonaSelect={setSelectedPersona}
        />
        {selectedPersona && (
          <div className="rounded-lg border p-4">
            <p className="font-medium">已选择：{selectedPersona.icon} {selectedPersona.name}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              系统提示词后缀：{selectedPersona.systemPromptSuffix}
            </p>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">选择难度级别</h2>
        <DifficultyPicker
          selectedDifficulty={selectedDifficulty?.id ?? null}
          onDifficultySelect={setSelectedDifficulty}
        />
        {selectedDifficulty && (
          <div className="rounded-lg border p-4">
            <p className="font-medium">已选择：{selectedDifficulty.name} ({selectedDifficulty.nameEn})</p>
            <p className="mt-2 text-sm text-muted-foreground">
              系统提示词后缀：{selectedDifficulty.systemPromptSuffix}
            </p>
          </div>
        )}
      </section>

      <section className="rounded-lg border p-4">
        <h3 className="font-semibold">组合结果</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          {selectedPersona && selectedDifficulty
            ? `将使用「${selectedPersona.name}」人设 +「${selectedDifficulty.name}」难度进行对话`
            : "请先选择人设和难度"}
        </p>
      </section>
    </div>
  );
}
