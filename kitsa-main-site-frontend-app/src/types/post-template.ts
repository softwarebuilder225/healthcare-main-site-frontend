// ── Post Template Types ──────────────────────────────────────────────────────
// Defines the schema for dynamic social-post templates. A template is an
// ordered list of typed UX blocks; each block carries its own config (how
// the admin configured it) and, at post-creation time, a value (what the
// user filled in).

export const uid = () =>
  `blk_${Date.now()}-${Math.random().toString(16).slice(2)}`;

// ── Block Types ──────────────────────────────────────────────────────────────

export type PostBlockType =
  | "tag_chips"
  | "heading"
  | "subheading"
  | "labeled_text"
  | "rich_text"
  | "stat_grid"
  | "chip_group"
  | "metric_row"
  | "data_boxes"
  | "callout"
  | "cta_button"
  | "cta_section"
  | "divider"
  | "author_line";

// ── Per-block Configs ────────────────────────────────────────────────────────

export interface PresetOption {
  label: string;
  icon?: string;   // lucide icon name
  color?: string;  // "gray" | "blue" | "green" | "orange" | "red" | "purple" | "teal" | "pink"
}

export interface TagChipsConfig {
  type: "tag_chips";
  placeholder?: string;
  allowCreate?: boolean;
  presetOptions?: PresetOption[];
  maxTags?: number;
  colorScheme?: "gray" | "blue" | "green" | "orange";
}

export interface HeadingConfig {
  type: "heading";
  placeholder?: string;
  maxLength?: number;
}

export interface SubheadingConfig {
  type: "subheading";
  placeholder?: string;
  maxLength?: number;
}

export interface LabeledTextConfig {
  type: "labeled_text";
  fieldLabel: string; // the fixed label, e.g. "Indication"
  placeholder?: string;
  maxLength?: number;
}

export interface RichTextConfig {
  type: "rich_text";
  placeholder?: string;
  maxLength?: number;
}

export interface StatDefinition {
  key: string;
  label: string;
  icon?: string; // lucide icon name
  iconColor?: string; // tailwind class e.g. "text-blue-500"
  valueColor?: string;
  placeholder?: string;
}

export interface StatGridConfig {
  type: "stat_grid";
  columns: 2 | 3 | 4;
  stats: StatDefinition[];
}

export interface ChipGroupConfig {
  type: "chip_group";
  groupLabel: string;
  icon?: string;
  bgColor?: string;
  presetOptions?: PresetOption[];
  allowCreate?: boolean;
  maxItems?: number;
}

export interface MetricDefinition {
  key: string;
  label: string;
  placeholder?: string;
  valueColor?: string;
  bgColor?: string;
}

export interface MetricRowConfig {
  type: "metric_row";
  metrics: MetricDefinition[];
}

export interface DataBoxesConfig {
  type: "data_boxes";
  columns: 2 | 3 | 4;
  maxBoxes?: number;
  defaultFieldCount?: number;
  defaultFieldLabels?: PresetOption[];
  boxIcon?: string;
  boxIconColor?: string;
  bgColor?: string;
}

export interface CalloutConfig {
  type: "callout";
  calloutLabel?: string;
  bgColor?: string;
  borderColor?: string;
  labelColor?: string;
  placeholder?: string;
}

export interface CtaButtonConfig {
  type: "cta_button";
  buttonLabel: string;
  variant?: "primary" | "secondary";
  icon?: string;
  actionType?: "link" | "callback";
  width?: "full" | "half" | "auto";
  align?: "left" | "center" | "right";
}

export interface CtaSectionConfig {
  type: "cta_section";
  textPlaceholder?: string;
  buttonLabel: string;
  buttonIcon?: string;
  variant?: "primary" | "secondary";
  actionType?: "link" | "callback";
  bgColor?: string;   // "blue" | "teal" | "green" | "purple" | "amber" | "gray"
  textAlign?: "left" | "center" | "right";
}

export interface DividerConfig {
  type: "divider";
}

export interface AuthorLineConfig {
  type: "author_line";
  placeholder?: string;
}

export type PostBlockConfig =
  | TagChipsConfig
  | HeadingConfig
  | SubheadingConfig
  | LabeledTextConfig
  | RichTextConfig
  | StatGridConfig
  | ChipGroupConfig
  | MetricRowConfig
  | DataBoxesConfig
  | CalloutConfig
  | CtaButtonConfig
  | CtaSectionConfig
  | DividerConfig
  | AuthorLineConfig;

// ── Block Definition (template-level) ────────────────────────────────────────

export interface PostBlockDefinition {
  id: string;
  type: PostBlockType;
  label: string;
  required: boolean;
  order: number;
  config: PostBlockConfig;
}

// ── Template ─────────────────────────────────────────────────────────────────

export interface PostTemplate {
  template_uq_id: string;
  name: string;
  slug?: string;           // optional — not returned by the public API
  description?: string;
  icon?: string;
  blocks: PostBlockDefinition[];
  is_system?: boolean;     // frontend/admin only
  is_public?: boolean;     // backend canonical visibility flag
  is_active?: boolean;     // alias kept for system-template fallbacks
  created_at?: string;
  updated_at?: string;
}

// ── Block Values (post-level) ────────────────────────────────────────────────

export interface DataBoxFieldValue {
  key: string;
  value: string;
}

export interface DataBoxValue {
  name: string;
  fields: DataBoxFieldValue[];
}

export type PostBlockValue =
  | { type: "tag_chips"; value: string[] }
  | { type: "heading"; value: string }
  | { type: "subheading"; value: string }
  | { type: "labeled_text"; value: string }
  | { type: "rich_text"; value: string }
  | { type: "stat_grid"; value: Record<string, string> }
  | { type: "chip_group"; value: string[] }
  | { type: "metric_row"; value: Record<string, string> }
  | { type: "data_boxes"; value: DataBoxValue[] }
  | { type: "callout"; value: string }
  | { type: "cta_button"; value: { label?: string; url?: string } }
  | { type: "cta_section"; value: { text?: string; buttonLabel?: string; url?: string } }
  | { type: "divider"; value: null }
  | { type: "author_line"; value: { authors: string; date?: string } };

// ── Structured Post V2 (stored in post_metadata) ────────────────────────────

export interface StructuredPostV2 {
  __kitsa_structured__: true;
  version: 2;
  template_slug: string;
  template_snapshot: PostTemplate;
  block_values: Record<string, PostBlockValue>;
}

// ── V1 shape (existing posts, kept for compat reference) ─────────────────────

export interface StructuredPostV1 {
  __kitsa_structured__: true;
  type: string;
  data: Record<string, any>;
}

// ── Helper: get empty value for a block type ─────────────────────────────────

export function emptyBlockValue(type: PostBlockType): PostBlockValue {
  switch (type) {
    case "tag_chips":
      return { type: "tag_chips", value: [] };
    case "heading":
      return { type: "heading", value: "" };
    case "subheading":
      return { type: "subheading", value: "" };
    case "labeled_text":
      return { type: "labeled_text", value: "" };
    case "rich_text":
      return { type: "rich_text", value: "" };
    case "stat_grid":
      return { type: "stat_grid", value: {} };
    case "chip_group":
      return { type: "chip_group", value: [] };
    case "metric_row":
      return { type: "metric_row", value: {} };
    case "data_boxes":
      return { type: "data_boxes", value: [] };
    case "callout":
      return { type: "callout", value: "" };
    case "cta_button":
      return { type: "cta_button", value: {} };
    case "cta_section":
      return { type: "cta_section", value: {} };
    case "divider":
      return { type: "divider", value: null };
    case "author_line":
      return { type: "author_line", value: { authors: "" } };
  }
}

// ── Helper: initialize empty values for all blocks in a template ─────────────

export function initBlockValues(
  template: PostTemplate
): Record<string, PostBlockValue> {
  const values: Record<string, PostBlockValue> = {};
  for (const block of template.blocks) {
    values[block.id] = emptyBlockValue(block.type);
  }
  return values;
}
