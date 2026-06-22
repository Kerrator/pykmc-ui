"use client";

import { presets, type Preset } from "@/lib/presets";
import { Badge } from "@/components/ui/badge";

interface PresetSelectorProps {
  onSelect: (preset: Preset) => void;
  activePreset: string | null;
}

export function PresetSelector({ onSelect, activePreset }: PresetSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {presets.map((preset) => (
        <button
          key={preset.name}
          type="button"
          onClick={() => onSelect(preset)}
          className={`
            flex flex-col items-start gap-1 rounded-lg border p-3 text-left text-sm transition-all
            hover:bg-accent hover:border-accent-foreground/20
            ${activePreset === preset.name ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border"}
          `}
        >
          <div className="font-medium">{preset.name}</div>
          <div className="text-xs text-muted-foreground line-clamp-2">
            {preset.description}
          </div>
          <div className="flex gap-1 flex-wrap mt-1">
            {preset.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0">
                {tag}
              </Badge>
            ))}
          </div>
        </button>
      ))}
    </div>
  );
}
