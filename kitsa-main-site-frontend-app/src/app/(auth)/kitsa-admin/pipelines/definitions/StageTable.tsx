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
import { EditOutlined, DeleteOutlined, MenuOutlined } from "@ant-design/icons";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { PipelineStageDefinition } from "@/types/pipelines";

type Props = {
  stages: PipelineStageDefinition[];
  onReorder: (newStages: PipelineStageDefinition[]) => void;
  onEdit: (stage: PipelineStageDefinition) => void;
  onRemove: (stage: PipelineStageDefinition) => void;
};

function SortableRow({
  stage,
  idx,
  onEdit,
  onRemove,
}: {
  stage: PipelineStageDefinition;
  idx: number;
  onEdit: (stage: PipelineStageDefinition) => void;
  onRemove: (stage: PipelineStageDefinition) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: stage.stage_id });

  return (
    <tr
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        background: isDragging ? "#e0e7ff" : undefined,
      }}
      className="hover:bg-gray-50"
      {...attributes}
    >
      <td {...listeners} className="cursor-grab px-2">
        <MenuOutlined />
      </td>
      <td className="px-4 py-2">{stage.stage_id}</td>
      <td className="px-4 py-2" title={stage.stage_description}>
        {stage.stage_name}
      </td>
      <td className="px-4 py-2">
        <ActionCell
          buttons={[
            {
              icon: <EditOutlined className="text-blue-500" />,
              onClick: () => onEdit(stage),
              ariaLabel: "edit-pipeline-definition",
            },
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => onRemove(stage),
              ariaLabel: "delete-pipeline-definition",
            },
          ]}
        />
      </td>
    </tr>
  );
}

export default function DraggableStagesTable({
  stages,
  onReorder,
  onEdit,
  onRemove,
}: Props) {
  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = stages.findIndex((s) => s.stage_id === active.id);
      const newIndex = stages.findIndex((s) => s.stage_id === over.id);
      onReorder(arrayMove(stages, oldIndex, newIndex));
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={stages.map((s) => s.stage_id)}
        strategy={verticalListSortingStrategy}
      >
        <table className="min-w-full divide-y divide-gray-200 rounded-[16px] border border-[#F6F6F6] bg-white">
          <thead>
            <tr className="bg-[#F6F6F6]">
              <th className="w-8"></th>
              <th className="px-4 py-2 text-left text-sm font-bold">ID</th>
              <th className="px-4 py-2 text-left text-sm font-bold">Name</th>
              <th className="px-4 py-2 text-left text-sm font-bold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {stages.map((stage, idx) => (
              <SortableRow
                key={stage.stage_id}
                stage={stage}
                idx={idx}
                onEdit={onEdit}
                onRemove={onRemove}
              />
            ))}
          </tbody>
        </table>
      </SortableContext>
    </DndContext>
  );
}
