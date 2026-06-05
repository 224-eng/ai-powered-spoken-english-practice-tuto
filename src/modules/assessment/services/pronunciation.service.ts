import { chatCompletion } from "@/lib/llm-adapter";

export interface PronunciationScore {
  overallScore: number; // 0-100
  fluency: number; // 0-100
  accuracy: number; // 0-100
  completeness: number; // 0-100
  wordScores: WordScore[];
  feedback: string;
  suggestions: string[];
}

export interface WordScore {
  word: string;
  score: number; // 0-100
  isCorrect: boolean;
  issue?: string;
}

export interface AssessPronunciationParams {
  userText: string; // 用户实际说的内容（ASR 识别结果）
  expectedText: string; // 期望的内容（上下文预期）
  context: string; // 对话上下文
  provider?: "openai" | "anthropic";
}

export async function assessPronunciation(
  params: AssessPronunciationParams
): Promise<PronunciationScore> {
  const { userText, expectedText, context, provider } = params;

  const prompt = `You are an English pronunciation assessment expert. Analyze the user's spoken English based on the ASR transcription.

Context of the conversation:
${context}

What the user was expected to say (or close to):
${expectedText}

What the user actually said (ASR transcription):
${userText}

Please assess the pronunciation quality and provide:
1. Overall score (0-100)
2. Fluency score (0-100) - how smooth and natural the speech is
3. Accuracy score (0-100) - how correct the pronunciation is
4. Completeness score (0-100) - how complete the response is
5. Word-by-word analysis for any mispronounced or incorrect words
6. Constructive feedback in Chinese
7. Specific suggestions for improvement in Chinese

Respond in JSON format:
{
  "overallScore": 85,
  "fluency": 80,
  "accuracy": 90,
  "completeness": 85,
  "wordScores": [
    {"word": "example", "score": 95, "isCorrect": true},
    {"word": "pronunciation", "score": 60, "isCorrect": false, "issue": "发音不清晰"}
  ],
  "feedback": "整体发音不错，但需要注意...",
  "suggestions": ["多练习连读", "注意元音发音"]
}`;

  const response = await chatCompletion({
    messages: [
      { role: "system", content: "You are an English pronunciation assessment expert. Always respond in valid JSON format." },
      { role: "user", content: prompt },
    ],
    provider,
    maxTokens: 4000, // 推理模型需要更多 tokens
    temperature: 0.3,
  });

  console.log("LLM 原始响应:", response.content);
  console.log("响应长度:", response.content.length);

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
      overallScore: Math.min(100, Math.max(0, result.overallScore || 0)),
      fluency: Math.min(100, Math.max(0, result.fluency || 0)),
      accuracy: Math.min(100, Math.max(0, result.accuracy || 0)),
      completeness: Math.min(100, Math.max(0, result.completeness || 0)),
      wordScores: (result.wordScores || []).map((w: any) => ({
        word: w.word || "",
        score: Math.min(100, Math.max(0, w.score || 0)),
        isCorrect: w.isCorrect !== false,
        issue: w.issue,
      })),
      feedback: result.feedback || "暂无反馈",
      suggestions: result.suggestions || [],
    };
  } catch (error) {
    console.error("解析评分结果失败:", error, "原始响应:", response.content);
    // 返回默认评分
    return {
      overallScore: 50,
      fluency: 50,
      accuracy: 50,
      completeness: 50,
      wordScores: [],
      feedback: "评分解析失败，请重试",
      suggestions: [],
    };
  }
}
