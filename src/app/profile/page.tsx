export default function ProfilePage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">个人主页</h1>
        <p className="mt-2 text-[13px] text-muted-foreground">
          学习数据与积分
        </p>
      </div>

      <div className="rounded-xl border border-border/60 bg-card p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-xl">
            👤
          </div>
          <div>
            <p className="text-[15px] font-medium text-foreground">学习者</p>
            <p className="mt-0.5 text-[13px] text-muted-foreground">0 积分</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border/60 bg-card p-5">
          <p className="text-2xl font-semibold text-foreground">0</p>
          <p className="mt-1 text-[12px] text-muted-foreground">练习次数</p>
        </div>
        <div className="rounded-xl border border-border/60 bg-card p-5">
          <p className="text-2xl font-semibold text-foreground">--</p>
          <p className="mt-1 text-[12px] text-muted-foreground">平均发音分</p>
        </div>
        <div className="rounded-xl border border-border/60 bg-card p-5">
          <p className="text-2xl font-semibold text-foreground">0</p>
          <p className="mt-1 text-[12px] text-muted-foreground">连续学习天数</p>
        </div>
      </div>
    </div>
  );
}
