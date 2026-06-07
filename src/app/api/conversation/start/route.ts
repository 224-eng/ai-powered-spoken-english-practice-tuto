import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { chatCompletion } from "@/lib/llm-adapter";
import { getSceneById } from "@/modules/conversation/scenes";
import { getPersonaById, getDifficultyById } from "@/modules/conversation/personas";
import { getCurrentUser } from "@/lib/session";
import { cleanAIText } from "@/lib/text-clean";

interface StartConversationRequest {
  sceneId: string;
  personaId?: string;
  difficultyId?: string;
  provider?: "openai" | "anthropic";
  customScene?: {
    name: string;
    description: string;
    icon: string;
  };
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
    const { sceneId, personaId = "friendly", difficultyId = "intermediate", provider, customScene } = body;

    let scene;

    if (sceneId === "custom" && customScene) {
      // 自定义场景：用 LLM 生成 system prompt 和开场白
      const generated = await chatCompletion({
        messages: [
          {
            role: "system",
            content: `You output ONLY valid JSON. No explanation, no markdown, no code blocks.

Generate a JSON object with exactly two fields:
{
  "systemPrompt": "A system prompt in English for an AI role-play conversation. Tell the AI who it is, what to do, to use natural English, and to give brief feedback on the user's English after each response.",
  "openingLine": "An opening line the AI says to start the conversation."
}`,
          },
          {
            role: "user",
            content: `Scene: ${customScene.name}. ${customScene.description}`,
          },
        ],
        provider,
        maxTokens: 1000,
        temperature: 0.7,
      });

      try {
        // 提取 JSON（处理各种可能的格式）
        let jsonStr = generated.content.trim();

        // 去掉 markdown 代码块
        const codeBlockMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (codeBlockMatch) {
          jsonStr = codeBlockMatch[1].trim();
        }

        // 尝试找到 JSON 对象
        const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          jsonStr = jsonMatch[0];
        }

        const parsed = JSON.parse(jsonStr);

        if (!parsed.systemPrompt || !parsed.openingLine) {
          throw new Error("缺少 systemPrompt 或 openingLine 字段");
        }

        scene = {
          id: `custom-${Date.now()}`,
          name: customScene.name,
          nameEn: customScene.name,
          description: customScene.description,
          icon: customScene.icon || "💬",
          systemPrompt: parsed.systemPrompt,
          openingLine: parsed.openingLine,
        };
      } catch (e) {
        console.error("解析自定义场景配置失败:", e, "原始内容:", generated.content);
        return NextResponse.json(
          { success: false, error: "生成场景配置失败，请重试" },
          { status: 500 }
        );
      }
    } else {
      // 预设场景
      scene = getSceneById(sceneId);
      if (!scene) {
        return NextResponse.json(
          { success: false, error: "场景不存在" },
          { status: 400 }
        );
      }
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
        // 自定义场景：在 sceneId 中保存场景名称以便历史记录显示
        sceneId: sceneId === "custom" ? `custom:${scene.name}` : sceneId,
        persona: personaId,
        difficulty: difficultyId,
        status: "active",
        totalTurns: 0,
        systemPrompt,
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

    // 清理开场白中的表情和符号
    const openingLine = cleanAIText(aiResponse.content);

    // 保存开场白到 Turn 表
    await prisma.turn.create({
      data: {
        sessionId: session.id,
        turnIndex: 0,
        role: "assistant",
        text: openingLine,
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
        openingLine,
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
