"use client";

import type {
  PostBlockDefinition,
  CalloutConfig,
} from "@/types/post-template";

const textareaCls =
  "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-50 resize-none";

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
      <label className="block text-xs font-semibold text-gray-600 mb-1">
        {cfg.calloutLabel ?? definition.label}{" "}
        <span className="font-normal text-gray-400">(optional)</span>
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
      className={`${cfg.bgColor ?? "bg-blue-50"} border ${cfg.borderColor ?? "border-blue-100"} rounded-xl p-3`}
    >
      {cfg.calloutLabel && (
        <p
          className={`text-xs font-semibold ${cfg.labelColor ?? "text-blue-600"} mb-1`}
        >
          {cfg.calloutLabel}
        </p>
      )}
      <p className="text-sm text-gray-700 leading-relaxed">{value}</p>
    </div>
  );
}
