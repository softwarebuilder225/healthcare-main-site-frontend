import React from "react";

import {
  ProtocolSectionContent,
  WorkflowStage,
  WorkflowStageAction,
} from "@/types/protocol-agent";
import { CheckCircleOutlined, LockOutlined } from "@ant-design/icons";
import Button from "../../Button";
import { showSuccessToast, showErrorToast } from "../../Toast";
import { OAuthUser } from "@/types/auth";
import { ActiveOrgUser } from "@/types/user";

interface ApprovalStatusBadgeProps {
  sectionContent: ProtocolSectionContent;
  user: OAuthUser;
  orgUsers: ActiveOrgUser[];
  isEditing: boolean;
  changed: boolean;
  setIsEditing: (value: boolean) => void;
  content: string;
  saving: boolean;
  setContent: (value: string) => void;
  updateLockStatus: (action: string) => Promise<void>;
  updateContent: (content: string) => Promise<void>;
  updateWorkflowStatus: (
    action_type: string,
    action: WorkflowStageAction,
    comments: string | null
  ) => Promise<void>;
  stages: WorkflowStage[];
  currentStage: WorkflowStage;
}

export default function ApprovalStatusBadge({
  sectionContent,
  user,
  orgUsers,
  isEditing,
  changed,
  setIsEditing,
  content,
  saving,
  setContent,
  updateLockStatus,
  updateContent,
  updateWorkflowStatus,
  stages,
  currentStage,
}: ApprovalStatusBadgeProps) {
  const backwardAction: WorkflowStageAction | undefined =
    currentStage.workflow_actions?.backward_stage;
  const currentStageAction: WorkflowStageAction | undefined =
    currentStage.workflow_actions?.current_stage;
  const forwardAction: WorkflowStageAction | undefined =
    currentStage.workflow_actions?.forward_stage;

  const handleEditClick = () => {
    if (!currentStage.is_editable) {
      showErrorToast("Nobody can edit this content.");
      return;
    }

    if (currentStage.member_ids.includes(parseInt(user.id)) === false) {
      showErrorToast("You are not allowed to edit this content.");
      return;
    }

    if (sectionContent.is_locked) {
      if (sectionContent.locked_by === parseInt(user.id)) {
        // Already locked by current user and no need to change the lock status
        setIsEditing(true);
      } else {
        showErrorToast("This content is already locked by someone else.");
      }
    } else {
      updateLockStatus("lock");
    }
  };

  const handleFinishUpdate = () => {
    if (!currentStage.is_editable) {
      showErrorToast("No one can edit this content.");
      return;
    }

    if (currentStage.member_ids.includes(parseInt(user.id)) === false) {
      showErrorToast("You are not allowed to edit this content.");
      return;
    }

    if (sectionContent.is_locked) {
      if (sectionContent.locked_by === parseInt(user.id)) {
        updateLockStatus("unlock");
      } else {
        showErrorToast("You can't unlock this content.");
      }
    } else {
      showErrorToast("This content is not locked yet.");
    }
    setIsEditing(false);
  };

  const locker = orgUsers.find(
    (item) => item.user_id === sectionContent.locked_by
  );

  const getActionButtons = () => {
    if (currentStage.member_ids.includes(parseInt(user.id))) {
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
              <>
                {sectionContent.is_locked ? (
                  <Button
                    variant="quaternary"
                    size="small"
                    disabled={saving}
                    onClick={handleFinishUpdate}
                    title={"Finish Editing"}
                  />
                ) : (
                  <Button
                    size="small"
                    variant="quaternary"
                    title="Edit"
                    disabled={saving}
                    onClick={handleEditClick}
                  />
                )}
              </>
            )}
            {!sectionContent.is_locked && (
              <>
                {backwardAction && (
                  <Button
                    variant="quaternary"
                    size="small"
                    disabled={saving}
                    onClick={() =>
                      updateWorkflowStatus("backward_stage", backwardAction, "")
                    }
                    title={backwardAction.label}
                  />
                )}
                {currentStageAction && (
                  <Button
                    variant="quaternary"
                    size="small"
                    disabled={saving}
                    onClick={() =>
                      updateWorkflowStatus(
                        "current_stage",
                        currentStageAction,
                        ""
                      )
                    }
                    title={currentStageAction.label}
                  />
                )}
                {forwardAction && (
                  <Button
                    variant="quaternary"
                    size="small"
                    disabled={saving}
                    onClick={() =>
                      updateWorkflowStatus("forward_stage", forwardAction, "")
                    }
                    title={forwardAction.label}
                  />
                )}
              </>
            )}
          </>
        );
      }
    } else {
      return null;
    }
  };

  switch (sectionContent.status) {
    case "approved":
      return (
        <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2">
          <CheckCircleOutlined className="text-sm" />
          Approved
        </span>
      );
    case "revision_requested":
      return (
        <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
          Returned by Reviewer
        </span>
      );
    default:
      if (
        sectionContent.is_locked &&
        sectionContent.locked_by !== parseInt(user.id)
      ) {
        return (
          <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2">
            <LockOutlined className="text-sm" />
            Locked{locker && ` by ${locker.name}(${locker.role})}`}
          </span>
        );
      }
      return <div className="flex gap-2">{getActionButtons()}</div>;
  }
}
