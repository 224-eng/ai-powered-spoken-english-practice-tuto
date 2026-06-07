import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { chatCompletionStream } from "@/lib/llm-adapter";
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
      return new Response(
        JSON.stringify({ success: false, error: "缺少 sessionId 或 userMessage" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // 获取会话信息
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { turns: { orderBy: { turnIndex: "asc" } } },
    });

    if (!session) {
      return new Response(
        JSON.stringify({ success: false, error: "会话不存在" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    if (session.status !== "active") {
      return new Response(
        JSON.stringify({ success: false, error: "会话已结束" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // 检查轮次限制
    const currentTurnIndex = session.turns.length;
    if (currentTurnIndex >= MAX_TURNS * 2) {
      return new Response(
        JSON.stringify({ success: false, error: "已达到最大对话轮次", isMaxTurns: true }),
        { status: 400, headers: { "Content-Type": "application/json" } }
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
        "Implicit Correction: If the user makes grammar or vocabulary mistakes, do NOT explicitly point them out. Instead, naturally incorporate the correct form into your response.",
        "IMPORTANT: This is a spoken conversation. Do NOT use emojis, markdown symbols (*, **, #, -, etc.), bullet points, or any special formatting. Write in plain conversational English as if you are speaking naturally.",
      ].join("\n\n");
    } else if (scene && persona && difficulty) {
      systemPrompt = [
        scene.systemPrompt,
        persona.systemPromptSuffix,
        difficulty.systemPromptSuffix,
        `\nCurrent turn: ${Math.floor(currentTurnIndex / 2) + 1} of ${MAX_TURNS}`,
        "If the user goes off-topic, gently guide them back to the conversation scenario.",
        "Implicit Correction: If the user makes grammar or vocabulary mistakes, do NOT explicitly point them out. Instead, naturally incorporate the correct form into your response.",
        "IMPORTANT: This is a spoken conversation. Do NOT use emojis, markdown symbols (*, **, #, -, etc.), bullet points, or any special formatting. Write in plain conversational English as if you are speaking naturally.",
      ].join("\n\n");
    } else {
      return new Response(
        JSON.stringify({ success: false, error: "会话配置异常" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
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

    // 创建 SSE 流
    const encoder = new TextEncoder();
    let fullContent = "";

    const stream = new ReadableStream({
      async start(controller) {
        try {
          // 保存用户消息与 LLM 请求并行执行
          const userSavePromise = prisma.turn.create({
            data: {
              sessionId,
              turnIndex: currentTurnIndex,
              role: "user",
              text: userMessage,
            },
          });

          // 立即发送开始信号
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: "start", turnIndex: currentTurnIndex + 1 })}\n\n`)
          );

          // 流式生成 AI 回复（与用户消息保存并行）
          for await (const chunk of chatCompletionStream({
            messages,
            provider,
            maxTokens: 300,
          })) {
            fullContent += chunk.content;

            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ type: "content", content: chunk.content })}\n\n`)
            );

            if (chunk.done) {
              break;
            }
          }

          // 等待用户消息保存完成（如果还没完成的话）
          await userSavePromise;

          // 清理回复中的表情和符号
          const cleanedContent = cleanAIText(fullContent);

          // 保存 AI 回复和更新会话并行执行
          const newTotalTurns = Math.floor((currentTurnIndex + 2) / 2);
          const isMaxTurns = newTotalTurns >= MAX_TURNS;

          await Promise.all([
            prisma.turn.create({
              data: {
                sessionId,
                turnIndex: currentTurnIndex + 1,
                role: "assistant",
                text: cleanedContent,
              },
            }),
            prisma.session.update({
              where: { id: sessionId },
              data: { totalTurns: newTotalTurns },
            }),
          ]);

          // 发送完成信号（包含清理后的文本，前端可用它替换流式内容）
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({
              type: "done",
              turnIndex: currentTurnIndex + 1,
              totalTurns: newTotalTurns,
              isMaxTurns,
              remainingTurns: MAX_TURNS - newTotalTurns,
              cleanedText: cleanedContent,
            })}\n\n`)
          );

          controller.close();
        } catch (error) {
          console.error("流式生成失败:", error);
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: "error", error: "生成失败" })}\n\n`)
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    console.error("对话回复失败:", error);
    return new Response(
      JSON.stringify({ success: false, error: "对话回复失败" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
