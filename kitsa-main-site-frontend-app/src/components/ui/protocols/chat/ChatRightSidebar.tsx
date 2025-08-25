import React, { useState } from "react";
import {
  MessageOutlined,
  ClockCircleOutlined,
  UserOutlined,
} from "@ant-design/icons";
import Button from "../../Button";
import { SectionComment } from "@/types/protocol-agent";
import { showErrorToast } from "../../Toast";

interface ChatRightSidebarProps {
  rightSidebarCollapsed: boolean;
  setRightSidebarCollapsed: (value: boolean) => void;
  comments: SectionComment[];
  newComment: string;
  setNewComment: (value: string) => void;
  onAddComment: () => void;
  onReplyComment: (commentId: number, comment: string) => Promise<void>;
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
  onReplyComment,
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

    onReplyComment(commentId, replyText).then((response) => {
      console.log(response);
      setReplyText("");
      setReplyToComment(null);
    });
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
          <div className="flex items-center justify-end px-4 py-2 border-b border-gray-200">
            <button
              onClick={() => setRightSidebarCollapsed(!rightSidebarCollapsed)}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              title={
                rightSidebarCollapsed ? "Expand comments" : "Collapse comments"
              }
            >
              <MessageOutlined className="text-sm" />
            </button>
          </div>
        ) : (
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
            <div className="flex items-center justify-end">
              <button
                onClick={() => setRightSidebarCollapsed(!rightSidebarCollapsed)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                title={
                  rightSidebarCollapsed
                    ? "Expand comments"
                    : "Collapse comments"
                }
              >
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
              </button>
            </div>
          </div>
        )}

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
                    <div className="space-y-6" key={"replies"}>
                      {comments.map((comment) => (
                        <div key={comment.id} className="group">
                          {/* Main Comment */}
                          <div className="flex gap-3">
                            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
                              {/* {comment.avatar} */}
                              {"WHO?"}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-gray-900 text-sm">
                                  {comment.created_by}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {comment.created_at.substring(0, 10)}
                                </span>
                                <div className="w-2 h-2 bg-green-500 rounded-full ml-auto opacity-0 group-hover:opacity-100 transition-opacity"></div>
                              </div>
                              <p className="text-sm text-gray-700 leading-relaxed mb-3">
                                {comment.comment_text}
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
                                  {/* <div className="bg-gray-50 rounded-lg p-3">
                                    <div className="text-xs text-gray-600 mb-2">
                                      Selected text
                                    </div>
                                    <div className="text-sm text-gray-800 italic">
                                      "This protocol outlines the comprehensive
                                      cardiac rehabilitation program for
                                      patients recovering from myocardial
                                      infarction or cardiac surgery."
                                    </div>
                                  </div> */}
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
                              {comment.replies &&
                                comment.replies.length > 0 && (
                                  <div className="mt-4 space-y-4">
                                    {comment.replies.map(
                                      (reply: SectionComment) => (
                                        <div
                                          key={reply.id}
                                          className="flex gap-3"
                                        >
                                          <div className="w-7 h-7 bg-gray-400 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                                            {"WHO"}
                                          </div>
                                          <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                              <span className="font-medium text-gray-900 text-sm">
                                                {reply.created_by}
                                              </span>
                                              <span className="text-xs text-gray-500">
                                                {reply.created_at.substring(
                                                  0,
                                                  10
                                                )}
                                              </span>
                                            </div>
                                            <p className="text-sm text-gray-700 leading-relaxed">
                                              {reply.comment_text}
                                            </p>
                                          </div>
                                        </div>
                                      )
                                    )}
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
