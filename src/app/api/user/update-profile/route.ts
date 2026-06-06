import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { displayName, avatarUrl } = body;

    // 验证参数
    if (displayName !== undefined) {
      if (typeof displayName !== "string" || displayName.trim().length === 0) {
        return NextResponse.json(
          { success: false, error: "昵称不能为空" },
          { status: 400 }
        );
      }
      if (displayName.trim().length > 20) {
        return NextResponse.json(
          { success: false, error: "昵称不能超过 20 个字符" },
          { status: 400 }
        );
      }
    }

    if (avatarUrl !== undefined && avatarUrl !== null) {
      if (typeof avatarUrl !== "string") {
        return NextResponse.json(
          { success: false, error: "头像链接格式不正确" },
          { status: 400 }
        );
      }
      // 简单验证 URL 格式
      if (avatarUrl && !avatarUrl.startsWith("http") && !avatarUrl.startsWith("data:")) {
        return NextResponse.json(
          { success: false, error: "头像链接格式不正确" },
          { status: 400 }
        );
      }
    }

    // 更新用户信息
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(displayName !== undefined && { displayName: displayName.trim() }),
        ...(avatarUrl !== undefined && { avatarUrl: avatarUrl || null }),
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: updatedUser.id,
        email: updatedUser.email,
        displayName: updatedUser.displayName,
        avatarUrl: updatedUser.avatarUrl,
        totalPoints: updatedUser.totalPoints,
      },
    });
  } catch (error) {
    console.error("更新用户信息失败:", error);
    return NextResponse.json(
      { success: false, error: "更新用户信息失败" },
      { status: 500 }
    );
  }
}
