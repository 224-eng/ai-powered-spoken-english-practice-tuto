import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const scenes = [
  { id: "interview", name: "求职面试", desc: "模拟英文面试场景" },
  { id: "restaurant", name: "餐厅点餐", desc: "练习餐厅用餐对话" },
  { id: "meeting", name: "商务会议", desc: "商务会议英语沟通" },
  { id: "hotel", name: "酒店入住", desc: "酒店入住退房场景" },
  { id: "shopping", name: "商场购物", desc: "购物咨询与砍价" },
];

export default function HomePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">选择练习场景</h1>
        <p className="mt-1 text-sm text-neutral-500">
          选择一个场景开始口语练习
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {scenes.map((scene) => (
          <Card
            key={scene.id}
            className="cursor-pointer transition-shadow hover:shadow-md"
          >
            <CardHeader>
              <CardTitle className="text-base">{scene.name}</CardTitle>
              <CardDescription>{scene.desc}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
