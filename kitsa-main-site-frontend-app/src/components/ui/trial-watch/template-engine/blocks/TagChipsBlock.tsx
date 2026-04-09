"use client";

import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import type {
  PostBlockDefinition,
  TagChipsConfig,
} from "@/types/post-template";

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
    (cfg.presetOptions ?? []).map((o) => ({ label: o, value: o }));

  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1">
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
  gray: "bg-gray-100 text-gray-600 border-gray-200",
  blue: "bg-blue-50 text-blue-600 border-blue-200",
  green: "bg-green-50 text-green-600 border-green-200",
  orange: "bg-orange-50 text-orange-600 border-orange-200",
};

interface TagChipsDisplayProps {
  definition: PostBlockDefinition & { config: TagChipsConfig };
  value: string[];
}

export function TagChipsDisplay({ definition, value }: TagChipsDisplayProps) {
  if (!value?.length) return null;
  const colors = COLOR_MAP[definition.config.colorScheme ?? "gray"];

  return (
    <div className="flex flex-wrap gap-1.5">
      {value.map((tag) => (
        <span
          key={tag}
          className={`px-2.5 py-0.5 text-xs rounded-full border ${colors}`}
        >
          {tag}
        </span>
      ))}
    </div>
  );
}
