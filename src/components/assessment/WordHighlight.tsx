"use client";

import { cn } from "@/lib/utils";

interface WordScore {
  word: string;
  score: number;
  isCorrect: boolean;
  issue?: string;
}

interface WordHighlightProps {
  wordScores: WordScore[];
  className?: string;
}

export function WordHighlight({ wordScores, className }: WordHighlightProps) {
  if (!wordScores || wordScores.length === 0) {
    return null;
  }

  const getWordColor = (score: number) => {
    if (score >= 80) return "bg-green-100 text-green-800";
    if (score >= 60) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {wordScores.map((wordScore, index) => (
        <span
          key={index}
          className={cn(
            "inline-block rounded px-1.5 py-0.5 text-sm",
            getWordColor(wordScore.score)
          )}
          title={wordScore.issue || `分数: ${wordScore.score}`}
        >
          {wordScore.word}
        </span>
      ))}
    </div>
  );
}
