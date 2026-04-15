import type { PostBlockType, PostBlockConfig } from "@/types/post-template";

// ── Default configs per block type ──────────────────────────────────────────

export const DEFAULT_CONFIGS: Record<PostBlockType, PostBlockConfig> = {
  tag_chips: {
    type: "tag_chips",
    placeholder: "Add tags",
    allowCreate: true,
    presetOptions: [],
    colorScheme: "blue",
  },
  heading: { type: "heading", placeholder: "Enter title" },
  subheading: { type: "subheading", placeholder: "Enter subtitle" },
  labeled_text: {
    type: "labeled_text",
    fieldLabel: "Label",
    placeholder: "Enter value",
  },
  rich_text: { type: "rich_text", placeholder: "Write content..." },
  stat_grid: { type: "stat_grid", columns: 2, stats: [] },
  chip_group: {
    type: "chip_group",
    groupLabel: "Group",
    presetOptions: [],
    allowCreate: false,
  },
  metric_row: { type: "metric_row", metrics: [] },
  data_boxes: { type: "data_boxes", columns: 2 },
  callout: {
    type: "callout",
    calloutLabel: "Key Takeaway",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    labelColor: "text-amber-700",
  },
  cta_button: {
    type: "cta_button",
    buttonLabel: "Click Here",
    variant: "primary",
    actionType: "callback",
  },
  cta_section: {
    type: "cta_section",
    textPlaceholder: "Enter your call-to-action message...",
    buttonLabel: "Connect with Us",
    variant: "primary",
    actionType: "callback",
    bgColor: "blue",
    textAlign: "center",
  },
  divider: { type: "divider" },
  author_line: { type: "author_line", placeholder: "Author name" },
};

// ── Block type label map ─────────────────────────────────────────────────────

export const BLOCK_TYPE_LABELS: Record<PostBlockType, string> = {
  tag_chips: "Tag Chips",
  heading: "Heading",
  subheading: "Subheading",
  labeled_text: "Labeled Text",
  rich_text: "Rich Text",
  stat_grid: "Stat Grid",
  chip_group: "Chip Group",
  metric_row: "Metric Row",
  data_boxes: "Data Boxes",
  callout: "Callout",
  cta_button: "CTA Button",
  cta_section: "CTA Section",
  divider: "Divider",
  author_line: "Author Line",
};
