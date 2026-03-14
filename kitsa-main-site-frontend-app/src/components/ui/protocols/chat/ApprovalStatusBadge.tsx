import React, { useState } from "react";

import Button from "@/components/ui/Button";
import { OAuthUser } from "@/types/auth";

import {
  ProtocolSectionContent,
  WorkflowStage,
  WorkflowStageAction,
} from "@/types/protocol-agent";
import { LockOutlined } from "@ant-design/icons";
import { showErrorToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";

interface ApprovalStatusBadgeProps {
  sectionContent: ProtocolSectionContent;
  user: OAuthUser;
  isEditing: boolean;
  changed: boolean;
  setIsEditing: (value: boolean) => void;
  content: string;
  saving: boolean;
  setContent: (value: string) => void;
  lockStage: () => Promise<void>;
  unlockStage: () => Promise<void>;
  updateContent: (content: string) => Promise<void>;
  advanceStage: (
    target_stage_id: number,
    action: string,
    comments: string | null
  ) => Promise<void>;
  currentStage: WorkflowStage;
}

export default function ApprovalStatusBadge({
  sectionContent,
  user,
  isEditing,
  changed,
  setIsEditing,
  content,
  saving,
  setContent,
  lockStage,
  unlockStage,
  updateContent,
  advanceStage,
  currentStage,
}: ApprovalStatusBadgeProps) {
  const workflowActions = currentStage.workflow_actions ?? [];

  const currentUserId = parseInt(user.id);
  const isLocked = currentStage.is_locked;
  const isLockedByCurrentUser =
    isLocked && currentStage.locked_by === currentUserId;
  const isLockedByOtherUser =
    isLocked && currentStage.locked_by !== currentUserId;

  const [isLockingStage, setIsLockingStage] = useState(false);
  const [isUnlockingStage, setIsUnlockingStage] = useState(false);
  const [advancingStageId, setAdvancingStageId] = useState<number | null>(null);

  const handleEditClick = async () => {
    if (
      !currentStage.members.find(
        (member: any) => member.user_id === currentUserId
      )
    ) {
      showErrorToast("You are not allowed to edit this content.");
      return;
    }

    setIsLockingStage(true);
    try {
      await lockStage();
      // After locking, enter editing mode
      setIsEditing(true);
    } finally {
      setIsLockingStage(false);
    }
  };

  const handleFinishUpdate = async () => {
    if (
      !currentStage.members.find(
        (member: any) => member.user_id === currentUserId
      )
    ) {
      showErrorToast("You are not allowed to edit this content.");
      return;
    }

    setIsUnlockingStage(true);
    try {
      await unlockStage();
    } finally {
      setIsUnlockingStage(false);
      // Leaving editing mode when stage is unlocked
      setIsEditing(false);
    }
  };

  const handleUpdateContent = async () => {
    if (!sectionContent || !currentStage?.stage_id) return;
    await updateContent(content);
    // After saving, keep lock but switch to non-editing state
    setIsEditing(false);
  };

  const handleAdvanceStage = async (item: WorkflowStageAction) => {
    if (!item.stage_id) return;
    if (isLocked) return;
    setAdvancingStageId(item.stage_id);
    try {
      await advanceStage(item.stage_id, item.action_label, "");
    } finally {
      setAdvancingStageId(null);
    }
  };

  const getActionButtons = () => {
    // When current user has the lock and is editing, show Cancel / Save
    if (currentStage.is_editable && isLockedByCurrentUser && isEditing) {
      return (
        <>
          <Button
            variant="quaternary"
            title="Cancel"
            size="small"
            disabled={saving}
            onClick={() => {
              setContent(sectionContent.content);
              // Keep the lock, but exit editing mode
              setIsEditing(false);
            }}
          />
          <Button
            variant="quaternary"
            title="Save Changes"
            size="small"
            disabled={saving || !changed}
            endIcon={
              saving ? (
                <Spin size="small" color="#1677ff" />
              ) : undefined
            }
            onClick={handleUpdateContent}
          />
        </>
      );
    } else {
      return (
        <>
          {currentStage.is_editable && (
            <>
              {!isLocked && (
                <Button
                  size="small"
                  variant="quaternary"
                  title="Edit"
                  disabled={isLockingStage || advancingStageId !== null}
                  onClick={handleEditClick}
                  endIcon={
                    isLockingStage ? (
                      <Spin size="small" color="#1677ff" />
                    ) : undefined
                  }
                />
              )}
              {isLockedByCurrentUser && !isEditing && (
                <Button
                  variant="quaternary"
                  size="small"
                  disabled={isUnlockingStage || advancingStageId !== null}
                  onClick={handleFinishUpdate}
                  title={"Finish Editing"}
                  endIcon={
                    isUnlockingStage ? (
                      <Spin size="small" color="#1677ff" />
                    ) : undefined
                  }
                />
              )}
            </>
          )}
          {workflowActions.map((item: WorkflowStageAction) => (
            <Button
              key={item.stage_id}
              variant="quaternary"
              size="small"
              disabled={
                // Cannot advance when stage is locked at all
                isLocked ||
                advancingStageId !== null ||
                isLockingStage ||
                isUnlockingStage
              }
              endIcon={
                advancingStageId === item.stage_id ? (
                  <Spin size="small" color="#1677ff" />
                ) : undefined
              }
              onClick={() => handleAdvanceStage(item)}
              title={item.action_label}
            />
          ))}
        </>
      );
    }
  };

  return (
    <div className="flex gap-2 items-center">
      {isLockedByOtherUser && (
        <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2">
          <LockOutlined className="text-sm" />
          Locked
        </span>
      )}
      {getActionButtons()}
    </div>
  );
}
