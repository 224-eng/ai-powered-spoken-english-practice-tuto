"use client";

import { scenes, Scene } from "@/modules/conversation/scenes";
import { Card } from "@/components/ui/card";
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
    </div>
  );
}
