"use client";

import type {
  PostBlockDefinition,
  MetricRowConfig,
} from "@/types/post-template";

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
const DEFAULT_BG = { bg: "bg-card", border: "border-transparent", label: "text-foreground" };

const VALUE_COLOR_MAP: Record<string, string> = {
  gray: "text-muted-foreground",
  blue: "text-primary",
  green: "text-green-600",
  orange: "text-orange-500",
  red: "text-red-500",
  purple: "text-purple-600",
  teal: "text-teal-600",
  pink: "text-pink-500",
  amber: "text-amber-500",
};

const inputCls =
  "w-full border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent disabled:opacity-50 disabled:bg-background";

// ── Form ─────────────────────────────────────────────────────────────────────

interface MetricRowFormProps {
  definition: PostBlockDefinition & { config: MetricRowConfig };
  value: Record<string, string>;
  onChange: (value: Record<string, string>) => void;
  disabled?: boolean;
}

export function MetricRowForm({
  definition,
  value,
  onChange,
  disabled,
}: MetricRowFormProps) {
  const cfg = definition.config;

  const update = (key: string, val: string) => {
    onChange({ ...value, [key]: val });
  };

  return (
    <div>
      <label className="block text-xs font-semibold text-muted-foreground mb-1">
        {definition.label}
      </label>
      <div className="grid grid-cols-3 gap-3">
        {cfg.metrics.map((m) => (
          <div key={m.key}>
            <label className="text-xs text-muted-foreground mb-1 block">
              {m.label}
            </label>
            <input
              type="text"
              disabled={disabled}
              value={value[m.key] ?? ""}
              onChange={(e) => update(m.key, e.target.value)}
              placeholder={m.placeholder ?? ""}
              className={inputCls}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Display ──────────────────────────────────────────────────────────────────

interface MetricRowDisplayProps {
  definition: PostBlockDefinition & { config: MetricRowConfig };
  value: Record<string, string>;
}

export function MetricRowDisplay({
  definition,
  value,
}: MetricRowDisplayProps) {
  const cfg = definition.config;
  const filled = cfg.metrics.filter((m) => value[m.key]);
  if (!filled.length) return null;

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg">
      {filled.map((m) => {
        const cardStyle = m.bgColor ? BG_COLOR_MAP[m.bgColor] ?? DEFAULT_BG : DEFAULT_BG;
        return (
          <div
            key={m.key}
            className={`flex-1 text-center rounded-lg py-3 px-2 border shadow-sm ${cardStyle.bg} ${cardStyle.border}`}
          >
            <p className={`text-2xl font-bold ${m.valueColor ? (VALUE_COLOR_MAP[m.valueColor] ?? m.valueColor) : "text-primary"}`}>
              {value[m.key]}
            </p>
            <p className={`text-xs mt-0.5 ${cardStyle.label} opacity-70`}>{m.label}</p>
          </div>
        );
      })}
    </div>
  );
}
