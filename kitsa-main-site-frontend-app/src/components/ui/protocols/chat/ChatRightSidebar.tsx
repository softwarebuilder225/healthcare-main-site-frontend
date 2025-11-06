import React, { useState } from "react";
import {
  MessageOutlined,
  UnorderedListOutlined,
  ClockCircleOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import Button from "../../Button";
import { SectionComment, SectionEvent } from "@/types/protocol-agent";
import CommentItem from "./CommentItem";
import ActivityItem from "./ActivityItem";

interface ChatRightSidebarProps {
  rightSidebarCollapsed: boolean;
  setRightSidebarCollapsed: (value: boolean) => void;
  comments: SectionComment[];
  selectedComment: SectionComment | null;
  setSelectedComment: (item: SectionComment) => void;
  events: SectionEvent[];
  onShowEventDetails: (event: SectionEvent) => void;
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
}

export default function ChatRightSideBar({
  rightSidebarCollapsed,
  setRightSidebarCollapsed,
  comments,
  selectedComment,
  setSelectedComment,
  events,
  onShowEventDetails,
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
}: ChatRightSidebarProps) {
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
    // Clear selected text in parent component would need to be handled there
  };

  return (
    <div
      className={`hidden lg:block bg-white border-l border-gray-200 transition-all duration-300 ease-in-out ${rightSidebarCollapsed ? "w-16" : "w-96"
        }`}
    >
      <div className="flex flex-col h-full">
        {/* Sidebar Header */}
        {rightSidebarCollapsed ? (
          <div
            className={`flex flex-col items-center px-4 py-3 border-b border-gray-200 gap-3`}
          >
            <button
              onClick={() => setRightSidebarCollapsed(!rightSidebarCollapsed)}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              title="Expand comments"
            >
              <MessageOutlined className="text-lg" />
            </button>
          </div>
        ) : (
          <div
            className={`flex items-center justify-between px-6 py-3 ${!rightSidebarCollapsed && "pt-[13px]"
              } border-b border-gray-200`}
          >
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
            <button
              onClick={() => setRightSidebarCollapsed(!rightSidebarCollapsed)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors duration-200"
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
                <path d="M13 4l-6 6 6 6" />
              </svg>
            </button>
          </div>
        )}

        {/* Collapsed State */}
        {rightSidebarCollapsed && comments.length > 0 ? (
          <div className="flex flex-col items-center py-6 space-y-4">
            <div className="relative">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
                <UnorderedListOutlined className="text-lg" />
              </div>
              {!loading && (
                <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-blue-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                  {comments.length}
                </div>
              )}
            </div>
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
                          <p className="text-gray-500 text-[10px]">Loading...</p>
                        </>
                      ) : (
                        <>
                          <LoadingOutlined className="text-2xl text-gray-400 mb-3 animate-spin" />
                          <p className="text-gray-500 text-sm">Loading comments...</p>
                          <p className="text-gray-400 text-xs">Please wait</p>
                        </>
                      )}
                    </div>
                  ) : comments.length === 0 ? (
                    <div className="text-center py-16">
                    </div>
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
                    {events.map((event) => (
                      <ActivityItem
                        key={event.id}
                        event={event}
                        onShowEventDetails={onShowEventDetails}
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
