"use client";

import type {
  PostBlockDefinition,
  MetricRowConfig,
} from "@/types/post-template";

const inputCls =
  "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-50";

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
      <label className="block text-xs font-semibold text-gray-600 mb-1">
        {definition.label}
      </label>
      <div className="grid grid-cols-3 gap-3">
        {cfg.metrics.map((m) => (
          <div key={m.key}>
            <label className="text-xs text-gray-500 mb-1 block">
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
    <div className="flex items-center justify-around py-3">
      {filled.map((m, i) => (
        <div key={m.key} className="text-center">
          <p
            className={`text-2xl font-bold ${m.valueColor ?? "text-blue-600"}`}
          >
            {value[m.key]}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">{m.label}</p>
          {i < filled.length - 1 && (
            <span className="sr-only" aria-hidden="true">
              |
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
