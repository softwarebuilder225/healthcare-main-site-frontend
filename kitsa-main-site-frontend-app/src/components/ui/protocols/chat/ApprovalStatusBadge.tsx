import React, { useState } from "react";

import Button from "@/components/ui/Button";
import { OAuthUser } from "@/types/auth";
import { ActiveOrgUser } from "@/types/user";
import {
  ProtocolSectionContent,
  WorkflowStage,
  WorkflowStageAction,
} from "@/types/protocol-agent";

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
  const workflowActions = currentStage.workflow_actions;

  const [isLockingStage, setIsLockingStage] = useState(false);
  const [isUnlockingStage, setIsUnlockingStage] = useState(false);
  const [isAdvancingStage, setIsAdvancingStage] = useState(false);

  const handleEditClick = async () => {
    if (!currentStage.members.find((member: any) => member.user_id === parseInt(user.id))) {
      console.error("You are not allowed to edit this content.");
      return;
    }

    setIsLockingStage(true);
    await lockStage();
    setIsLockingStage(false);
  };

  const handleFinishUpdate = async () => {
    if (!currentStage.members.find((member: any) => member.user_id === parseInt(user.id))) {
      console.error("You are not allowed to edit this content.");
      return;
    }

    setIsUnlockingStage(true);
    await unlockStage();
    setIsUnlockingStage(false);
  };

  const handleAdvanceStage = async (item: WorkflowStageAction) => {
    setIsAdvancingStage(true);
    await advanceStage(item.stage_id, item.action_label, "");
    setIsAdvancingStage(false);
  }

  const getActionButtons = () => {
    if (isEditing && changed) {
      return (
        <>
          <Button
            variant="quaternary"
            title="Cancel"
            size="small"
            disabled={saving}
            onClick={() => {
              setContent(sectionContent.content);
            }}
          />
          <Button
            variant="quaternary"
            title="Save Changes"
            size="small"
            disabled={saving}
            onClick={() => {
              updateContent(content);
            }}
          />
        </>
      );
    } else {
      return (
        <>
          {currentStage.is_editable && (
            <Button
              size="small"
              variant="quaternary"
              title="Edit"
              disabled={isAdvancingStage || isLockingStage}
              onClick={handleEditClick}
            />
          )}
          {workflowActions.map((item: WorkflowStageAction) => (
            <Button
              key={item.stage_id}
              variant="quaternary"
              size="small"
              disabled={isAdvancingStage || isLockingStage}
              onClick={() => handleAdvanceStage(item)}
              title={item.action_label}
            />
          ))}
        </>
      );
    }
  };

  return (
    <div className="flex gap-2">{getActionButtons()}</div>
  )
}
