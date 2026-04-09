"use client";

import type {
  PostBlockDefinition,
  HeadingConfig,
} from "@/types/post-template";

const inputCls =
  "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-50";

// ── Form ─────────────────────────────────────────────────────────────────────

interface HeadingFormProps {
  definition: PostBlockDefinition & { config: HeadingConfig };
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function HeadingForm({
  definition,
  value,
  onChange,
  disabled,
}: HeadingFormProps) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1">
        {definition.label}
        {definition.required && <span className="text-red-400"> *</span>}
      </label>
      <input
        type="text"
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={definition.config.placeholder ?? "Enter title..."}
        maxLength={definition.config.maxLength}
        className={inputCls}
      />
    </div>
  );
}

// ── Display ──────────────────────────────────────────────────────────────────

interface HeadingDisplayProps {
  value: string;
}

export function HeadingDisplay({ value }: HeadingDisplayProps) {
  if (!value) return null;
  return (
    <h3 className="font-bold text-gray-900 text-base leading-snug">{value}</h3>
  );
}
