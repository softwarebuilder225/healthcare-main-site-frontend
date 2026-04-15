"use client";

import React from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { MenuOutlined, DeleteOutlined } from "@ant-design/icons";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { PostBlockDefinition, PostBlockType } from "@/types/post-template";

// ── Human-readable block type labels ────────────────────────────────────────

const BLOCK_TYPE_LABELS: Record<PostBlockType, string> = {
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

// ── Sortable block row ──────────────────────────────────────────────────────

function SortableBlock({
  block,
  isSelected,
  onSelect,
  onRemove,
}: {
  block: PostBlockDefinition;
  isSelected: boolean;
  onSelect: () => void;
  onRemove: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
      className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${isSelected
          ? "border-blue-400 bg-blue-50"
          : "border-gray-200 bg-white hover:border-gray-300"
        }`}
      onClick={onSelect}
      {...attributes}
    >
      {/* Drag handle */}
      <span
        {...listeners}
        className="cursor-grab text-gray-300 hover:text-gray-500 flex-shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <MenuOutlined style={{ fontSize: 12 }} />
      </span>

      {/* Expand indicator */}
      <span className="text-gray-300 flex-shrink-0">
        {isSelected ? (
          <ChevronDown className="w-3.5 h-3.5" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5" />
        )}
      </span>

      {/* Block info */}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-gray-800 truncate">
          {block.label || BLOCK_TYPE_LABELS[block.type]}
        </p>
        <p className="text-[10px] text-gray-400">
          {BLOCK_TYPE_LABELS[block.type]}
          {block.required && (
            <span className="text-red-400 ml-1">*required</span>
          )}
        </p>
      </div>

      {/* Remove */}
      <button
        type="button"
        className="p-1 rounded text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors flex-shrink-0"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        title="Remove block"
      >
        <DeleteOutlined style={{ fontSize: 12 }} />
      </button>
    </div>
  );
}

// ── Canvas ──────────────────────────────────────────────────────────────────

interface TemplateCanvasProps {
  blocks: PostBlockDefinition[];
  selectedBlockId: string | null;
  onSelectBlock: (id: string | null) => void;
  onReorder: (blocks: PostBlockDefinition[]) => void;
  onRemoveBlock: (id: string) => void;
}

const TemplateCanvas = ({
  blocks,
  selectedBlockId,
  onSelectBlock,
  onReorder,
  onRemoveBlock,
}: TemplateCanvasProps) => {
  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = blocks.findIndex((b) => b.id === active.id);
      const newIndex = blocks.findIndex((b) => b.id === over.id);
      const reordered = arrayMove(blocks, oldIndex, newIndex).map(
        (b, i) => ({ ...b, order: i })
      );
      onReorder(reordered);
    }
  };

  if (blocks.length === 0) {
    return (
      <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center">
        <p className="text-sm text-gray-400">
          Click a block type from the palette to add it here
        </p>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={blocks.map((b) => b.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-1.5">
          {blocks.map((block) => (
            <SortableBlock
              key={block.id}
              block={block}
              isSelected={selectedBlockId === block.id}
              onSelect={() =>
                onSelectBlock(
                  selectedBlockId === block.id ? null : block.id
                )
              }
              onRemove={() => onRemoveBlock(block.id)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
};

export default TemplateCanvas;
