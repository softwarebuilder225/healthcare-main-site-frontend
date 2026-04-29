"use client";

import { getIcon } from "@/utils/icon-map";
import type {
  PostBlockDefinition,
  CtaSectionConfig,
} from "@/types/post-template";

// ── Background color map ──────────────────────────────────────────────────────

const BG_COLOR_MAP: Record<string, { bg: string; border: string }> = {
  blue:   { bg: "bg-primary/5",   border: "border-primary/20" },
  teal:   { bg: "bg-teal-50",   border: "border-teal-100" },
  green:  { bg: "bg-green-50",  border: "border-green-100" },
  purple: { bg: "bg-purple-50", border: "border-purple-100" },
  amber:  { bg: "bg-amber-50",  border: "border-amber-100" },
  gray:   { bg: "bg-background",   border: "border-border" },
};

const DEFAULT_BG = { bg: "bg-primary/5", border: "border-primary/20" };

const inputCls =
  "w-full border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent disabled:opacity-50 disabled:bg-background";

const textareaCls = `${inputCls} resize-none`;

// ── Form ──────────────────────────────────────────────────────────────────────

interface CtaSectionFormProps {
  definition: PostBlockDefinition & { config: CtaSectionConfig };
  value: { text?: string; buttonLabel?: string; url?: string };
  onChange: (value: { text?: string; buttonLabel?: string; url?: string }) => void;
  disabled?: boolean;
}

export function CtaSectionForm({
  definition,
  value,
  onChange,
  disabled,
}: CtaSectionFormProps) {
  const cfg = definition.config;
  return (
    <div>
      <label className="block text-xs font-semibold text-muted-foreground mb-1">
        {definition.label}
        {definition.required && <span className="text-red-400"> *</span>}
      </label>
      <div className="space-y-2">
        <textarea
          disabled={disabled}
          value={value.text ?? ""}
          onChange={(e) => onChange({ ...value, text: e.target.value })}
          placeholder={cfg.textPlaceholder ?? "Enter your call-to-action message..."}
          rows={2}
          className={textareaCls}
        />
        <input
          type="text"
          disabled={disabled}
          value={value.buttonLabel ?? ""}
          onChange={(e) => onChange({ ...value, buttonLabel: e.target.value })}
          placeholder={`Button label (default: ${cfg.buttonLabel})`}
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

// ── Display ───────────────────────────────────────────────────────────────────

interface CtaSectionDisplayProps {
  definition: PostBlockDefinition & { config: CtaSectionConfig };
  value: { text?: string; buttonLabel?: string; url?: string };
}

export function CtaSectionDisplay({
  definition,
  value,
}: CtaSectionDisplayProps) {
  const cfg = definition.config;
  const text = value.text;
  const label = value.buttonLabel || cfg.buttonLabel;
  const Icon = getIcon(cfg.buttonIcon);

  if (!text && !label) return null;

  const bgStyle = cfg.bgColor
    ? (BG_COLOR_MAP[cfg.bgColor] ?? DEFAULT_BG)
    : DEFAULT_BG;

  const alignCls =
    cfg.textAlign === "left"
      ? "text-left items-start"
      : cfg.textAlign === "right"
      ? "text-right items-end"
      : "text-center items-center";

  const variantCls =
    cfg.variant === "secondary"
      ? "border-2 border-primary text-primary hover:bg-primary/5"
      : "bg-primary text-white hover:bg-primary";

  const buttonEl =
    cfg.actionType === "link" && value.url ? (
      <a
        href={value.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-colors ${variantCls}`}
      >
        {Icon && <Icon className="w-4 h-4" />}
        {label}
      </a>
    ) : (
      <button
        type="button"
        className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition-colors ${variantCls}`}
      >
        {Icon && <Icon className="w-4 h-4" />}
        {label}
      </button>
    );

  return (
    <div className={`${bgStyle.bg} border ${bgStyle.border} rounded-xl p-4`}>
      <div className={`flex flex-col gap-3 ${alignCls}`}>
        {text && (
          <p className="text-sm text-foreground leading-relaxed">{text}</p>
        )}
        {label && buttonEl}
      </div>
    </div>
  );
}
