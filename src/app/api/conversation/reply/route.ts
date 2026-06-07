import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { chatCompletion } from "@/lib/llm-adapter";
import { getSceneById } from "@/modules/conversation/scenes";
import { getPersonaById, getDifficultyById } from "@/modules/conversation/personas";
import { cleanAIText } from "@/lib/text-clean";

const MAX_TURNS = 10;

interface ReplyRequest {
  sessionId: string;
  userMessage: string;
  provider?: "openai" | "anthropic";
}

export async function POST(request: NextRequest) {
  try {
    const body: ReplyRequest = await request.json();
    const { sessionId, userMessage, provider } = body;

    if (!sessionId || !userMessage) {
      return NextResponse.json(
        { success: false, error: "缺少 sessionId 或 userMessage" },
        { status: 400 }
      );
    }

    // 获取会话信息
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { turns: { orderBy: { turnIndex: "asc" } } },
    });

    if (!session) {
      return NextResponse.json(
        { success: false, error: "会话不存在" },
        { status: 404 }
      );
    }

    if (session.status !== "active") {
      return NextResponse.json(
        { success: false, error: "会话已结束" },
        { status: 400 }
      );
    }

    // 检查轮次限制
    const currentTurnIndex = session.turns.length;
    if (currentTurnIndex >= MAX_TURNS * 2) {
      // 每轮包含用户和AI各一条消息
      return NextResponse.json(
        { success: false, error: "已达到最大对话轮次", isMaxTurns: true },
        { status: 400 }
      );
    }

    // 获取场景、人设、难度配置
    const scene = getSceneById(session.sceneId);
    const persona = getPersonaById(session.persona);
    const difficulty = getDifficultyById(session.difficulty);

    // 构建系统提示词：优先使用保存的 systemPrompt（自定义场景），否则从配置构建
    let systemPrompt: string;
    if (session.systemPrompt) {
      systemPrompt = [
        session.systemPrompt,
        `\nCurrent turn: ${Math.floor(currentTurnIndex / 2) + 1} of ${MAX_TURNS}`,
        "If the user goes off-topic, gently guide them back to the conversation scenario.",
        "Implicit Correction: If the user makes grammar or vocabulary mistakes, do NOT explicitly point them out. Instead, naturally incorporate the correct form into your response. For example: if the user says 'I goed to school', respond with 'Oh, you went to school? That's great!' This way, the user learns correct expressions through natural conversation.",
        "IMPORTANT: This is a spoken conversation. Do NOT use emojis, markdown symbols (*, **, #, -, etc.), bullet points, or any special formatting. Write in plain conversational English as if you are speaking naturally.",
      ].join("\n\n");
    } else if (scene && persona && difficulty) {
      systemPrompt = [
        scene.systemPrompt,
        persona.systemPromptSuffix,
        difficulty.systemPromptSuffix,
        `\nCurrent turn: ${Math.floor(currentTurnIndex / 2) + 1} of ${MAX_TURNS}`,
        "If the user goes off-topic, gently guide them back to the conversation scenario.",
        "Implicit Correction: If the user makes grammar or vocabulary mistakes, do NOT explicitly point them out. Instead, naturally incorporate the correct form into your response. For example: if the user says 'I goed to school', respond with 'Oh, you went to school? That's great!' This way, the user learns correct expressions through natural conversation.",
        "IMPORTANT: This is a spoken conversation. Do NOT use emojis, markdown symbols (*, **, #, -, etc.), bullet points, or any special formatting. Write in plain conversational English as if you are speaking naturally.",
      ].join("\n\n");
    } else {
      return NextResponse.json(
        { success: false, error: "会话配置异常" },
        { status: 500 }
      );
    }

    // 构建对话历史
    const messages = [
      { role: "system" as const, content: systemPrompt },
      ...session.turns.map((turn) => ({
        role: turn.role as "user" | "assistant",
        content: turn.text,
      })),
      { role: "user" as const, content: userMessage },
    ];

    // 保存用户消息
    await prisma.turn.create({
      data: {
        sessionId,
        turnIndex: currentTurnIndex,
        role: "user",
        text: userMessage,
      },
    });

    // 生成 AI 回复
    const aiResponse = await chatCompletion({
      messages,
      provider,
      maxTokens: 300,
    });

    // 清理回复中的表情和符号
    const cleanedContent = cleanAIText(aiResponse.content);

    // 保存 AI 回复
    await prisma.turn.create({
      data: {
        sessionId,
        turnIndex: currentTurnIndex + 1,
        role: "assistant",
        text: cleanedContent,
      },
    });

    // 更新会话轮次
    const newTotalTurns = Math.floor((currentTurnIndex + 2) / 2);
    await prisma.session.update({
      where: { id: sessionId },
      data: { totalTurns: newTotalTurns },
    });

    // 检查是否达到最大轮次
    const isMaxTurns = newTotalTurns >= MAX_TURNS;

    return NextResponse.json({
      success: true,
      data: {
        reply: aiResponse.content,
        turnIndex: currentTurnIndex + 1,
        totalTurns: newTotalTurns,
        isMaxTurns,
        remainingTurns: MAX_TURNS - newTotalTurns,
      },
    });
  } catch (error) {
    console.error("对话回复失败:", error);
    return NextResponse.json(
      { success: false, error: "对话回复失败" },
      { status: 500 }
    );
  }
}
