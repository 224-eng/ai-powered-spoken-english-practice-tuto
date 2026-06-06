import { NextAuthOptions } from "next-auth";
import GithubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./prisma";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    GithubProvider({
      clientId: process.env.GITHUB_CLIENT_ID || "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET || "",
      httpOptions: {
        timeout: 10000,
      },
    }),
    CredentialsProvider({
      name: "邮箱验证码",
      credentials: {
        email: { label: "邮箱", type: "email" },
        code: { label: "验证码", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.code) {
          console.log("Missing credentials");
          return null;
        }

        console.log("Verifying code:", credentials.email, credentials.code);

        // 验证验证码（不检查过期时间，避免时区问题）
        const verificationCode = await prisma.verificationCode.findFirst({
          where: {
            email: credentials.email,
            code: credentials.code,
          },
          orderBy: {
            createdAt: "desc",
          },
        });

        console.log("Found verification code:", verificationCode);

        if (!verificationCode) {
          console.log("No verification code found");
          return null;
        }

        // 检查是否过期（在代码中检查而不是数据库中）
        const now = new Date();
        const expiresAt = new Date(verificationCode.expiresAt);
        console.log("Time check:", now.toISOString(), expiresAt.toISOString());
        if (now > expiresAt) {
          console.log("Code expired");
          return null;
        }

        // 删除已使用的验证码
        await prisma.verificationCode.delete({
          where: {
            id: verificationCode.id,
          },
        });

        // 查找或创建用户
        let user = await prisma.user.findFirst({
          where: { email: credentials.email },
        });

        if (!user) {
          user = await prisma.user.create({
            data: {
              email: credentials.email,
              displayName: credentials.email.split("@")[0],
            },
          });
        }

        return {
          id: user.id,
          email: user.email,
          name: user.displayName,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;

      // 查找或创建用户
      const existingUser = await prisma.user.findFirst({
        where: { email: user.email },
      });

      if (!existingUser) {
        await prisma.user.create({
          data: {
            email: user.email,
            displayName: user.name || user.email.split("@")[0],
            avatarUrl: user.image,
          },
        });
      }

      return true;
    },
    async session({ session }) {
      if (session.user?.email) {
        const dbUser = await prisma.user.findFirst({
          where: { email: session.user.email },
        });

        if (dbUser) {
          session.user.id = dbUser.id;
          session.user.name = dbUser.displayName;
          session.user.image = dbUser.avatarUrl;
        }
      }

      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};
