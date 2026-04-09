"use client";

import { getIcon } from "@/utils/icon-map";
import type {
  PostBlockDefinition,
  StatGridConfig,
} from "@/types/post-template";

const inputCls =
  "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-50";

const GRID_COLS: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
};

// ── Form ─────────────────────────────────────────────────────────────────────

interface StatGridFormProps {
  definition: PostBlockDefinition & { config: StatGridConfig };
  value: Record<string, string>;
  onChange: (value: Record<string, string>) => void;
  disabled?: boolean;
}

export function StatGridForm({
  definition,
  value,
  onChange,
  disabled,
}: StatGridFormProps) {
  const cfg = definition.config;

  const updateStat = (key: string, val: string) => {
    onChange({ ...value, [key]: val });
  };

  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1">
        {definition.label}
      </label>
      <div className={`grid ${GRID_COLS[cfg.columns] ?? "grid-cols-2"} gap-3`}>
        {cfg.stats.map((stat) => (
          <div key={stat.key}>
            <label className="text-xs text-gray-500 mb-1 block">
              {stat.label}
            </label>
            <input
              type="text"
              disabled={disabled}
              value={value[stat.key] ?? ""}
              onChange={(e) => updateStat(stat.key, e.target.value)}
              placeholder={stat.placeholder ?? ""}
              className={inputCls}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Display ──────────────────────────────────────────────────────────────────

interface StatGridDisplayProps {
  definition: PostBlockDefinition & { config: StatGridConfig };
  value: Record<string, string>;
}

export function StatGridDisplay({
  definition,
  value,
}: StatGridDisplayProps) {
  const cfg = definition.config;
  const filledStats = cfg.stats.filter((s) => value[s.key]);
  if (!filledStats.length) return null;

  return (
    <div className={`grid ${GRID_COLS[cfg.columns] ?? "grid-cols-2"} gap-2`}>
      {filledStats.map((stat) => {
        const Icon = getIcon(stat.icon);
        return (
          <div
            key={stat.key}
            className="border border-gray-200 rounded-xl p-3 flex items-center gap-2.5 bg-white"
          >
            {Icon && (
              <div className="p-1.5 bg-blue-50 rounded-lg flex-shrink-0">
                <Icon className={`w-4 h-4 ${stat.iconColor ?? "text-blue-500"}`} />
              </div>
            )}
            <div>
              <p className="text-xs text-gray-500">{stat.label}</p>
              <p
                className={`text-sm font-bold ${stat.valueColor ?? "text-gray-900"}`}
              >
                {value[stat.key]}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
