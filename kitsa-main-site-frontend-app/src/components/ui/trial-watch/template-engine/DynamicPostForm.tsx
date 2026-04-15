"use client";

import type {
  PostTemplate,
  PostBlockValue,
  PostBlockDefinition,
} from "@/types/post-template";
import { blockRegistry } from "./blockRegistry";

interface DynamicPostFormProps {
  template: PostTemplate;
  values: Record<string, PostBlockValue>;
  onChange: (values: Record<string, PostBlockValue>) => void;
  disabled?: boolean;
}

export default function DynamicPostForm({
  template,
  values,
  onChange,
  disabled,
}: DynamicPostFormProps) {
  const sortedBlocks = [...template.blocks].sort((a, b) => a.order - b.order);

  const handleBlockChange = (block: PostBlockDefinition, newValue: any) => {
    onChange({
      ...values,
      [block.id]: { type: block.type, value: newValue } as PostBlockValue,
    });
  };

  return (
    <div className="space-y-4">
      {sortedBlocks.map((block) => {
        const entry = blockRegistry[block.type];
        if (!entry) return null;

        const { FormComponent } = entry;
        const blockValue = values[block.id];
        const rawValue = blockValue?.value ?? getDefaultValue(block.type);

        return (
          <FormComponent
            key={block.id}
            definition={block}
            value={rawValue}
            onChange={(val: any) => handleBlockChange(block, val)}
            disabled={disabled}
          />
        );
      })}
    </div>
  );
}

function getDefaultValue(type: string): any {
  switch (type) {
    case "tag_chips":
    case "chip_group":
      return [];
    case "stat_grid":
    case "metric_row":
      return {};
    case "data_boxes":
      return [];
    case "cta_button":
    case "cta_section":
      return {};
    case "divider":
      return null;
    case "author_line":
      return { authors: "" };
    default:
      return "";
  }
}
