"use client";

import { getIcon } from "@/utils/icon-map";
import type {
  PostBlockDefinition,
  ChipGroupConfig,
} from "@/types/post-template";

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
  const presets = cfg.presetOptions ?? [];

  const toggle = (item: string) => {
    const has = value.includes(item);
    onChange(has ? value.filter((v) => v !== item) : [...value, item]);
  };

  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1">
        {cfg.groupLabel}
        {definition.required && <span className="text-red-400"> *</span>}
      </label>
      <div className="flex flex-wrap gap-1.5">
        {presets.map((item) => (
          <button
            key={item}
            type="button"
            disabled={disabled}
            onClick={() => toggle(item)}
            className={`px-2.5 py-1 text-xs rounded-full border font-medium transition-colors ${
              value.includes(item)
                ? "bg-teal-600 text-white border-teal-600"
                : "bg-white text-gray-600 border-gray-300 hover:border-teal-400 hover:text-teal-600"
            }`}
          >
            {item}
          </button>
        ))}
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
  const Icon = getIcon(cfg.icon);

  return (
    <div className="border border-gray-200 rounded-xl p-3">
      <div className="flex items-center gap-1.5 mb-2">
        {Icon && <Icon className="w-4 h-4 text-gray-500" />}
        <span className="text-sm font-semibold text-gray-800">
          {cfg.groupLabel}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {value.map((item) => (
          <span
            key={item}
            className="px-2.5 py-1 border border-gray-200 rounded-full text-xs text-gray-700 bg-gray-50"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
