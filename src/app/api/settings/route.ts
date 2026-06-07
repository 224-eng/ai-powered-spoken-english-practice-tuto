import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const SETTING_KEYS = [
  "llm_provider", "llm_api_key", "llm_base_url", "llm_model",
  "asr_provider", "asr_api_key", "asr_base_url", "asr_model",
  "tts_provider", "tts_api_key", "tts_base_url", "tts_model", "tts_voice",
];

// 脱敏 API Key
function maskKey(key: string | null): string {
  if (!key || key.length < 8) return "";
  return key.slice(0, 3) + "***" + key.slice(-4);
}

export async function GET() {
  try {
    const settings = await prisma.setting.findMany({
      where: { key: { in: SETTING_KEYS } },
    });

    const settingsMap: Record<string, string> = {};
    for (const s of settings) {
      settingsMap[s.key] = s.value;
    }

    // 返回脱敏后的配置
    const data: Record<string, string> = {};
    for (const key of SETTING_KEYS) {
      const value = settingsMap[key] || "";
      if (key.includes("api_key")) {
        data[key] = maskKey(value);
      } else {
        data[key] = value;
      }
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("读取配置失败:", error);
    return NextResponse.json(
      { success: false, error: "读取配置失败" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    // 过滤合法的 key
    const entries = Object.entries(body).filter(([key, value]) =>
      SETTING_KEYS.includes(key) && typeof value === "string"
    );

    // 逐个 upsert
    for (const [key, value] of entries) {
      // 如果值为空且是 api_key，跳过（保留原有值）
      if (key.includes("api_key") && !value) continue;

      await prisma.setting.upsert({
        where: { key },
        update: { value: value as string },
        create: { key, value: value as string },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("保存配置失败:", error);
    return NextResponse.json(
      { success: false, error: "保存配置失败" },
      { status: 500 }
    );
  }
}
