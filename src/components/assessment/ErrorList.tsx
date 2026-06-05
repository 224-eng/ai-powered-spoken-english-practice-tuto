"use client";

import { cn } from "@/lib/utils";

interface GrammarCorrection {
  original: string;
  corrected: string;
  explanation: string;
  example: string;
  severity: "low" | "medium" | "high";
  type: string;
}

interface ErrorListProps {
  corrections: GrammarCorrection[];
  className?: string;
}

export function ErrorList({ corrections, className }: ErrorListProps) {
  if (!corrections || corrections.length === 0) {
    return (
      <div className={cn("rounded-lg border border-green-200 bg-green-50 p-4", className)}>
        <p className="text-sm text-green-700">没有发现语法错误，很好！</p>
      </div>
    );
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "border-red-200 bg-red-50";
      case "medium":
        return "border-yellow-200 bg-yellow-50";
      case "low":
        return "border-blue-200 bg-blue-50";
      default:
        return "border-gray-200 bg-gray-50";
    }
  };

  const getSeverityLabel = (severity: string) => {
    switch (severity) {
      case "high":
        return "严重";
      case "medium":
        return "中等";
      case "low":
        return "轻微";
      default:
        return "未知";
    }
  };

  const getTypeLabel = (type: string) => {
    const typeMap: Record<string, string> = {
      tense: "时态",
      spelling: "拼写",
      word_order: "语序",
      article: "冠词",
      preposition: "介词",
      subject_verb_agreement: "主谓一致",
      plural: "复数",
      other: "其他",
    };
    return typeMap[type] || type;
  };

  return (
    <div className={cn("space-y-3", className)}>
      <h4 className="text-sm font-medium text-foreground">语法纠错</h4>
      {corrections.map((correction, index) => (
        <div
          key={index}
          className={cn("rounded-lg border p-3", getSeverityColor(correction.severity))}
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs px-2 py-0.5 rounded-full bg-white/50">
              {getTypeLabel(correction.type)}
            </span>
            <span className="text-xs text-muted-foreground">
              {getSeverityLabel(correction.severity)}
            </span>
          </div>

          <div className="space-y-1">
            <p className="text-sm">
              <span className="line-through text-red-600">{correction.original}</span>
              <span className="mx-2">→</span>
              <span className="text-green-600 font-medium">{correction.corrected}</span>
            </p>
            <p className="text-xs text-muted-foreground">{correction.explanation}</p>
            {correction.example && (
              <p className="text-xs text-muted-foreground italic">
                例句: {correction.example}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
