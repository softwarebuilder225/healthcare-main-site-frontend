"use client";

import RichTextEditor from "@/components/ui/RichTextEditor";
import type {
  PostBlockDefinition,
  RichTextConfig,
} from "@/types/post-template";

// ── Form ─────────────────────────────────────────────────────────────────────

interface RichTextFormProps {
  definition: PostBlockDefinition & { config: RichTextConfig };
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function RichTextForm({
  definition,
  value,
  onChange,
  disabled,
}: RichTextFormProps) {
  return (
    <div>
      <label className="block text-xs font-semibold text-muted-foreground mb-1">
        {definition.label}
        {definition.required && <span className="text-red-400"> *</span>}
      </label>
      <RichTextEditor
        value={value}
        onChange={onChange}
        placeholder={definition.config.placeholder ?? "Write something..."}
        disabled={disabled}
      />
    </div>
  );
}

// ── Display ──────────────────────────────────────────────────────────────────

interface RichTextDisplayProps {
  value: string;
}

export function RichTextDisplay({ value }: RichTextDisplayProps) {
  if (!value) return null;
  return (
    <div
      className="post-content text-sm text-foreground leading-relaxed"
      dangerouslySetInnerHTML={{ __html: value }}
    />
  );
}
