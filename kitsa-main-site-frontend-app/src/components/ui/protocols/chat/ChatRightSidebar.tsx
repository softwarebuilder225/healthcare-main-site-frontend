import React, { useState } from "react";
import {
  MessageOutlined,
  ClockCircleOutlined,
  UserOutlined,
  CheckOutlined,
} from "@ant-design/icons";
import Button from "../../Button";
import { SectionComment } from "@/types/protocol-agent";
import CommentItem from "./CommentItem";

interface ChatRightSidebarProps {
  rightSidebarCollapsed: boolean;
  setRightSidebarCollapsed: (value: boolean) => void;
  comments: SectionComment[];
  onAddComment: (comment: string) => Promise<void>;
  onReplyComment: (commentId: number, comment: string) => Promise<void>;
  replyToComment: number | null;
  setReplyToComment: (id: number | null) => void;
  selectedText: string;
  sectionStatus?: string;
  saving: boolean;
}

export default function ChatRightSideBar({
  rightSidebarCollapsed,
  setRightSidebarCollapsed,
  comments,
  onAddComment,
  onReplyComment,
  replyToComment,
  setReplyToComment,
  selectedText,
  saving,
  sectionStatus = "draft",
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
      className={`hidden lg:block bg-white border-l border-gray-200 transition-all duration-300 ease-in-out ${
        rightSidebarCollapsed ? "w-16" : "w-96"
      }`}
    >
      <div className="flex flex-col h-full">
        {/* Sidebar Header */}
        {rightSidebarCollapsed ? (
          <div className="flex items-center justify-center px-4 py-3 border-b border-gray-200">
            <button
              onClick={() => setRightSidebarCollapsed(!rightSidebarCollapsed)}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              title="Expand comments"
            >
              <MessageOutlined className="text-lg" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between px-6 py-3 border-b border-gray-200">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveTab("comments")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === "comments"
                    ? "bg-blue-50 text-blue-600 border border-blue-200"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                <MessageOutlined className="text-sm" />
                Comments
              </button>
              <button
                onClick={() => setActiveTab("activity")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === "activity"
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
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-200"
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
        {rightSidebarCollapsed ? (
          <div className="flex flex-col items-center py-6 space-y-4">
            <div className="relative">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
                <MessageOutlined className="text-lg" />
              </div>
              {comments.length > 0 && (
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
                  {comments.length === 0 ? (
                    <div className="text-center py-16">
                      <MessageOutlined className="text-4xl text-gray-300 mb-4" />
                      <p className="text-gray-500 text-base mb-2">
                        No comments yet
                      </p>
                      <p className="text-gray-400 text-sm">
                        Select text to add your first comment
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {comments.map((comment) => (
                        <CommentItem
                          key={comment.id}
                          comment={comment}
                          handleReply={handleReply}
                          replyText={replyText}
                          saving={saving}
                          setReplyText={setReplyText}
                          replyToComment={replyToComment}
                          setReplyToComment={setReplyToComment}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Add Comment Section */}
                {selectedText && (
                  <div className="border-t border-gray-200 p-6 bg-gray-50">
                    <div className="space-y-4">
                      <div>
                        <div className="text-sm font-medium text-gray-700 mb-2">
                          Selected text
                        </div>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                          <div className="text-sm text-gray-800 italic">
                            "{selectedText}"
                          </div>
                        </div>
                      </div>
                      <div>
                        <textarea
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="Add your comment..."
                          className="w-full h-24 p-3 border border-gray-300 rounded-lg resize-none text-sm placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        />
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button
                          variant="secondary"
                          title="Cancel"
                          onClick={handleClearSelection}
                          className="px-4 py-2 text-sm"
                        />
                        <Button
                          variant="primary"
                          title="Comment"
                          onClick={() => {
                            onAddComment(newComment);
                          }}
                          disabled={!newComment.trim()}
                          className="px-4 py-2 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* Activity Section */
              <div className="p-6">
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <CheckOutlined className="text-green-600 text-sm" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">
                        <span className="font-medium">Mike Chen</span> marked as{" "}
                        <span className="font-medium text-green-600">
                          Approved
                        </span>
                      </p>
                      <p className="text-xs text-gray-500 mt-1">2 hours ago</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <UserOutlined className="text-blue-600 text-sm" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">
                        <span className="font-medium">John Smith</span> added
                        feedback
                      </p>
                      <p className="text-xs text-gray-500 mt-1">5 hours ago</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">
                        <span className="font-medium">Dr. Jane Doe</span>{" "}
                        requested changes
                      </p>
                      <p className="text-xs text-gray-500 mt-1">1 day ago</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <UserOutlined className="text-gray-600 text-sm" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">
                        <span className="font-medium">Mike Chen</span> submitted
                        for review
                      </p>
                      <p className="text-xs text-gray-500 mt-1">2 days ago</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
