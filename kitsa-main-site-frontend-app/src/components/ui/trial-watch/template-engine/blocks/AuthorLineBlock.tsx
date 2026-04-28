"use client";

import type {
  PostBlockDefinition,
  AuthorLineConfig,
} from "@/types/post-template";

const inputCls =
  "w-full border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent disabled:opacity-50 disabled:bg-background";

// ── Form ─────────────────────────────────────────────────────────────────────

interface AuthorLineFormProps {
  definition: PostBlockDefinition & { config: AuthorLineConfig };
  value: { authors: string; date?: string };
  onChange: (value: { authors: string; date?: string }) => void;
  disabled?: boolean;
}

export function AuthorLineForm({
  definition,
  value,
  onChange,
  disabled,
}: AuthorLineFormProps) {
  return (
    <div>
      <label className="block text-xs font-semibold text-muted-foreground mb-1">
        {definition.label}
      </label>
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2">
          <label className="text-xs text-muted-foreground mb-1 block">Authors</label>
          <input
            type="text"
            disabled={disabled}
            value={value.authors}
            onChange={(e) => onChange({ ...value, authors: e.target.value })}
            placeholder={
              definition.config.placeholder ??
              "e.g. Dr. Sarah Chen, Dr. Michael Roberts et al."
            }
            className={inputCls}
          />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Date</label>
          <input
            type="text"
            disabled={disabled}
            value={value.date ?? ""}
            onChange={(e) => onChange({ ...value, date: e.target.value })}
            placeholder="e.g. Dec 2024"
            className={inputCls}
          />
        </div>
      </div>
    </div>
  );
}

// ── Display ──────────────────────────────────────────────────────────────────

interface AuthorLineDisplayProps {
  value: { authors: string; date?: string };
}

export function AuthorLineDisplay({ value }: AuthorLineDisplayProps) {
  if (!value.authors) return null;
  return (
    <p className="text-sm text-muted-foreground flex items-center gap-2">
      <span>{value.authors}</span>
      {value.date && (
        <>
          <span className="text-border">|</span>
          <span>{value.date}</span>
        </>
      )}
    </p>
  );
}
