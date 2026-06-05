export default function HistoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white/90">练习历史</h1>
        <p className="mt-1 text-sm text-white/40">
          查看过往练习记录和成绩
        </p>
      </div>
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-8 text-center text-sm text-white/30">
        <div className="mb-3 text-3xl">📋</div>
        暂无练习记录，开始你的第一次练习吧
      </div>
    </div>
  );
}
