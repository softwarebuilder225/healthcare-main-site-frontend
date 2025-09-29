"use client";
import React, { useEffect } from "react";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { PipelineStageDefinition } from "@/types/pipelines";

type Props = {
  stages: PipelineStageDefinition[];
  onEdit: (stage: PipelineStageDefinition) => void;
  onRemove: (stage: PipelineStageDefinition) => void;
};

function StageRow({
  stage,
  onEdit,
  onRemove,
}: {
  stage: PipelineStageDefinition;
  onEdit: (stage: PipelineStageDefinition) => void;
  onRemove: (stage: PipelineStageDefinition) => void;
}) {
  return (
    <tr className="hover:bg-gray-50">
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

export default function StageTable({ stages, onEdit, onRemove }: Props) {
  return (
    <table className="min-w-full divide-y divide-gray-200 rounded-[16px] border border-[#F6F6F6] bg-white">
      <thead>
        <tr className="bg-[#F6F6F6]">
          <th className="px-4 py-2 text-left text-sm font-bold">ID</th>
          <th className="px-4 py-2 text-left text-sm font-bold">Name</th>
          <th className="px-4 py-2 text-left text-sm font-bold">Actions</th>
        </tr>
      </thead>
      <tbody>
        {stages.map((stage) => (
          <StageRow
            key={stage.stage_id}
            stage={stage}
            onEdit={onEdit}
            onRemove={onRemove}
          />
        ))}
      </tbody>
    </table>
  );
}
