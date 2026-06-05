import Link from "next/link";

const scenes = [
  { id: "interview", name: "求职面试", desc: "模拟真实英文面试，练习自我介绍与回答技巧", icon: "💼" },
  { id: "restaurant", name: "餐厅点餐", desc: "从进店到结账，掌握地道的用餐英语", icon: "🍽️" },
  { id: "meeting", name: "商务会议", desc: "提升职场英语，自信参与国际会议讨论", icon: "📊" },
  { id: "hotel", name: "酒店入住", desc: "预订、入住、退房全流程英语对话", icon: "🏨" },
  { id: "shopping", name: "商场购物", desc: "询价、试穿、结账，实用购物英语", icon: "🛍️" },
];

export default function HomePage() {
  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="pt-8 text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          练口语，从对话开始
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-muted-foreground">
          选择一个真实场景，与 AI 进行沉浸式英语对话。
          实时评测发音，智能纠错，生成课后报告。
        </p>
      </section>

      {/* Scene Grid */}
      <section className="space-y-6">
        <h2 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          选择场景
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {scenes.map((scene) => (
            <Link
              key={scene.id}
              href={`/practice/${scene.id}`}
              className="group rounded-xl border border-border/60 bg-card p-5 transition-all duration-200 hover:border-border hover:shadow-sm"
            >
              <div className="text-2xl">{scene.icon}</div>
              <h3 className="mt-3 text-[15px] font-medium text-card-foreground">
                {scene.name}
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                {scene.desc}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Feature hint */}
      <section className="border-t border-border/60 pt-10">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <p className="text-[13px] font-medium text-foreground">语音识别</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              基于 Whisper 的高精度语音转文字
            </p>
          </div>
          <div>
            <p className="text-[13px] font-medium text-foreground">发音评测</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              逐词打分，精准定位发音问题
            </p>
          </div>
          <div>
            <p className="text-[13px] font-medium text-foreground">课后报告</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              练习总结与针对性改进建议
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
