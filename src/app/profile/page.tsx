export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white/90">个人主页</h1>
        <p className="mt-1 text-sm text-white/40">
          查看积分和学习数据
        </p>
      </div>
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/20 to-violet-500/20 text-2xl">
            👤
          </div>
          <div>
            <p className="font-semibold text-white/90">学习者</p>
            <div className="mt-1 flex items-center gap-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs font-medium text-blue-400">
                ✨ 0 积分
              </span>
              <span className="text-xs text-white/30">0 次练习</span>
            </div>
          </div>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-4 text-center">
          <p className="text-2xl font-bold text-white/80">0</p>
          <p className="mt-1 text-xs text-white/30">总练习次数</p>
        </div>
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-4 text-center">
          <p className="text-2xl font-bold text-white/80">--</p>
          <p className="mt-1 text-xs text-white/30">平均发音分</p>
        </div>
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-4 text-center">
          <p className="text-2xl font-bold text-white/80">0</p>
          <p className="mt-1 text-xs text-white/30">连续学习天数</p>
        </div>
      </div>
    </div>
  );
}
