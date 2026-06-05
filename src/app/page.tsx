const scenes = [
  { id: "interview", name: "求职面试", desc: "模拟真实英文面试场景", icon: "💼", gradient: "from-blue-500/20 to-cyan-500/20", border: "hover:border-blue-500/40", glow: "group-hover:shadow-blue-500/10" },
  { id: "restaurant", name: "餐厅点餐", desc: "练习餐厅用餐对话", icon: "🍽️", gradient: "from-orange-500/20 to-amber-500/20", border: "hover:border-orange-500/40", glow: "group-hover:shadow-orange-500/10" },
  { id: "meeting", name: "商务会议", desc: "商务会议英语沟通", icon: "📊", gradient: "from-violet-500/20 to-purple-500/20", border: "hover:border-violet-500/40", glow: "group-hover:shadow-violet-500/10" },
  { id: "hotel", name: "酒店入住", desc: "酒店入住退房场景", icon: "🏨", gradient: "from-emerald-500/20 to-teal-500/20", border: "hover:border-emerald-500/40", glow: "group-hover:shadow-emerald-500/10" },
  { id: "shopping", name: "商场购物", desc: "购物咨询与砍价", icon: "🛍️", gradient: "from-pink-500/20 to-rose-500/20", border: "hover:border-pink-500/40", glow: "group-hover:shadow-pink-500/10" },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
            AI 口语陪练
          </span>
        </h1>
        <p className="text-sm text-white/50">
          选择一个场景，开始沉浸式英语对话练习
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {scenes.map((scene, i) => (
          <div
            key={scene.id}
            className={`group relative cursor-pointer overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.03] p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${scene.border} ${scene.glow}`}
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${scene.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />
            <div className="relative space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.06] text-xl transition-transform duration-300 group-hover:scale-110">
                {scene.icon}
              </div>
              <div>
                <h3 className="font-semibold text-white/90 transition-colors group-hover:text-white">
                  {scene.name}
                </h3>
                <p className="mt-1 text-xs text-white/40 transition-colors group-hover:text-white/60">
                  {scene.desc}
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs text-white/30 transition-colors group-hover:text-white/50">
                <span>开始练习</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-0.5">
                  <path d="m9 18 6-6-6-6"/>
                </svg>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="relative overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.02] p-6">
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br from-blue-500/10 to-violet-500/10 blur-2xl animate-glow-pulse" />
        <div className="relative flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/20 to-violet-500/20">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-400">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" x2="12" y1="19" y2="22"/>
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-white/80">实时语音对话</p>
            <p className="text-xs text-white/40">支持语音识别 + AI 回复 + 发音评测，全链路闭环</p>
          </div>
        </div>
      </div>
    </div>
  );
}
