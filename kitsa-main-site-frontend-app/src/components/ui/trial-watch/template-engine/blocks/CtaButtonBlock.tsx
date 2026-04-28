"use client";

import { getIcon } from "@/utils/icon-map";
import type {
  PostBlockDefinition,
  CtaButtonConfig,
} from "@/types/post-template";

const inputCls =
  "w-full border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent disabled:opacity-50 disabled:bg-background";

// ── Form ─────────────────────────────────────────────────────────────────────

interface CtaButtonFormProps {
  definition: PostBlockDefinition & { config: CtaButtonConfig };
  value: { label?: string; url?: string };
  onChange: (value: { label?: string; url?: string }) => void;
  disabled?: boolean;
}

export function CtaButtonForm({
  definition,
  value,
  onChange,
  disabled,
}: CtaButtonFormProps) {
  const cfg = definition.config;
  return (
    <div>
      <label className="block text-xs font-semibold text-muted-foreground mb-1">
        {definition.label}
      </label>
      <div className="space-y-2">
        <input
          type="text"
          disabled={disabled}
          value={value.label ?? cfg.buttonLabel}
          onChange={(e) => onChange({ ...value, label: e.target.value })}
          placeholder={`Button text (default: ${cfg.buttonLabel})`}
          className={inputCls}
        />
        {cfg.actionType === "link" && (
          <input
            type="url"
            disabled={disabled}
            value={value.url ?? ""}
            onChange={(e) => onChange({ ...value, url: e.target.value })}
            placeholder="https://..."
            className={inputCls}
          />
        )}
      </div>
    </div>
  );
}

// ── Display ──────────────────────────────────────────────────────────────────

interface CtaButtonDisplayProps {
  definition: PostBlockDefinition & { config: CtaButtonConfig };
  value: { label?: string; url?: string };
}

export function CtaButtonDisplay({
  definition,
  value,
}: CtaButtonDisplayProps) {
  const cfg = definition.config;
  const label = value.label || cfg.buttonLabel;
  const Icon = getIcon(cfg.icon);

  const variantCls =
    cfg.variant === "secondary"
      ? "border-2 border-primary text-primary hover:bg-primary/5"
      : "bg-primary text-white hover:bg-primary";

  const widthCls =
    cfg.width === "half" ? "w-1/2" :
      cfg.width === "auto" ? "w-auto px-8" :
        "w-full";

  const alignCls =
    cfg.align === "left" ? "justify-start" :
      cfg.align === "right" ? "justify-end" :
        "justify-center";

  const inner = (
    <span className="flex items-center justify-center gap-2">
      {Icon && <Icon className="w-4 h-4" />}
      {label}
    </span>
  );

  const buttonEl = cfg.actionType === "link" && value.url ? (
    <a
      href={value.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${widthCls} py-3 rounded-full text-sm font-semibold text-center transition-colors block ${variantCls}`}
    >
      {inner}
    </a>
  ) : (
    <button
      type="button"
      className={`${widthCls} py-3 rounded-full text-sm font-semibold transition-colors ${variantCls}`}
    >
      {inner}
    </button>
  );

  return <div className={`flex ${alignCls}`}>{buttonEl}</div>;
}
