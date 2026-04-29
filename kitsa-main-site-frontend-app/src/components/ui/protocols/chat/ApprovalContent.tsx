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
} from "@/types/protocol-agent";

import TiptapEditor from "@/components/ui/protocols/chat/TiptapEditor";
import ApprovalStatusBadge from "@/components/ui/protocols/chat/ApprovalStatusBadge";
import ContentFeedback from "@/components/ui/protocols/chat/ContentFeedback";
import WorkflowStatus from "@/components/ui/protocols/chat/WorkflowStatus";

import { OAuthUser } from "@/types/auth";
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
  feedbackSaving: boolean;
  user: OAuthUser;
  orgUsers: ActiveOrgUser[];
  lockStage: () => Promise<void>;
  unlockStage: () => Promise<void>;
  updateContent: (content: string) => Promise<void>;
  advanceStage: (
    target_stage_id: number,
    action: string,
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
  /** When false, hides desktop split/expand controls (e.g. focused Review workspace). */
  showLayoutToggles?: boolean;
  comments: SectionComment[];
  selectedComment: SectionComment | null;
  /** Clear any selected comment & associated highlight when editor selection is cleared. */
  onClearSelectedComment: () => void;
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
  feedbackSaving,
  user,
  orgUsers,
  addFeedback,
  editFeedback,
  resolveFeedback,
  unresolveFeedback,
  deleteFeedback,
  lockStage,
  unlockStage,
  updateContent,
  advanceStage,
  stages,
  currentStage,
  setSelectedText,
  setSelectedRange,
  onExpand,
  onShowBoth,
  layoutMode,
  showLayoutToggles = true,
  selectedComment,
  comments,
  onClearSelectedComment,
}: ApprovalContentProps) {
  const [feedbackCollapsed, setFeedbackCollapsed] = useState(true);

  const [content, setContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [changed, setChanged] = useState(false);

  const activeFeedback = feedbackItems.filter((item) => !item.is_resolved);
  const resolvedFeedback = feedbackItems.filter((item) => item.is_resolved);

  useEffect(() => {
    setContent(sectionContent.content);
  }, [sectionContent]);

  useEffect(() => {
    setChanged(content !== sectionContent.content);
  }, [content, sectionContent]);

  return (
    <>
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between gap-2 p-3 bg-card border-b flex-shrink-0">
          <button
            onClick={() =>
              onOpenMobileMenu ? onOpenMobileMenu() : setMobileMenuOpen(true)
            }
            className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg"
            aria-label="Open menu"
          >
            <MenuOutlined className="text-xl" />
          </button>
          {isNarrowMobile && onSwitchToChat ? (
            <button
              onClick={onSwitchToChat}
              className="min-w-0 py-2 px-3 text-sm font-medium text-foreground hover:text-foreground hover:bg-muted rounded-lg border border-border"
            >
              Switch to Chat
            </button>
          ) : (
            <div className="w-10 flex-shrink-0" />
          )}
        </div>

        {/* Document Header */}
        <div className={`h-[65px] p-[13px] border-b bg-card flex-shrink-0`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex items-center gap-3 pr-3">
                {/* Layout controls */}
                {showLayoutToggles ? (
                  <div className="hidden lg:flex items-center gap-1">
                    {layoutMode === "both" && (
                      <button
                        onClick={onExpand}
                        className="text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg"
                        title="Expand Document"
                      >
                        <ExpandOutlined className="text-sm" />
                      </button>
                    )}
                    {layoutMode === "approvalOnly" && (
                      <button
                        onClick={onShowBoth}
                        className="hidden lg:flex p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors duration-200"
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
                ) : null}
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>Approval workflow</span>
                </div>
              </div>
            </div>

            <WorkflowStatus workflowStages={stages} />
          </div>
        </div>

        <div className="flex items-center justify-between p-2 px-4">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ApprovalStatusBadge
              isEditing={isEditing}
              saving={saving}
              changed={changed}
              setIsEditing={setIsEditing}
              sectionContent={sectionContent}
              content={content}
              setContent={setContent}
              lockStage={lockStage}
              unlockStage={unlockStage}
              updateContent={updateContent}
              advanceStage={advanceStage}
              user={user}
              currentStage={currentStage}
            />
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
        <div className="flex-1 p-6 overflow-y-auto bg-background min-h-0">
          <TiptapEditor
            value={content}
            onChange={setContent}
            readOnly={!isEditing || saving}
            setSelectedRange={setSelectedRange}
            setSelectedText={setSelectedText}
            selectedComment={selectedComment}
            onClearSelectedComment={onClearSelectedComment}
          />
        </div>

        {/* Feedback Section */}
        <ContentFeedback
          currentUser={user}
          feedbackCollapsed={feedbackCollapsed}
          setFeedbackCollapsed={setFeedbackCollapsed}
          activeFeedbackItems={activeFeedback}
          resolvedFeedbackItems={resolvedFeedback}
          feedbackSaving={feedbackSaving}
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
