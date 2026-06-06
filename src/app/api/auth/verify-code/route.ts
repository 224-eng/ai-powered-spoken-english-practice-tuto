import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json(
        { success: false, error: "请输入邮箱和验证码" },
        { status: 400 }
      );
    }

    // 查找有效的验证码
    const verificationCode = await prisma.verificationCode.findFirst({
      where: {
        email,
        code,
        expiresAt: {
          gte: new Date(),
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!verificationCode) {
      return NextResponse.json(
        { success: false, error: "验证码无效或已过期" },
        { status: 400 }
      );
    }

    // 删除已使用的验证码
    await prisma.verificationCode.delete({
      where: {
        id: verificationCode.id,
      },
    });

    // 查找或创建用户
    let user = await prisma.user.findFirst({
      where: { email },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          displayName: email.split("@")[0],
        },
      });
    }

    // 返回用户信息（用于 session）
    return NextResponse.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.displayName,
      },
    });
  } catch (error) {
    console.error("验证失败:", error);
    return NextResponse.json(
      { success: false, error: "验证失败" },
      { status: 500 }
    );
  }
}
