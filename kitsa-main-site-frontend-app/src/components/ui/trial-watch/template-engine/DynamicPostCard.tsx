"use client";

import type { PostTemplate, PostBlockValue } from "@/types/post-template";
import { blockRegistry } from "./blockRegistry";

interface DynamicPostCardProps {
  templateSnapshot: PostTemplate;
  blockValues: Record<string, PostBlockValue>;
}

export default function DynamicPostCard({
  templateSnapshot,
  blockValues,
}: DynamicPostCardProps) {
  const sortedBlocks = [...templateSnapshot.blocks].sort(
    (a, b) => a.order - b.order
  );

  return (
    <div className="space-y-3">
      {sortedBlocks.map((block) => {
        const entry = blockRegistry[block.type];
        if (!entry) return null;

        const { DisplayComponent } = entry;
        const blockValue = blockValues[block.id];
        const rawValue = blockValue?.value;

        // Some block types are always rendered regardless of their value
        const alwaysRender = block.type === "divider";

        // Skip empty values (but not for blocks that always render)
        if (!alwaysRender) {
          if (rawValue === undefined || rawValue === null || rawValue === "") return null;
          if (Array.isArray(rawValue) && rawValue.length === 0) return null;
          if (
            typeof rawValue === "object" &&
            !Array.isArray(rawValue) &&
            Object.keys(rawValue).length === 0
          )
            return null;
        }

        return (
          <DisplayComponent
            key={block.id}
            definition={block}
            value={rawValue}
          />
        );
      })}
    </div>
  );
}
