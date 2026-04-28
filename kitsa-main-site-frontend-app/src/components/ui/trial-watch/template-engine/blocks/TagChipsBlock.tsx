"use client";

import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import { getIcon } from "@/utils/icon-map";
import type {
  PostBlockDefinition,
  TagChipsConfig,
  PresetOption,
} from "@/types/post-template";

function normalizePreset(o: string | PresetOption): PresetOption {
  return typeof o === "string" ? { label: o } : o;
}

// ── Form ─────────────────────────────────────────────────────────────────────

interface TagChipsFormProps {
  definition: PostBlockDefinition & { config: TagChipsConfig };
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  externalOptions?: { label: string; value: string }[];
}

export function TagChipsForm({
  definition,
  value,
  onChange,
  disabled,
  externalOptions,
}: TagChipsFormProps) {
  const cfg = definition.config;
  const options =
    externalOptions ??
    (cfg.presetOptions ?? []).map(normalizePreset).map((o) => ({ label: o.label, value: o.label }));

  return (
    <div>
      <label className="block text-xs font-semibold text-muted-foreground mb-1">
        {definition.label}
        {definition.required && <span className="text-red-400"> *</span>}
      </label>
      <CreatableAutocomplete
        isMulti
        options={options}
        value={value.map((v) => ({ label: v, value: v }))}
        onChange={(newValues: any) =>
          onChange((newValues || []).map((v: any) => v.value))
        }
        placeholder={cfg.placeholder ?? "Add tags..."}
        isDisabled={disabled}
        className="w-full"
      />
    </div>
  );
}

// ── Display ──────────────────────────────────────────────────────────────────

const COLOR_MAP: Record<string, string> = {
  gray: "bg-muted text-muted-foreground border-border",
  blue: "bg-primary/5 text-primary border-primary/20",
  green: "bg-green-50 text-green-600 border-green-200",
  orange: "bg-orange-50 text-orange-600 border-orange-200",
  red: "bg-red-50 text-red-600 border-red-200",
  purple: "bg-purple-50 text-purple-600 border-purple-200",
  teal: "bg-teal-50 text-teal-600 border-teal-200",
  pink: "bg-pink-50 text-pink-600 border-pink-200",
};

interface TagChipsDisplayProps {
  definition: PostBlockDefinition & { config: TagChipsConfig };
  value: string[];
}

export function TagChipsDisplay({ definition, value }: TagChipsDisplayProps) {
  if (!value?.length) return null;
  const cfg = definition.config;
  const defaultColors = COLOR_MAP[cfg.colorScheme ?? "gray"];
  const presets = (cfg.presetOptions ?? []).map(normalizePreset);

  return (
    <div className="flex flex-wrap gap-1.5">
      {value.map((tag) => {
        const preset = presets.find((o) => o.label === tag);
        const colors = preset?.color ? COLOR_MAP[preset.color] ?? defaultColors : defaultColors;
        const Icon = preset ? getIcon(preset.icon) : null;
        return (
          <span
            key={tag}
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs rounded-full border ${colors}`}
          >
            {Icon && <Icon className="w-3 h-3" />}
            {tag}
          </span>
        );
      })}
    </div>
  );
}
