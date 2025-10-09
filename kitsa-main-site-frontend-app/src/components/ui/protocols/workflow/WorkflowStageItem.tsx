import React, { useState, useEffect } from "react";

import { WorkflowStage } from "@/types/protocol-agent";
import Autocomplete from "../../Autocomplete";
import { AutocompleteOption } from "@/types/pipelines";
import ConfirmModal from "../../ConfirmModal";
import { LoadingOutlined } from "@ant-design/icons";

interface WorkflowStageItemProps {
  stage: WorkflowStage;
  saving: boolean;
  protocolMemberOptions: AutocompleteOption[];
  onChangeMembers: (
    stageId: number,
    selectedMembers: AutocompleteOption[]
  ) => void;
  onChangeIsEditable: (stageId: number, editable: boolean) => Promise<void>;
}

export default function WorkflowStageItem({
  stage,
  saving,
  protocolMemberOptions,
  onChangeMembers,
  onChangeIsEditable,
}: WorkflowStageItemProps) {
  const [selectedMembers, setSelectedMembers] = useState<AutocompleteOption[]>(
    []
  );
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Initialize selectedMembers when stage or protocolMemberOptions change
  useEffect(() => {
    const members = stage.member_ids.map((id) => {
      const member = protocolMemberOptions.find(
        (option) => parseInt(option.value) === id
      );
      return member ? member : { value: id.toString(), label: `User ${id}` };
    });
    setSelectedMembers(members);
  }, [stage.member_ids, protocolMemberOptions]);

  const handleMemberChange = (newSelectedMembers: AutocompleteOption[]) => {
    setSelectedMembers(newSelectedMembers);
    onChangeMembers(stage.workflow_stage_id, newSelectedMembers);
  };

  const handleIsEditableChange = async () => {
    await onChangeIsEditable(stage.workflow_stage_id, !stage.is_editable);
    setShowConfirmModal(false);
  };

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

  const getStageTypeColor = (stageType: string) => {
    switch (stageType) {
      case "author":
        return "bg-purple-100 border-purple-200 text-purple-600";
      case "review":
        return "bg-blue-100 border-blue-200 text-blue-600";
      case "approve":
        return "bg-green-100 border-green-200 text-green-600";
      default:
        return "bg-gray-100 border-gray-200 text-gray-600";
    }
  };

  return (
    <div className="relative h-full">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 h-full flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-start gap-3">
            {/* Stage Icon */}
            <div className="flex-shrink-0">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center text-lg border-2 ${getStageTypeColor(
                  stage.stage_type
                )}`}
              >
                {getStageTypeIcon(stage.stage_type)}
              </div>
            </div>

            {/* Stage Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-semibold text-gray-900 truncate">
                  {stage.stage_name}
                </h3>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  Step {stage.stage_order}
                </span>
              </div>
              {getStageStatusBadge(stage.status)}
            </div>
          </div>

          {stage.description && (
            <p className="text-sm text-gray-600 mt-3 leading-relaxed">
              {stage.description}
            </p>
          )}
        </div>

        {/* Content */}
        <div className="p-4 flex-1 flex flex-col">
          {/* Editable Control */}
          <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700">
                  Stage Editable
                </label>
                <span className="text-xs text-gray-500">
                  {stage.is_editable ? "(Users can edit)" : "(Locked)"}
                </span>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                role="switch"
                aria-checked={stage.is_editable}
                onClick={() => setShowConfirmModal(true)}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  stage.is_editable ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    stage.is_editable ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Member Assignment */}
          <div className="space-y-3 flex-1">
            <div className="flex items-center gap-2">
              <label className="block text-sm font-medium text-gray-700">
                Assigned Members
              </label>
              {!stage.can_skip && (
                <span className="text-red-500 text-sm">*</span>
              )}
              <span className="text-xs text-gray-400">
                ({selectedMembers.length} selected)
              </span>
            </div>

            <div>
              <Autocomplete
                options={protocolMemberOptions}
                isMulti
                value={selectedMembers}
                onChange={handleMemberChange}
                placeholder="Select team members..."
                className="w-full"
              />
            </div>
          </div>

          {/* Stage Requirements */}
          <div className="mt-4 pt-3 border-t border-gray-100">
            <div className="flex flex-wrap gap-3 text-xs">
              {stage.min_approvers > 0 && (
                <span className="inline-flex items-center px-2 py-1 bg-blue-50 text-blue-700 rounded-md border border-blue-200">
                  Min: {stage.min_approvers}
                </span>
              )}
              {stage.max_approvers > 0 && (
                <span className="inline-flex items-center px-2 py-1 bg-orange-50 text-orange-700 rounded-md border border-orange-200">
                  Max: {stage.max_approvers}
                </span>
              )}
              {stage.can_skip && (
                <span className="inline-flex items-center px-2 py-1 bg-yellow-50 text-yellow-700 rounded-md border border-yellow-200">
                  Optional
                </span>
              )}
              {stage.user_is_assigned && (
                <span className="inline-flex items-center px-2 py-1 bg-green-50 text-green-700 rounded-md border border-green-200">
                  You're assigned
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        loading={saving}
        description={`Are you sure to change editable of ${stage.stage_name} stage?`}
        onConfirm={handleIsEditableChange}
        confirmLoadingStartIcon={<LoadingOutlined />}
      />
    </div>
  );
}
