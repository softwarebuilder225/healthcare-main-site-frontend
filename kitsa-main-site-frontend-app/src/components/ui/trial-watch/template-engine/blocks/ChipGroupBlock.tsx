"use client";

import { getIcon } from "@/utils/icon-map";
import type {
  PostBlockDefinition,
  ChipGroupConfig,
  PresetOption,
} from "@/types/post-template";

// ── Color helpers ─────────────────────────────────────────────────────────────

const ITEM_COLOR_FORM: Record<string, { selected: string; idle: string }> = {
  gray: { selected: "bg-gray-600 text-white border-foreground/40", idle: "bg-card text-muted-foreground border-border hover:border-gray-500 hover:text-foreground" },
  blue: { selected: "bg-primary text-white border-primary", idle: "bg-card text-muted-foreground border-border hover:border-primary/50 hover:text-primary" },
  green: { selected: "bg-green-600 text-white border-green-600", idle: "bg-card text-muted-foreground border-border hover:border-green-400 hover:text-green-600" },
  orange: { selected: "bg-orange-500 text-white border-orange-500", idle: "bg-card text-muted-foreground border-border hover:border-orange-400 hover:text-orange-600" },
  red: { selected: "bg-red-500 text-white border-red-500", idle: "bg-card text-muted-foreground border-border hover:border-red-400 hover:text-red-600" },
  purple: { selected: "bg-purple-600 text-white border-purple-600", idle: "bg-card text-muted-foreground border-border hover:border-purple-400 hover:text-purple-600" },
  teal: { selected: "bg-teal-600 text-white border-teal-600", idle: "bg-card text-muted-foreground border-border hover:border-teal-400 hover:text-teal-600" },
  pink: { selected: "bg-pink-500 text-white border-pink-500", idle: "bg-card text-muted-foreground border-border hover:border-pink-400 hover:text-pink-600" },
};

const ITEM_COLOR_DISPLAY: Record<string, string> = {
  gray: "bg-muted text-muted-foreground border-border",
  blue: "bg-primary/5 text-primary border-primary/20",
  green: "bg-green-50 text-green-600 border-green-200",
  orange: "bg-orange-50 text-orange-600 border-orange-200",
  red: "bg-red-50 text-red-600 border-red-200",
  purple: "bg-purple-50 text-purple-600 border-purple-200",
  teal: "bg-teal-50 text-teal-600 border-teal-200",
  pink: "bg-pink-50 text-pink-600 border-pink-200",
};

const BG_COLOR_MAP: Record<string, { bg: string; border: string; label: string }> = {
  gray: { bg: "bg-background", border: "border-border", label: "text-foreground" },
  blue: { bg: "bg-primary/5", border: "border-primary/20", label: "text-kitsa-navy" },
  green: { bg: "bg-green-50", border: "border-green-100", label: "text-green-900" },
  orange: { bg: "bg-orange-50", border: "border-orange-100", label: "text-orange-900" },
  red: { bg: "bg-red-50", border: "border-red-100", label: "text-red-900" },
  purple: { bg: "bg-purple-50", border: "border-purple-100", label: "text-purple-900" },
  teal: { bg: "bg-teal-50", border: "border-teal-100", label: "text-teal-900" },
  pink: { bg: "bg-pink-50", border: "border-pink-100", label: "text-pink-900" },
  amber: { bg: "bg-amber-50", border: "border-amber-100", label: "text-amber-900" },
};

const DEFAULT_BG = { bg: "bg-card", border: "border-border", label: "text-foreground" };

function normalizePreset(o: string | PresetOption): PresetOption {
  return typeof o === "string" ? { label: o } : o;
}

// ── Form ─────────────────────────────────────────────────────────────────────

interface ChipGroupFormProps {
  definition: PostBlockDefinition & { config: ChipGroupConfig };
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
}

export function ChipGroupForm({
  definition,
  value,
  onChange,
  disabled,
}: ChipGroupFormProps) {
  const cfg = definition.config;
  const presets = (cfg.presetOptions ?? []).map(normalizePreset);

  const toggle = (label: string) => {
    const has = value.includes(label);
    onChange(has ? value.filter((v) => v !== label) : [...value, label]);
  };

  return (
    <div>
      <label className="block text-xs font-semibold text-muted-foreground mb-1">
        {cfg.groupLabel}
        {definition.required && <span className="text-red-400"> *</span>}
      </label>
      <div className="flex flex-wrap gap-1.5">
        {presets.map((preset) => {
          const Icon = getIcon(preset.icon);
          const colorCls = preset.color ? ITEM_COLOR_FORM[preset.color] : null;
          const isSelected = value.includes(preset.label);
          return (
            <button
              key={preset.label}
              type="button"
              disabled={disabled}
              onClick={() => toggle(preset.label)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-full border font-medium transition-colors ${colorCls
                  ? isSelected ? colorCls.selected : colorCls.idle
                  : isSelected
                    ? "bg-teal-600 text-white border-teal-600"
                    : "bg-card text-muted-foreground border-border hover:border-teal-400 hover:text-teal-600"
                }`}
            >
              {Icon && <Icon className="w-3 h-3" />}
              {preset.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Display ──────────────────────────────────────────────────────────────────

interface ChipGroupDisplayProps {
  definition: PostBlockDefinition & { config: ChipGroupConfig };
  value: string[];
}

export function ChipGroupDisplay({
  definition,
  value,
}: ChipGroupDisplayProps) {
  if (!value?.length) return null;
  const cfg = definition.config;
  const GroupIcon = getIcon(cfg.icon);
  const presets = (cfg.presetOptions ?? []).map(normalizePreset);
  const bgStyle = cfg.bgColor ? BG_COLOR_MAP[cfg.bgColor] ?? DEFAULT_BG : DEFAULT_BG;

  return (
    <div className={`border ${bgStyle.border} ${bgStyle.bg} rounded-xl p-3`}>
      <div className="flex items-center gap-1.5 mb-2">
        {GroupIcon && <GroupIcon className={`w-4 h-4 ${bgStyle.label} opacity-70`} />}
        <span className={`text-sm font-semibold ${bgStyle.label}`}>
          {cfg.groupLabel}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {value.map((label) => {
          const preset = presets.find((p) => p.label === label);
          const colorCls = preset?.color
            ? ITEM_COLOR_DISPLAY[preset.color] ?? "bg-background text-foreground border-border"
            : "bg-background text-foreground border-border";
          const ItemIcon = preset ? getIcon(preset.icon) : null;
          return (
            <span
              key={label}
              className={`inline-flex items-center gap-1 px-2.5 py-1 border rounded-full text-xs ${colorCls}`}
            >
              {ItemIcon && <ItemIcon className="w-3 h-3" />}
              {label}
            </span>
          );
        })}
      </div>
    </div>
  );
}
