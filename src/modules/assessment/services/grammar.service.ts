import { chatCompletion } from "@/lib/llm-adapter";

export interface GrammarCorrection {
  original: string; // 原始文本
  corrected: string; // 修正后文本
  explanation: string; // 错误说明（中文）
  example: string; // 例句
  severity: "low" | "medium" | "high"; // 严重程度
  type: string; // 错误类型：tense, spelling, word_order, article, preposition, etc.
}

export interface GrammarCheckResult {
  hasErrors: boolean;
  corrections: GrammarCorrection[];
  overallFeedback: string; // 整体反馈（中文）
  correctedText: string; // 完整修正后的文本
}

export interface CheckGrammarParams {
  text: string; // 用户文本
  context: string; // 对话上下文
  provider?: "openai" | "anthropic";
}

export async function checkGrammar(
  params: CheckGrammarParams
): Promise<GrammarCheckResult> {
  const { text, context, provider } = params;

  const prompt = `You are an English grammar expert. Analyze the user's English text for grammar errors.

Context of the conversation:
${context}

User's text to check:
"${text}"

Please identify all grammar errors and provide:
1. For each error:
   - The original incorrect text
   - The corrected version
   - Explanation in Chinese
   - An example sentence showing the correct usage
   - Severity level: low (minor), medium (noticeable), high (significant)
   - Error type: tense, spelling, word_order, article, preposition, subject_verb_agreement, plural, etc.
2. Overall feedback in Chinese
3. The complete corrected text

If there are no errors, return an empty corrections array with positive feedback.

Respond in JSON format:
{
  "hasErrors": true,
  "corrections": [
    {
      "original": "I goed",
      "corrected": "I went",
      "explanation": "go的过去式是不规则变化，应为went",
      "example": "I went to the store yesterday.",
      "severity": "medium",
      "type": "tense"
    }
  ],
  "overallFeedback": "需要注意动词的过去式变化...",
  "correctedText": "I went to the store."
}`;

  const response = await chatCompletion({
    messages: [
      { role: "system", content: "You are an English grammar expert. Always respond in valid JSON format." },
      { role: "user", content: prompt },
    ],
    provider,
    maxTokens: 4000,
    temperature: 0.3,
  });

  try {
    // 清理响应内容，移除 markdown 代码块标记
    let jsonStr = response.content.trim();
    if (jsonStr.startsWith("```json")) {
      jsonStr = jsonStr.slice(7);
    } else if (jsonStr.startsWith("```")) {
      jsonStr = jsonStr.slice(3);
    }
    if (jsonStr.endsWith("```")) {
      jsonStr = jsonStr.slice(0, -3);
    }
    jsonStr = jsonStr.trim();

    const result = JSON.parse(jsonStr);
    return {
      hasErrors: result.hasErrors !== false && (result.corrections || []).length > 0,
      corrections: (result.corrections || []).map((c: any) => ({
        original: c.original || "",
        corrected: c.corrected || "",
        explanation: c.explanation || "",
        example: c.example || "",
        severity: ["low", "medium", "high"].includes(c.severity) ? c.severity : "medium",
        type: c.type || "other",
      })),
      overallFeedback: result.overallFeedback || "暂无反馈",
      correctedText: result.correctedText || text,
    };
  } catch (error) {
    console.error("解析语法检查结果失败:", error);
    return {
      hasErrors: false,
      corrections: [],
      overallFeedback: "语法检查解析失败，请重试",
      correctedText: text,
    };
  }
}
