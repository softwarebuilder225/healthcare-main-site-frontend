import React, { useState } from "react";

import { WorkflowStage } from "@/types/protocol-agent";
import Autocomplete from "../../Autocomplete";
import { AutocompleteOption } from "@/types/pipelines";

interface WorkflowStageItemProps {
  stage: WorkflowStage;
  protocolMemberOptions: AutocompleteOption[];
}

export default function WorkflowStageItem({
  stage,
  protocolMemberOptions,
}: WorkflowStageItemProps) {
  const [selectedMembers, setSelectedMembers] = useState<AutocompleteOption[]>(
    stage.member_ids.map((id) => {
      const member = protocolMemberOptions.find(
        (option) => parseInt(option.value) === id
      );
      return member ? member : { value: id.toString(), label: `User ${id}` };
    })
  );

  const getStageTypeIcon = (stageType: string) => {
    switch (stageType) {
      case "author":
        return "✏️";
      case "review":
        return "👁️";
      case "approve":
        return "✅";
      default:
        return "⚙️";
    }
  };

  const getStageStatusBadge = (status: string) => {
    const statusClasses = {
      completed: "bg-green-100 text-green-800 border-green-200",
      pending_review: "bg-yellow-100 text-yellow-800 border-yellow-200",
      pending: "bg-gray-100 text-gray-800 border-gray-200",
      in_progress: "bg-blue-100 text-blue-800 border-blue-200",
    };

    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
          statusClasses[status as keyof typeof statusClasses] ||
          statusClasses.pending
        }`}
      >
        {status.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
      </span>
    );
  };

  return (
    <div className="relative">
      <div className="relative bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <div className="flex items-start gap-4">
          {/* Stage Icon */}
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-lg relative z-10">
              {getStageTypeIcon(stage.stage_type)}
            </div>
          </div>

          {/* Stage Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-lg font-medium text-gray-900">
                {stage.stage_name}
              </h3>
              <span className="text-sm text-gray-500">
                Step {stage.stage_order}
              </span>
              {getStageStatusBadge(stage.status)}
            </div>

            {stage.description && (
              <p className="text-sm text-gray-600 mb-4">{stage.description}</p>
            )}

            {/* Member Assignment */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Assigned Members
                {!stage.can_skip && (
                  <span className="text-red-500 ml-1">*</span>
                )}
              </label>
              <div className="max-w-md">
                <Autocomplete
                  options={protocolMemberOptions}
                  isMulti
                  value={selectedMembers}
                  onChange={setSelectedMembers}
                  placeholder="Select team members..."
                  className="w-full"
                />
              </div>

              {/* Stage Requirements */}
              <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-500">
                {stage.min_approvers > 0 && (
                  <span>Min approvers: {stage.min_approvers}</span>
                )}
                {stage.max_approvers > 0 && (
                  <span>Max approvers: {stage.max_approvers}</span>
                )}
                {stage.can_skip && (
                  <span className="text-yellow-600">Optional stage</span>
                )}
                {stage.user_is_assigned && (
                  <span className="text-green-600">You are assigned</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
