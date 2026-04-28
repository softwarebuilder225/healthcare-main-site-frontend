"use client";

import type {
  PostBlockDefinition,
  SubheadingConfig,
} from "@/types/post-template";

const inputCls =
  "w-full border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent disabled:opacity-50 disabled:bg-background";

// ── Form ─────────────────────────────────────────────────────────────────────

interface SubheadingFormProps {
  definition: PostBlockDefinition & { config: SubheadingConfig };
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function SubheadingForm({
  definition,
  value,
  onChange,
  disabled,
}: SubheadingFormProps) {
  return (
    <div>
      <label className="block text-xs font-semibold text-muted-foreground mb-1">
        {definition.label}
        {definition.required && <span className="text-red-400"> *</span>}
      </label>
      <input
        type="text"
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={definition.config.placeholder ?? "Enter subtitle..."}
        maxLength={definition.config.maxLength}
        className={inputCls}
      />
    </div>
  );
}

// ── Display ──────────────────────────────────────────────────────────────────

interface SubheadingDisplayProps {
  value: string;
}

export function SubheadingDisplay({ value }: SubheadingDisplayProps) {
  if (!value) return null;
  return <p className="text-sm text-muted-foreground">{value}</p>;
}
