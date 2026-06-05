"use client";

import { ScoreOverview } from "@/components/assessment/ScoreDisplay";
import { WordHighlight } from "@/components/assessment/WordHighlight";
import { ErrorList } from "@/components/assessment/ErrorList";

const mockWordScores = [
  { word: "I", score: 100, isCorrect: true },
  { word: "am", score: 95, isCorrect: true },
  { word: "a", score: 100, isCorrect: true },
  { word: "software", score: 85, isCorrect: true },
  { word: "engineer", score: 70, isCorrect: true, issue: "发音不够清晰" },
  { word: "and", score: 90, isCorrect: true },
  { word: "I", score: 100, isCorrect: true },
  { word: "like", score: 60, isCorrect: false, issue: "应该是 enjoy" },
  { word: "coding", score: 50, isCorrect: false, issue: "应该是 programming" },
];

const mockCorrections = [
  {
    original: "I goed",
    corrected: "I went",
    explanation: "go的过去式是不规则变化，应为went",
    example: "I went to the store yesterday.",
    severity: "medium" as const,
    type: "tense",
  },
  {
    original: "a apple",
    corrected: "an apple",
    explanation: "以元音开头的单词前用an",
    example: "I ate an apple.",
    severity: "low" as const,
    type: "article",
  },
  {
    original: "He don't like",
    corrected: "He doesn't like",
    explanation: "第三人称单数用doesn't",
    example: "He doesn't like coffee.",
    severity: "high" as const,
    type: "subject_verb_agreement",
  },
];

export default function TestAssessmentPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-8 p-8">
      <h1 className="text-2xl font-bold">评分组件测试</h1>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">发音评分展示</h2>
        <ScoreOverview
          overallScore={75}
          fluency={80}
          accuracy={70}
          completeness={65}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">单词高亮</h2>
        <p className="text-sm text-muted-foreground">
          颜色说明：绿色(80+)、黄色(60-79)、红色(&lt;60)
        </p>
        <WordHighlight wordScores={mockWordScores} />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">语法纠错列表</h2>
        <ErrorList corrections={mockCorrections} />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">无错误情况</h2>
        <ErrorList corrections={[]} />
      </section>
    </div>
  );
}
