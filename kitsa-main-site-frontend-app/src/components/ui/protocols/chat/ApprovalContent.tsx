import React, { useState, useEffect } from "react";

import { MenuOutlined, WarningOutlined } from "@ant-design/icons";
import {
  ProtocolSection,
  ProtocolSectionContent,
  WorkflowStage,
  SectionComment,
} from "@/types/protocol-agent";
import { Range } from "react-quill";

import Button from "../../Button";
import RichTextEditor from "./RichTextEditor";
import ApprovalStatusBadge from "./ApprovalStatusBadge";
import ContentFeedback from "./ContentFeedback";
import { OAuthUser } from "@/types/auth";

interface ApprovalContentProps {
  setMobileMenuOpen: (value: boolean) => void;
  section: ProtocolSection;
  sectionContent: ProtocolSectionContent;
  feedbackItems: SectionComment[];
  saving: boolean;
  showChatBox: () => void;
  user: OAuthUser;
  updateLockStatus: (action: string) => Promise<void>;
  updateContent: (content: string) => Promise<void>;
  updateWorkflowStatus: (
    action: string,
    comments: string | null
  ) => Promise<void>;
  addFeedback: (feedback: string) => Promise<void>;
  editFeedback: (commentId: number, feedback: string) => Promise<void>;
  resolveFeedback: (commentId: number) => Promise<void>;
  deleteFeedback: (commentId: number) => Promise<void>;
  stages: WorkflowStage[];
  currentStage: WorkflowStage;
  setSelectedText: (value: string) => void;
  setSelectedRange: (value: Range) => void;
}

export default function ApprovalContent({
  setMobileMenuOpen,
  section,
  sectionContent,
  feedbackItems,
  saving,
  showChatBox,
  user,
  addFeedback,
  editFeedback,
  resolveFeedback,
  deleteFeedback,
  updateLockStatus,
  updateContent,
  updateWorkflowStatus,
  stages,
  currentStage,
  setSelectedText,
  setSelectedRange,
}: ApprovalContentProps) {
  const [feedbackCollapsed, setFeedbackCollapsed] = useState(false);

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
        <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b flex-shrink-0">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <MenuOutlined className="text-xl" />
          </button>
          <div className="w-10" />
        </div>

        {/* Document Header */}
        <div className="p-4 border-b bg-white flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <button
                onClick={showChatBox}
                className="rounded-lg transition-colors duration-200 text-blue-500 hover:text-blue-600 hover:bg-blue-50"
                title="Show AI Assistant"
              >
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 32 32"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect width="32" height="32" rx="6.4" fill="#F0F7FF" />
                  <path
                    d="M15.9993 11.0003V7.66699H12.666M18.4993 15.167V16.8337M7.66602 16.0003H9.33268M22.666 16.0003H24.3327M13.4993 15.167V16.8337M22.666 19.3337C22.666 19.7757 22.4904 20.1996 22.1779 20.5122C21.8653 20.8247 21.4414 21.0003 20.9993 21.0003H13.356C12.914 21.0004 12.4902 21.1761 12.1777 21.4887L10.3427 23.3237C10.2599 23.4064 10.1545 23.4627 10.0398 23.4856C9.92499 23.5084 9.80604 23.4967 9.69794 23.4519C9.58983 23.4071 9.49743 23.3313 9.43242 23.234C9.36741 23.1367 9.3327 23.0223 9.33268 22.9053V12.667C9.33268 12.225 9.50828 11.801 9.82084 11.4885C10.1334 11.1759 10.5573 11.0003 10.9993 11.0003H20.9993C21.4414 11.0003 21.8653 11.1759 22.1779 11.4885C22.4904 11.801 22.666 12.225 22.666 12.667V19.3337Z"
                    stroke="#0057C2"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <span>{sectionContent?.version_name}</span>
              <span>•</span>
              <span>{sectionContent?.updated_at}</span>
              {sectionContent?.is_locked &&
                sectionContent.locked_by === parseInt(user.id) && (
                  <span className="text-yellow-500">
                    {isEditing ? "Editing" : "Locked by you"}
                  </span>
                )}
              {sectionContent && sectionContent.status === "approved" && (
                <>
                  <span>•</span>
                  <span className="text-green-600 font-medium">Read Only</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-3">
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
                  stages={stages}
                  currentStage={currentStage}
                />
              )}
            </div>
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
          <RichTextEditor
            value={content}
            onChange={setContent}
            readOnly={!isEditing}
            setSelectedRange={setSelectedRange}
            setSelectedText={setSelectedText}
          />
        </div>

        {/* Feedback Section */}
        <ContentFeedback
          feedbackCollapsed={feedbackCollapsed}
          setFeedbackCollapsed={setFeedbackCollapsed}
          activeFeedbackItems={activeFeedback}
          resolvedFeedbackItems={resolvedFeedback}
          saving={saving}
          addFeedback={addFeedback}
          editFeedback={editFeedback}
          resolveFeedback={resolveFeedback}
          deleteFeedback={deleteFeedback}
        />
      </div>
    </>
  );
}
