import React, { useState } from "react";
import {
  MessageOutlined,
  ClockCircleOutlined,
  LoadingOutlined,
} from "@ant-design/icons";

import Button from "@/components/ui/Button";
import CommentItem from "@/components/ui/protocols/chat/CommentItem";
import ActivityItem from "@/components/ui/protocols/chat/ActivityItem";

import { SectionComment, WorkflowActivity } from "@/types/protocol-agent";

type LayoutMode = "both" | "chatOnly" | "approvalOnly";

interface ChatRightSidebarProps {
  rightSidebarCollapsed: boolean;
  setRightSidebarCollapsed: (value: boolean) => void;
  /** When true and mobileSidebarTarget === "right", show as overlay on mobile */
  mobileMenuOpen?: boolean;
  mobileSidebarTarget?: "left" | "right" | null;
  onCloseMobileMenu?: () => void;
  comments: SectionComment[];
  selectedComment: SectionComment | null;
  setSelectedComment: (item: SectionComment) => void;
  activities: WorkflowActivity[];
  onShowActivityDetails: (activity: WorkflowActivity) => void;
  onAddComment: (comment: string) => Promise<void>;
  onDeleteComment: (commentId: number) => Promise<void>;
  onResolveComment: (commentId: number) => Promise<void>;
  onUnresolveComment: (comment_id: number) => Promise<void>;
  onReplyComment: (commentId: number, comment: string) => Promise<void>;
  replyToComment: number | null;
  setReplyToComment: (id: number | null) => void;
  selectedText: string;
  saving: boolean;
  currentUser: any;
  loading?: boolean;
  layoutMode?: LayoutMode;
  showApprovalContent?: () => void;
  /** Clear selection in the document (selected text, range, and selected comment). */
  onClearSelection: () => void;
}

export default function ChatRightSideBar({
  rightSidebarCollapsed,
  setRightSidebarCollapsed,
  mobileMenuOpen = false,
  mobileSidebarTarget = null,
  onCloseMobileMenu,
  comments,
  selectedComment,
  setSelectedComment,
  activities,
  onShowActivityDetails,
  onAddComment,
  onDeleteComment,
  onResolveComment,
  onUnresolveComment,
  onReplyComment,
  replyToComment,
  setReplyToComment,
  selectedText,
  saving,
  currentUser,
  loading = false,
  layoutMode = "both",
  showApprovalContent,
  onClearSelection,
}: ChatRightSidebarProps) {

  if (!comments) return null;

  const [activeTab, setActiveTab] = useState<"comments" | "activity">(
    "comments"
  );
  const [replyText, setReplyText] = useState("");
  const [newComment, setNewComment] = useState("");

  const handleReply = (commentId: number) => {
    if (!replyText.trim()) return;

    onReplyComment(commentId, replyText).then((response) => {
      console.log(response);
      setReplyText("");
      setReplyToComment(null);
    });
  };

  const handleClearSelection = () => {
    setNewComment("");
    // Also clear the document selection and any active comment highlight in the parent.
    onClearSelection();
  };

  // Handle click on collapsed sidebar - if chatOnly mode, show approval content instead
  const handleCollapsedClick = () => {
    if (layoutMode === "chatOnly" && showApprovalContent) {
      showApprovalContent();
    } else {
      setRightSidebarCollapsed(false);
    }
  };

  // Handle click on expand button in collapsed header - if chatOnly mode, show approval content instead
  const handleExpandButtonClick = () => {
    if (layoutMode === "chatOnly" && showApprovalContent) {
      showApprovalContent();
    } else {
      setRightSidebarCollapsed(!rightSidebarCollapsed);
    }
  };

  const showAsMobileOverlay =
    mobileMenuOpen && mobileSidebarTarget === "right";
  return (
    <div
      className={`bg-white border-l border-gray-200 transition-transform duration-300 ease-in-out ${rightSidebarCollapsed ? "w-16" : "w-96"
        } fixed right-0 inset-y-0 z-50 lg:z-auto transform lg:relative lg:translate-x-0 ${showAsMobileOverlay ? "translate-x-0" : "translate-x-full"
        } ${showAsMobileOverlay
          ? "pointer-events-auto"
          : "pointer-events-none lg:pointer-events-auto"
        } block`}
    >
      <div className="flex flex-col h-full">
        {/* Sidebar Header */}
        {rightSidebarCollapsed ? (
          <div
            className={`h-[65px] flex flex-col items-center p-4 border-b border-gray-200`}
          >
            <div className="w-8 h-8 bg-[#F0F7FF] rounded-lg flex items-center justify-center">
              <button
                onClick={handleExpandButtonClick}
                className="py-3 px-[18px] rounded-lg transition-colors duration-200 text-blue-500 hover:text-blue-600 hover:bg-blue-50"
                title={
                  layoutMode === "chatOnly"
                    ? "Show approval content"
                    : "Expand comments"
                }
              >
                <MessageOutlined className="text-sm" />
              </button>
            </div>
          </div>
        ) : (
          <div
            className={`flex items-center justify-between p-[13px] border-b border-gray-200`}
          >
            <button
              onClick={() => setRightSidebarCollapsed(!rightSidebarCollapsed)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors duration-200"
              title="Collapse comments"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                {/* chevron-right */}
                <path d="M7 4l6 6-6 6" />
              </svg>
            </button>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveTab("comments")}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${activeTab === "comments"
                  ? "bg-blue-50 text-blue-600 border border-blue-200"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}
              >
                <MessageOutlined className="text-sm" />
                Comments
              </button>
              <button
                onClick={() => setActiveTab("activity")}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${activeTab === "activity"
                  ? "bg-blue-50 text-blue-600 border border-blue-200"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}
              >
                <ClockCircleOutlined className="text-sm" />
                Activity
              </button>
            </div>
          </div>
        )}

        {/* Collapsed State */}
        {rightSidebarCollapsed ? (
          <div
            className="hidden lg:flex flex-col items-center py-6 space-y-4 flex-1 overflow-y-auto cursor-pointer"
            onClick={handleCollapsedClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                handleCollapsedClick();
              }
            }}
          >
            {comments.length > 0 && (
              <div className="relative">
                <div className="w-2 h-2 bg-blue-500 rounded-full mb-1"></div>
                <div className="text-xs text-gray-500 font-medium">
                  {comments.length}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {activeTab === "comments" ? (
              <>
                {/* Comments Section */}
                <div className="p-3">
                  {loading ? (
                    <div className="text-center py-16">
                      {rightSidebarCollapsed ? (
                        <>
                          <LoadingOutlined className="text-xl text-gray-400 mb-3 animate-spin" />
                          <p className="text-gray-500 text-[10px]">
                            Loading...
                          </p>
                        </>
                      ) : (
                        <>
                          <LoadingOutlined className="text-2xl text-gray-400 mb-3 animate-spin" />
                          <p className="text-gray-500 text-sm">
                            Loading comments...
                          </p>
                          <p className="text-gray-400 text-xs">Please wait</p>
                        </>
                      )}
                    </div>
                  ) : comments.length === 0 ? (
                    <div className="text-center py-16"></div>
                  ) : (
                    <div className="space-y-6">
                      {comments
                        .filter((comment) => !comment.is_deleted)
                        .map((comment) => (
                          <CommentItem
                            key={comment.id}
                            comment={comment}
                            handleReply={handleReply}
                            onDeleteComment={onDeleteComment}
                            onResolveComment={onResolveComment}
                            onUnresolveComment={onUnresolveComment}
                            replyText={replyText}
                            saving={saving}
                            setReplyText={setReplyText}
                            replyToComment={replyToComment}
                            setReplyToComment={setReplyToComment}
                            selectedCommentId={selectedComment?.id}
                            onSelectComment={(item: SectionComment) => {
                              setSelectedComment(item);
                            }}
                          />
                        ))}
                    </div>
                  )}
                </div>

                {/* Add Comment Section */}
                {!loading && selectedText && (
                  <div className="border-t border-gray-200 p-6 bg-gray-50">
                    <div className="space-y-4">
                      <div>
                        <div className="text-sm font-medium text-gray-700 mb-2">
                          Selected text
                        </div>
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-2">
                          <div className="text-sm text-gray-800 italic">
                            "{selectedText}"
                          </div>
                        </div>
                      </div>
                      <div>
                        <textarea
                          value={newComment}
                          readOnly={saving}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="Add your comment..."
                          className="w-full h-24 p-3 border border-gray-300 rounded-xl resize-none text-sm placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        />
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button
                          variant="quaternary"
                          title="Cancel"
                          disabled={saving}
                          onClick={handleClearSelection}
                        />
                        <Button
                          variant="quaternary"
                          title="Comment"
                          startIcon={saving ? <LoadingOutlined /> : null}
                          onClick={async () => {
                            await onAddComment(newComment);
                            setNewComment("");
                          }}
                          disabled={!newComment.trim() || saving}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* Activity Section */
              <div className="p-6">
                {loading ? (
                  <div className="text-center py-12">
                    <LoadingOutlined className="text-2xl text-gray-400 mb-3 animate-spin" />
                    <p className="text-gray-500 text-sm">Loading activity...</p>
                    <p className="text-gray-400 text-xs">Please wait</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {activities.map((activity) => (
                      <ActivityItem
                        key={activity.association_id}
                        activity={activity}
                        onShowActivityDetails={onShowActivityDetails}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
