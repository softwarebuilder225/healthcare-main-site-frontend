"use client";

import type {
  PostBlockDefinition,
  CalloutConfig,
} from "@/types/post-template";

const textareaCls =
  "w-full border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent disabled:opacity-50 disabled:bg-background resize-none";

// ── Form ─────────────────────────────────────────────────────────────────────

interface CalloutFormProps {
  definition: PostBlockDefinition & { config: CalloutConfig };
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function CalloutForm({
  definition,
  value,
  onChange,
  disabled,
}: CalloutFormProps) {
  const cfg = definition.config;
  return (
    <div>
      <label className="block text-xs font-semibold text-muted-foreground mb-1">
        {cfg.calloutLabel ?? definition.label}{" "}
        <span className="font-normal text-muted-foreground">(optional)</span>
      </label>
      <textarea
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={cfg.placeholder ?? "Enter callout text..."}
        rows={2}
        className={textareaCls}
      />
    </div>
  );
}

// ── Display ──────────────────────────────────────────────────────────────────

interface CalloutDisplayProps {
  definition: PostBlockDefinition & { config: CalloutConfig };
  value: string;
}

export function CalloutDisplay({ definition, value }: CalloutDisplayProps) {
  if (!value) return null;
  const cfg = definition.config;

  return (
    <div
      className={`${cfg.bgColor ?? "bg-primary/5"} border ${cfg.borderColor ?? "border-primary/20"} rounded-xl p-3`}
    >
      {cfg.calloutLabel && (
        <p
          className={`text-xs font-semibold ${cfg.labelColor ?? "text-primary"} mb-1`}
        >
          {cfg.calloutLabel}
        </p>
      )}
      <p className="text-sm text-foreground leading-relaxed">{value}</p>
    </div>
  );
}
