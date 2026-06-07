"use client";

import { useState } from "react";
import { scenes, Scene } from "@/modules/conversation/scenes";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SceneSelectorProps {
  selectedSceneId: string | null;
  onSceneSelect: (scene: Scene) => void;
  className?: string;
}

export function SceneSelector({
  selectedSceneId,
  onSceneSelect,
  className,
}: SceneSelectorProps) {
  const [showCustom, setShowCustom] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customDesc, setCustomDesc] = useState("");
  const [customIcon, setCustomIcon] = useState("💬");
  const [submittedScene, setSubmittedScene] = useState<Scene | null>(null);

  const handleCustomSubmit = () => {
    if (!customName.trim()) return;
    const scene: Scene = {
      id: "custom",
      name: customName.trim(),
      nameEn: customName.trim(),
      description: customDesc.trim() || "自定义场景",
      icon: customIcon || "💬",
      systemPrompt: "",
      openingLine: "",
    };
    setSubmittedScene(scene);
    onSceneSelect(scene);
    setShowCustom(false);
  };

  // 自定义卡片点击：已提交过则选中，否则展开表单
  const handleCustomCardClick = () => {
    if (submittedScene) {
      onSceneSelect(submittedScene);
    } else {
      setShowCustom(true);
    }
  };

  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {scenes.map((scene) => (
        <Card
          key={scene.id}
          className={cn(
            "cursor-pointer p-6 transition-all hover:shadow-md",
            selectedSceneId === scene.id
              ? "border-2 border-foreground"
              : "border border-border"
          )}
          onClick={() => onSceneSelect(scene)}
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted text-2xl">
              {scene.icon}
            </div>
            <div className="flex-1">
              <h3 className="font-medium text-foreground">{scene.name}</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {scene.nameEn}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {scene.description}
              </p>
            </div>
          </div>
        </Card>
      ))}

      {/* 自定义场景卡片 */}
      {!showCustom ? (
        <Card
          className={cn(
            "cursor-pointer p-6 transition-all hover:shadow-md border-dashed",
            selectedSceneId === "custom"
              ? "border-2 border-foreground"
              : "border border-border"
          )}
          onClick={handleCustomCardClick}
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted text-2xl">
              {submittedScene ? submittedScene.icon : "✨"}
            </div>
            <div className="flex-1">
              <h3 className="font-medium text-foreground">
                {submittedScene ? submittedScene.name : "自定义场景"}
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Custom Scene
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {submittedScene ? submittedScene.description : "创建你自己的对话场景"}
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="border border-border p-6">
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">场景名称</label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="如：机场问路"
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-medium">场景描述</label>
              <textarea
                value={customDesc}
                onChange={(e) => setCustomDesc(e.target.value)}
                placeholder="如：模拟在机场问路、值机、安检等场景"
                rows={2}
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm resize-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium">图标</label>
              <input
                type="text"
                value={customIcon}
                onChange={(e) => setCustomIcon(e.target.value)}
                placeholder="💬"
                className="mt-1 w-16 rounded-md border border-border bg-background px-3 py-2 text-sm text-center"
              />
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={handleCustomSubmit}
                disabled={!customName.trim()}
              >
                确认
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCustom(false)}
              >
                取消
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
