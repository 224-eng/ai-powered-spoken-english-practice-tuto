export default function HistoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">练习历史</h1>
        <p className="mt-1 text-sm text-neutral-500">
          查看过往练习记录和成绩
        </p>
      </div>
      <div className="rounded-lg border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-400">
        暂无练习记录
      </div>
    </div>
  );
}
