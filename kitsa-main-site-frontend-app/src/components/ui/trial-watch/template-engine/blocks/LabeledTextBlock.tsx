"use client";

import type {
  PostBlockDefinition,
  LabeledTextConfig,
} from "@/types/post-template";

const inputCls =
  "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-50";

// ── Form ─────────────────────────────────────────────────────────────────────

interface LabeledTextFormProps {
  definition: PostBlockDefinition & { config: LabeledTextConfig };
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function LabeledTextForm({
  definition,
  value,
  onChange,
  disabled,
}: LabeledTextFormProps) {
  const cfg = definition.config;
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1">
        {cfg.fieldLabel}
        {definition.required && <span className="text-red-400"> *</span>}
      </label>
      <input
        type="text"
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={cfg.placeholder ?? `Enter ${cfg.fieldLabel.toLowerCase()}...`}
        maxLength={cfg.maxLength}
        className={inputCls}
      />
    </div>
  );
}

// ── Display ──────────────────────────────────────────────────────────────────

interface LabeledTextDisplayProps {
  definition: PostBlockDefinition & { config: LabeledTextConfig };
  value: string;
}

export function LabeledTextDisplay({
  definition,
  value,
}: LabeledTextDisplayProps) {
  if (!value) return null;
  return (
    <p className="text-sm text-gray-800">
      <span className="font-semibold">{definition.config.fieldLabel}:</span>{" "}
      {value}
    </p>
  );
}
