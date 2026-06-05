"use client";

import { difficulties, Difficulty, DifficultyOption } from "@/modules/conversation/personas";
import { cn } from "@/lib/utils";

interface DifficultyPickerProps {
  selectedDifficulty: Difficulty | null;
  onDifficultySelect: (difficulty: DifficultyOption) => void;
  className?: string;
}

export function DifficultyPicker({
  selectedDifficulty,
  onDifficultySelect,
  className,
}: DifficultyPickerProps) {
  return (
    <div className={cn("flex gap-3", className)}>
      {difficulties.map((difficulty) => (
        <button
          key={difficulty.id}
          onClick={() => onDifficultySelect(difficulty)}
          className={cn(
            "flex-1 rounded-lg border p-4 transition-all",
            selectedDifficulty === difficulty.id
              ? "border-foreground bg-foreground text-background"
              : "border-border hover:border-foreground/50"
          )}
        >
          <p className="text-sm font-medium">{difficulty.name}</p>
          <p className="mt-1 text-xs opacity-80">{difficulty.nameEn}</p>
          <p className="mt-2 text-xs opacity-70">{difficulty.description}</p>
        </button>
      ))}
    </div>
  );
}
