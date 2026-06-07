"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/", label: "练习" },
  { href: "/history", label: "历史" },
  { href: "/learning-plan", label: "计划" },
  { href: "/leaderboard", label: "排行" },
  { href: "/achievement", label: "成就" },
  { href: "/profile", label: "我的" },
  { href: "/settings", label: "设置" },
];

export function Header() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  const displayName = session?.user?.name || "我的";

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-foreground">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" x2="12" y1="19" y2="22"/>
            </svg>
          </div>
          <span className="text-[15px] font-medium tracking-tight text-foreground">
            SpeakEasy
          </span>
        </Link>
        <nav className="flex items-center gap-6">
          {navItems.map((item) => {
            const label = item.href === "/profile" ? displayName : item.label;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-[13px] transition-colors duration-150",
                  pathname === item.href
                    ? "text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {label}
              </Link>
            );
          })}
          {status === "authenticated" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-[13px] text-muted-foreground hover:text-foreground"
            >
              退出
            </Button>
          )}
          {status === "unauthenticated" && (
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-[13px]">
                登录
              </Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
