import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendVerificationCode, generateCode } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { success: false, error: "请输入邮箱地址" },
        { status: 400 }
      );
    }

    // 检查发送频率限制（1分钟内只能发送一次）
    const recentCode = await prisma.verificationCode.findFirst({
      where: {
        email,
        createdAt: {
          gte: new Date(Date.now() - 60 * 1000),
        },
      },
    });

    if (recentCode) {
      return NextResponse.json(
        { success: false, error: "请等待 1 分钟后再试" },
        { status: 429 }
      );
    }

    // 生成验证码
    const code = generateCode();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5分钟有效

    // 保存验证码
    await prisma.verificationCode.create({
      data: {
        email,
        code,
        expiresAt,
      },
    });

    // 发送邮件
    await sendVerificationCode(email, code);

    return NextResponse.json({
      success: true,
      message: "验证码已发送",
    });
  } catch (error) {
    console.error("发送验证码失败:", error);
    return NextResponse.json(
      { success: false, error: "发送验证码失败" },
      { status: 500 }
    );
  }
}
