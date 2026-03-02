import React, { useState, useEffect } from "react";

import {
  MenuOutlined,
  WarningOutlined,
  ExpandOutlined,
} from "@ant-design/icons";
import {
  ProtocolSection,
  ProtocolSectionContent,
  WorkflowStage,
  SectionComment,
  WorkflowStageAction,
} from "@/types/protocol-agent";

import Button from "../../Button";
import TiptapEditor from "./TiptapEditor";
import ApprovalStatusBadge from "./ApprovalStatusBadge";
import ContentFeedback from "./ContentFeedback";
import { OAuthUser } from "@/types/auth";
import WorkflowStatus from "./WorkflowStatus";
import { ActiveOrgUser } from "@/types/user";

type LayoutMode = "both" | "chatOnly" | "approvalOnly";

interface ApprovalContentProps {
  setMobileMenuOpen: (value: boolean) => void;
  /** When hamburger is clicked, open right sidebar (optional, for <1024px) */
  onOpenMobileMenu?: () => void;
  /** When true (<768px), show single-section view and "Chat" switch */
  isNarrowMobile?: boolean;
  mobileActiveSection?: "chat" | "approval";
  onSwitchToChat?: () => void;
  section: ProtocolSection;
  sectionContent: ProtocolSectionContent;
  feedbackItems: SectionComment[];
  saving: boolean;
  user: OAuthUser;
  orgUsers: ActiveOrgUser[];
  updateLockStatus: (action: string) => Promise<void>;
  updateContent: (content: string) => Promise<void>;
  updateWorkflowStatus: (
    action_type: string,
    action: WorkflowStageAction,
    comments: string | null
  ) => Promise<void>;
  addFeedback: (feedback: string) => Promise<void>;
  editFeedback: (commentId: number, feedback: string) => Promise<void>;
  resolveFeedback: (comment_id: number) => Promise<void>;
  unresolveFeedback: (comment_id: number) => Promise<void>;
  deleteFeedback: (comment_id: number) => Promise<void>;
  stages: WorkflowStage[];
  currentStage: WorkflowStage;
  setSelectedText: (value: string) => void;
  setSelectedRange: (value: any) => void;
  onExpand: () => void;
  onShowBoth: () => void;
  layoutMode: LayoutMode;
  comments: SectionComment[];
  selectedComment: SectionComment | null;
}

export default function ApprovalContent({
  setMobileMenuOpen,
  onOpenMobileMenu,
  isNarrowMobile = false,
  mobileActiveSection = "approval",
  onSwitchToChat,
  section,
  sectionContent,
  feedbackItems,
  saving,
  user,
  orgUsers,
  addFeedback,
  editFeedback,
  resolveFeedback,
  unresolveFeedback,
  deleteFeedback,
  updateLockStatus,
  updateContent,
  updateWorkflowStatus,
  stages,
  currentStage,
  setSelectedText,
  setSelectedRange,
  onExpand,
  onShowBoth,
  layoutMode,
  selectedComment,
  comments,
}: ApprovalContentProps) {
  const [feedbackCollapsed, setFeedbackCollapsed] = useState(true);

  const [content, setContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [changed, setChanged] = useState(false);

  const activeFeedback = feedbackItems.filter((item) => !item.is_resolved);
  const resolvedFeedback = feedbackItems.filter((item) => item.is_resolved);

  useEffect(() => {
    setContent(sectionContent.content);
  }, [sectionContent]);

  useEffect(() => {
    if (
      currentStage.is_editable &&
      sectionContent.is_locked &&
      sectionContent.locked_by === parseInt(user.id)
    ) {
      setIsEditing(true);
    }
  }, [sectionContent, currentStage, user]);

  useEffect(() => {
    setChanged(content !== sectionContent.content);
  }, [content, sectionContent]);

  return (
    <>
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between gap-2 p-4 bg-white border-b flex-shrink-0">
          <button
            onClick={() =>
              onOpenMobileMenu ? onOpenMobileMenu() : setMobileMenuOpen(true)
            }
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            aria-label="Open menu"
          >
            <MenuOutlined className="text-xl" />
          </button>
          {isNarrowMobile && onSwitchToChat ? (
            <button
              onClick={onSwitchToChat}
              className="min-w-0 py-2 px-3 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg border border-gray-200"
            >
              Switch to Chat
            </button>
          ) : (
            <div className="w-10 flex-shrink-0" />
          )}
        </div>

        {/* Document Header */}
        <div className={`h-[65px] p-[13px] border-b bg-white flex-shrink-0`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex items-center gap-3 pr-3">
                {/* Layout controls */}
                <div className="hidden lg:flex items-center gap-1">
                  {layoutMode === "both" && (
                    <button
                      onClick={onExpand}
                      className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                      title="Expand Document"
                    >
                      <ExpandOutlined className="text-sm" />
                    </button>
                  )}
                  {layoutMode === "approvalOnly" && (
                    <button
                      onClick={onShowBoth}
                      className="hidden lg:flex p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors duration-200"
                      title="Show AI Assistant"
                    >
                      <svg
                        className="transform rotate-180"
                        width="16"
                        height="16"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                      >
                        <path d="M13 4l-6 6 6 6" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>Approval workflow</span>
                </div>
              </div>
            </div>

            <WorkflowStatus workflowStages={stages} />
          </div>
        </div>

        <div className="flex items-center justify-between p-2 px-4">
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>{sectionContent?.version_name}</span>
              <span>•</span>
              <span>{sectionContent?.updated_at}</span>
              {sectionContent?.is_locked &&
                sectionContent.locked_by === parseInt(user.id) && (
                  <>
                    <span>•</span>
                    <span className="text-yellow-500">
                      {isEditing ? "Editing" : "Locked by you"}
                    </span>
                  </>
                )}
              {sectionContent && sectionContent.status === "approved" && (
                <>
                  <span>•</span>
                  <span className="text-green-600 font-medium">Read Only</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Approval Status Controls */}
            {sectionContent.status === "revision_requested" ? (
              <div className="flex gap-2">
                <Button variant="secondary" title="Return to Author" />
                <Button variant="primary" title="Send for Approval" />
              </div>
            ) : (
              <ApprovalStatusBadge
                isEditing={isEditing}
                saving={saving}
                changed={changed}
                setIsEditing={setIsEditing}
                sectionContent={sectionContent}
                content={content}
                setContent={setContent}
                updateLockStatus={updateLockStatus}
                updateContent={updateContent}
                updateWorkflowStatus={updateWorkflowStatus}
                user={user}
                orgUsers={orgUsers}
                stages={stages}
                currentStage={currentStage}
              />
            )}
          </div>
        </div>

        {/* Warning Banner for Returned Status */}
        {section && section.status === "revision_requested" && (
          <div className="mx-6 mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3 flex-shrink-0">
            <WarningOutlined className="text-yellow-600 mt-0.5" />
            <div>
              <p className="text-yellow-800 font-medium">
                Returned by Reviewer
              </p>
              <p className="text-yellow-700 text-sm mt-1">
                Note: The exercise prescription section needs more specific
                guidelines for high-risk patients. Please revise the intensity
                ranges and add more detailed monitoring requirements.
              </p>
            </div>
          </div>
        )}

        {/* Document Content */}
        <div className="flex-1 p-6 overflow-y-auto bg-gray-50 min-h-0">
          <TiptapEditor
            value={content}
            onChange={setContent}
            readOnly={!isEditing || saving}
            setSelectedRange={setSelectedRange}
            setSelectedText={setSelectedText}
            selectedComment={selectedComment}
          />
        </div>

        {/* Feedback Section */}
        <ContentFeedback
          currentUser={user}
          feedbackCollapsed={feedbackCollapsed}
          setFeedbackCollapsed={setFeedbackCollapsed}
          activeFeedbackItems={activeFeedback}
          resolvedFeedbackItems={resolvedFeedback}
          saving={saving}
          addFeedback={addFeedback}
          editFeedback={editFeedback}
          unresolveFeedback={unresolveFeedback}
          resolveFeedback={resolveFeedback}
          deleteFeedback={deleteFeedback}
        />
      </div>
    </>
  );
}
