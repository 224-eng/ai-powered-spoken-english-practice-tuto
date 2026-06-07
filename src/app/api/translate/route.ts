import { NextRequest, NextResponse } from "next/server";
import { chatCompletion } from "@/lib/llm-adapter";

export async function POST(request: NextRequest) {
  try {
    const { text, provider } = await request.json();

    if (!text) {
      return NextResponse.json(
        { success: false, error: "缺少文本" },
        { status: 400 }
      );
    }

    const result = await chatCompletion({
      messages: [
        {
          role: "system",
          content:
            "You are a translator. Translate the following English text to Chinese. Return ONLY the Chinese translation, no explanations or notes.",
        },
        { role: "user", content: text },
      ],
      provider,
      maxTokens: 500,
      temperature: 0.3,
    });

    return NextResponse.json({
      success: true,
      data: { translation: result.content },
    });
  } catch (error) {
    console.error("翻译失败:", error);
    return NextResponse.json(
      { success: false, error: "翻译失败" },
      { status: 500 }
    );
  }
}
