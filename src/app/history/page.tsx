export default function HistoryPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">练习历史</h1>
        <p className="mt-2 text-[13px] text-muted-foreground">
          查看过往练习记录和成绩
        </p>
      </div>
      <div className="rounded-xl border border-border/60 bg-card p-12 text-center">
        <p className="text-[13px] text-muted-foreground">
          暂无练习记录
        </p>
        <p className="mt-1 text-[12px] text-muted-foreground/60">
          完成第一次口语练习后，记录将显示在这里
        </p>
      </div>
    </div>
  );
}
