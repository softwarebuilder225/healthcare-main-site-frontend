"use client";

import {
  Tag,
  Type,
  AlignLeft,
  FileText,
  BarChart3,
  ToggleLeft,
  TrendingUp,
  LayoutGrid,
  MessageSquare,
  MousePointerClick,
  Layers,
  Minus,
  User,
  CaseSensitive,
} from "lucide-react";
import type { PostBlockType } from "@/types/post-template";

interface PaletteItem {
  type: PostBlockType;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const PALETTE_ITEMS: PaletteItem[] = [
  {
    type: "tag_chips",
    label: "Tag Chips",
    icon: <Tag className="w-4 h-4" />,
    description: "Row of colored tags or badges",
  },
  {
    type: "heading",
    label: "Heading",
    icon: <Type className="w-4 h-4" />,
    description: "Bold title text",
  },
  {
    type: "subheading",
    label: "Subheading",
    icon: <CaseSensitive className="w-4 h-4" />,
    description: "Subtitle or secondary text",
  },
  {
    type: "labeled_text",
    label: "Labeled Text",
    icon: <AlignLeft className="w-4 h-4" />,
    description: '"Label: Value" text format',
  },
  {
    type: "rich_text",
    label: "Rich Text",
    icon: <FileText className="w-4 h-4" />,
    description: "Rich HTML paragraph editor",
  },
  {
    type: "stat_grid",
    label: "Stat Grid",
    icon: <BarChart3 className="w-4 h-4" />,
    description: "Grid of icon + label + value cards",
  },
  {
    type: "chip_group",
    label: "Chip Group",
    icon: <ToggleLeft className="w-4 h-4" />,
    description: "Labeled group of toggle chips",
  },
  {
    type: "metric_row",
    label: "Metric Row",
    icon: <TrendingUp className="w-4 h-4" />,
    description: "Large metrics displayed horizontally",
  },
  {
    type: "data_boxes",
    label: "Data Boxes",
    icon: <LayoutGrid className="w-4 h-4" />,
    description: "Named boxes with key-value pairs",
  },
  {
    type: "callout",
    label: "Callout",
    icon: <MessageSquare className="w-4 h-4" />,
    description: "Highlighted callout box",
  },
  {
    type: "cta_button",
    label: "CTA Button",
    icon: <MousePointerClick className="w-4 h-4" />,
    description: "Action or link button",
  },
  {
    type: "cta_section",
    label: "CTA Section",
    icon: <Layers className="w-4 h-4" />,
    description: "Styled box with message + button",
  },
  {
    type: "divider",
    label: "Divider",
    icon: <Minus className="w-4 h-4" />,
    description: "Horizontal separator line",
  },
  {
    type: "author_line",
    label: "Author Line",
    icon: <User className="w-4 h-4" />,
    description: "Authors + date display",
  },
];

interface TemplatePaletteProps {
  onAdd: (type: PostBlockType) => void;
  disabled?: boolean;
}

const TemplatePalette = ({ onAdd, disabled }: TemplatePaletteProps) => {
  return (
    <div className="space-y-1">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
        Block Types
      </p>
      {PALETTE_ITEMS.map((item) => (
        <button
          key={item.type}
          type="button"
          disabled={disabled}
          onClick={() => onAdd(item.type)}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-sm hover:bg-primary/5 hover:text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          <span className="text-muted-foreground group-hover:text-primary">
            {item.icon}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-foreground group-hover:text-primary text-xs">
              {item.label}
            </p>
            <p className="text-[10px] text-muted-foreground truncate">
              {item.description}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
};

export default TemplatePalette;
