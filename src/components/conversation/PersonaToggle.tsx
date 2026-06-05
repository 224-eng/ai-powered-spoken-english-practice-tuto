"use client";

import { personas, Persona } from "@/modules/conversation/personas";
import { cn } from "@/lib/utils";

interface PersonaToggleProps {
  selectedPersonaId: string | null;
  onPersonaSelect: (persona: Persona) => void;
  className?: string;
}

export function PersonaToggle({
  selectedPersonaId,
  onPersonaSelect,
  className,
}: PersonaToggleProps) {
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {personas.map((persona) => (
        <button
          key={persona.id}
          onClick={() => onPersonaSelect(persona)}
          className={cn(
            "flex items-center gap-2 rounded-lg border px-4 py-3 transition-all",
            selectedPersonaId === persona.id
              ? "border-foreground bg-foreground text-background"
              : "border-border hover:border-foreground/50"
          )}
        >
          <span className="text-xl">{persona.icon}</span>
          <div className="text-left">
            <p className="text-sm font-medium">{persona.name}</p>
            <p className="text-xs opacity-80">{persona.nameEn}</p>
          </div>
        </button>
      ))}
    </div>
  );
}
