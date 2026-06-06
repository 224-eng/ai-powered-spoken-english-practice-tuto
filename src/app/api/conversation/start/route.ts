import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { chatCompletion } from "@/lib/llm-adapter";
import { getSceneById } from "@/modules/conversation/scenes";
import { getPersonaById, getDifficultyById } from "@/modules/conversation/personas";
import { getCurrentUser } from "@/lib/session";

interface StartConversationRequest {
  sceneId: string;
  personaId?: string;
  difficultyId?: string;
  provider?: "openai" | "anthropic";
}

export async function POST(request: NextRequest) {
  try {
    // 获取当前登录用户
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    const body: StartConversationRequest = await request.json();
    const { sceneId, personaId = "friendly", difficultyId = "intermediate", provider } = body;

    // 验证场景是否存在
    const scene = getSceneById(sceneId);
    if (!scene) {
      return NextResponse.json(
        { success: false, error: "场景不存在" },
        { status: 400 }
      );
    }

    // 获取人设和难度配置
    const persona = getPersonaById(personaId);
    const difficulty = getDifficultyById(difficultyId);

    if (!persona || !difficulty) {
      return NextResponse.json(
        { success: false, error: "人设或难度配置不存在" },
        { status: 400 }
      );
    }

    // 构建系统提示词
    const systemPrompt = [
      scene.systemPrompt,
      persona.systemPromptSuffix,
      difficulty.systemPromptSuffix,
    ].join("\n\n");

    // 创建会话记录
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        sceneId,
        persona: personaId,
        difficulty: difficultyId,
        status: "active",
        totalTurns: 0,
      },
    });

    // 生成 AI 开场白
    const aiResponse = await chatCompletion({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: "Please start the conversation with your opening line." },
      ],
      provider,
      maxTokens: 200,
    });

    // 保存开场白到 Turn 表
    await prisma.turn.create({
      data: {
        sessionId: session.id,
        turnIndex: 0,
        role: "assistant",
        text: aiResponse.content,
      },
    });

    // 更新会话轮次
    await prisma.session.update({
      where: { id: session.id },
      data: { totalTurns: 1 },
    });

    return NextResponse.json({
      success: true,
      data: {
        sessionId: session.id,
        openingLine: aiResponse.content,
        scene: {
          id: scene.id,
          name: scene.name,
          icon: scene.icon,
        },
        persona: {
          id: persona.id,
          name: persona.name,
          icon: persona.icon,
        },
        difficulty: {
          id: difficulty.id,
          name: difficulty.name,
        },
      },
    });
  } catch (error) {
    console.error("创建对话失败:", error);
    return NextResponse.json(
      { success: false, error: "创建对话失败" },
      { status: 500 }
    );
  }
}
