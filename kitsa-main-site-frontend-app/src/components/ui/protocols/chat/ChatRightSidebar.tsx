import React, { useState } from "react";
import {
  MessageOutlined,
  ClockCircleOutlined,
  UserOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import Button from "../../Button";

interface Comment {
  id: number;
  user: string;
  time: string;
  avatar: string;
  content: string;
  replies: Comment[];
}

interface ChatRightSidebarProps {
  rightSidebarCollapsed: boolean;
  setRightSidebarCollapsed: (value: boolean) => void;
  comments: Comment[];
  newComment: string;
  setNewComment: (value: string) => void;
  onAddComment: () => void;
  replyToComment: number | null;
  setReplyToComment: (id: number | null) => void;
  selectedText: string;
  sectionStatus?: string; // Add protocol status prop
}

export default function ChatRightSideBar({
  rightSidebarCollapsed,
  setRightSidebarCollapsed,
  comments,
  newComment,
  setNewComment,
  onAddComment,
  replyToComment,
  setReplyToComment,
  selectedText,
  sectionStatus = "draft",
}: ChatRightSidebarProps) {
  const [activeTab, setActiveTab] = useState<"comments" | "activity">(
    "comments"
  );
  const [replyText, setReplyText] = useState("");

  const handleReply = (commentId: number) => {
    if (!replyText.trim()) return;
    // Handle reply logic here
    setReplyText("");
    setReplyToComment(null);
  };

  const WorkflowStatus = () => (
    <div className="p-4 border-b border-gray-200 bg-gray-50">
      <div className="flex items-center gap-1">
        <div
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
            sectionStatus === "not_started" ||
            sectionStatus === "not_started" ||
            sectionStatus === "ai_generated" ||
            sectionStatus === "locked" ||
            sectionStatus === "revision_requested"
              ? "bg-blue-500 text-white"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
          Author
        </div>
        <div className="w-4 h-0.5 bg-gray-300">
          <div
            className={`h-full transition-all duration-300 ${
              sectionStatus === "not_started" ||
              sectionStatus === "not_started" ||
              sectionStatus === "ai_generated" ||
              sectionStatus === "locked" ||
              sectionStatus === "revision_requested"
                ? "bg-blue-500 w-full"
                : "bg-gray-300 w-0"
            }`}
          ></div>
        </div>
        <div
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
            sectionStatus === "in_review"
              ? "bg-blue-500 text-white"
              : sectionStatus === "approved"
              ? "bg-gray-100 text-gray-600"
              : "bg-gray-100 text-gray-400"
          }`}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M9 11l3 3l8-8" />
            <path d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9s4.03-9 9-9c1.24 0 2.42.25 3.5.7" />
          </svg>
          Review
        </div>
        <div className="w-4 h-0.5 bg-gray-300">
          <div
            className={`h-full transition-all duration-300 ${
              sectionStatus === "approved"
                ? "bg-green-500 w-full"
                : "bg-gray-300 w-0"
            }`}
          ></div>
        </div>
        <div
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
            sectionStatus === "approved"
              ? "bg-green-500 text-white"
              : "bg-gray-100 text-gray-400"
          }`}
        >
          <CheckCircleOutlined className="text-xs" />
          Approve
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={`hidden lg:block bg-white border-l border-gray-200 transition-all duration-300 ease-in-out ${
        rightSidebarCollapsed ? "w-16" : "w-96"
      }`}
    >
      <div className="flex flex-col h-full">
        {/* Sidebar Header */}
        <div className="flex items-center justify-end px-4 py-3 border-b border-gray-200">
          <button
            onClick={() => setRightSidebarCollapsed(!rightSidebarCollapsed)}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            title={
              rightSidebarCollapsed ? "Expand comments" : "Collapse comments"
            }
          >
            {rightSidebarCollapsed ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path d="M13 4l-6 6 6 6" />
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path d="M7 4l6 6-6 6" />
              </svg>
            )}
          </button>
        </div>

        {/* Collapsed State */}
        {rightSidebarCollapsed ? (
          <div className="flex flex-col items-center py-4 space-y-3">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <MessageOutlined className="text-base" />
            </div>
            <div className="text-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full mb-1"></div>
              <div className="text-xs text-gray-500 font-medium">
                {comments.length}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {/* Workflow Status - NOW ACTUALLY RENDERED */}
            <WorkflowStatus />

            {/* Comments/Activity Tabs Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
              <div className="flex gap-4">
                <button
                  onClick={() => setActiveTab("comments")}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === "comments"
                      ? "bg-blue-100 text-blue-700"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  }`}
                >
                  <MessageOutlined className="text-sm" />
                  Comments
                </button>
                <button
                  onClick={() => setActiveTab("activity")}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === "activity"
                      ? "bg-blue-100 text-blue-700"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  }`}
                >
                  <ClockCircleOutlined className="text-sm" />
                  Activity
                </button>
              </div>
            </div>

            {activeTab === "comments" ? (
              <>
                {/* Comments Section */}
                <div className="p-4">
                  {comments.length === 0 ? (
                    <div className="text-center py-12">
                      <MessageOutlined className="text-4xl text-gray-300 mb-3" />
                      <p className="text-gray-500 text-sm mb-1">
                        No comments yet
                      </p>
                      <p className="text-gray-400 text-xs">
                        Select text to add your first comment
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {comments.map((comment) => (
                        <div key={comment.id} className="group">
                          {/* Main Comment */}
                          <div className="flex gap-3">
                            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
                              {comment.avatar}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-gray-900 text-sm">
                                  {comment.user}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {comment.time}
                                </span>
                                <div className="w-2 h-2 bg-green-500 rounded-full ml-auto opacity-0 group-hover:opacity-100 transition-opacity"></div>
                              </div>
                              <p className="text-sm text-gray-700 leading-relaxed mb-3">
                                {comment.content}
                              </p>

                              {/* Reply Button */}
                              <button
                                onClick={() => setReplyToComment(comment.id)}
                                className="text-xs text-gray-500 hover:text-blue-600 transition-colors"
                              >
                                Reply
                              </button>

                              {/* Reply Input */}
                              {replyToComment === comment.id && (
                                <div className="mt-3 space-y-3">
                                  <div className="bg-gray-50 rounded-lg p-3">
                                    <div className="text-xs text-gray-600 mb-2">
                                      Selected text
                                    </div>
                                    <div className="text-sm text-gray-800 italic">
                                      "This protocol outlines the comprehensive
                                      cardiac rehabilitation program for
                                      patients recovering from myocardial
                                      infarction or cardiac surgery."
                                    </div>
                                  </div>
                                  <textarea
                                    value={replyText}
                                    onChange={(e) =>
                                      setReplyText(e.target.value)
                                    }
                                    placeholder="Add your comment..."
                                    className="w-full h-20 p-3 border border-gray-300 rounded-lg resize-none text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  />
                                  <div className="flex justify-end gap-2">
                                    <Button
                                      variant="secondary"
                                      title="Cancel"
                                      onClick={() => setReplyToComment(null)}
                                      className="text-xs px-3 py-1.5"
                                    />
                                    <Button
                                      variant="primary"
                                      title="Comment"
                                      onClick={() => handleReply(comment.id)}
                                      disabled={!replyText.trim()}
                                      className="text-xs px-3 py-1.5"
                                    />
                                  </div>
                                </div>
                              )}

                              {/* Replies */}
                              {comment.replies.length > 0 && (
                                <div className="mt-4 space-y-4">
                                  {comment.replies.map((reply) => (
                                    <div key={reply.id} className="flex gap-3">
                                      <div className="w-7 h-7 bg-gray-400 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                                        {reply.avatar}
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                          <span className="font-medium text-gray-900 text-sm">
                                            {reply.user}
                                          </span>
                                          <span className="text-xs text-gray-500">
                                            {reply.time}
                                          </span>
                                        </div>
                                        <p className="text-sm text-gray-700 leading-relaxed">
                                          {reply.content}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Add Comment Section */}
                {selectedText && (
                  <div className="border-t border-gray-200 p-4 bg-gray-50">
                    <div className="mb-3">
                      <div className="text-xs text-gray-600 mb-2">
                        Selected text
                      </div>
                      <div className="text-sm text-gray-800 italic bg-white p-3 rounded border">
                        "{selectedText}"
                      </div>
                    </div>
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add your comment..."
                      className="w-full h-20 p-3 border border-gray-300 rounded-lg resize-none text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <div className="flex justify-end gap-2 mt-3">
                      <Button
                        variant="secondary"
                        title="Cancel"
                        onClick={() => {
                          setNewComment("");
                          // Also clear the text selection in parent component
                        }}
                        className="text-xs px-3 py-1.5"
                      />
                      <Button
                        variant="primary"
                        title="Add Comment"
                        onClick={onAddComment}
                        disabled={!newComment.trim()}
                        className="text-xs px-3 py-1.5"
                      />
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* Activity Section */
              <div className="p-4">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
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

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <UserOutlined className="text-blue-600 text-xs" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">
                        <span className="font-medium">John Smith</span> added
                        feedback
                      </p>
                      <p className="text-xs text-gray-500 mt-1">5 hours ago</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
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

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <UserOutlined className="text-gray-600 text-xs" />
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
