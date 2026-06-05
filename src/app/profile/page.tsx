import { Badge } from "@/components/ui/badge";

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">个人主页</h1>
        <p className="mt-1 text-sm text-neutral-500">
          查看积分和学习数据
        </p>
      </div>
      <div className="rounded-lg border border-neutral-200 bg-white p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-lg">
            👤
          </div>
          <div>
            <p className="font-medium">学习者</p>
            <div className="mt-1 flex items-center gap-2">
              <Badge variant="secondary">0 积分</Badge>
              <span className="text-xs text-neutral-400">0 次练习</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
