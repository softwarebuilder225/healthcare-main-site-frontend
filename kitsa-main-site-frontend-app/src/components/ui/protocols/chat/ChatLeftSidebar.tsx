import React, { useState, useEffect } from "react";
import {
  CloseOutlined,
  PlusOutlined,
  RobotOutlined,
  DeleteOutlined,
  LoadingOutlined,
} from "@ant-design/icons";

import { ConversationHistoryItem } from "@/types/protocol-agent";
import Button from "../../Button";

type LayoutMode = "both" | "chatOnly" | "approvalOnly";

interface ConversationSidebarProps {
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (value: boolean) => void;
  leftSidebarCollapsed: boolean;
  setLeftSidebarCollapsed: (value: boolean) => void;
  setShowStartModal?: (value: boolean) => void;
  conversations: ConversationHistoryItem[];
  onSelectConversation: (item: ConversationHistoryItem) => void | Promise<void>;
  onDeleteConversation: (item: ConversationHistoryItem) => void | Promise<void>;
  currentConversationId?: number;
  showApprovalContent: () => void;
  layoutMode: LayoutMode;
  loading?: boolean;
  disableNewChat?: boolean;
}

export default function ConversationSidebar({
  mobileMenuOpen,
  setMobileMenuOpen,
  leftSidebarCollapsed,
  setLeftSidebarCollapsed,
  setShowStartModal,
  conversations,
  onSelectConversation,
  onDeleteConversation,
  currentConversationId,
  showApprovalContent,
  layoutMode,
  loading = false,
  disableNewChat = false,
}: ConversationSidebarProps) {
  const [currentConversationTitle, setCurrentConversationTitle] =
    useState("Conversations");

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return "Today";
    } else if (diffDays === 2) {
      return "Yesterday";
    } else if (diffDays <= 7) {
      return `${diffDays - 1} days ago`;
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  // Update conversation title when current conversation changes
  useEffect(() => {
    if (currentConversationId) {
      const currentConv = conversations.find(
        (conv) => conv.conversation_id === currentConversationId
      );
      setCurrentConversationTitle(
        currentConv?.title ||
          `Chat #${currentConversationId}` ||
          "Conversations"
      );
    }
  }, [currentConversationId, conversations]);

  const handleDelete = (
    e: React.MouseEvent,
    conversation: ConversationHistoryItem
  ) => {
    e.stopPropagation();
    onDeleteConversation(conversation);
  };

  return (
    <div
      className={`fixed lg:relative inset-y-0 left-0 z-50 bg-white border-r border-gray-200 transform transition-all duration-300 ease-in-out lg:transform-none ${
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      } ${leftSidebarCollapsed ? "lg:w-16" : "lg:w-80"} w-80 h-full`}
    >
      <div className="flex flex-col h-full overflow-hidden">
        {/* Sidebar Header */}
        <div
          className={`h-[65px] flex items-center justify-between px-4 border-b border-gray-200 flex-shrink-0 ${
            leftSidebarCollapsed ? "p-[16px]" : "p-[16px]"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <button
                onClick={() => setLeftSidebarCollapsed(!leftSidebarCollapsed)}
                className="p-3 rounded-lg transition-colors duration-200 text-blue-500 hover:text-blue-600 hover:bg-blue-50"
                title="Expand Conversations"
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
            </div>
            {!leftSidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-gray-900 truncate">
                  Conversations
                </h3>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 flex-shrink-0">
            {!leftSidebarCollapsed && (
              <button
                onClick={() => setLeftSidebarCollapsed(true)}
                className="hidden lg:flex p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors duration-200"
                title={"Hide conversations"}
              >
                <svg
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
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors duration-200"
            >
              <CloseOutlined className="text-sm" />
            </button>
          </div>
        </div>

        {/* Collapsed State */}
        {leftSidebarCollapsed ? (
          <div
            className="hidden lg:flex flex-col items-center py-6 space-y-4 flex-1 overflow-y-auto cursor-pointer"
            onClick={() => setLeftSidebarCollapsed(false)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ")
                setLeftSidebarCollapsed(false);
            }}
          >
            {/* Loading/Count indicator */}
            <div className="text-center">
              {loading ? (
                <div className="flex flex-col text-center py-16">
                  <LoadingOutlined className="text-blue-500 animate-spin mb-1" />
                  <div className="text-[10px] text-gray-500">
                    Initializing...
                  </div>
                </div>
              ) : conversations.length > 0 ? (
                <>
                  <div className="w-2 h-2 bg-blue-500 rounded-full mb-1"></div>
                  <div className="text-xs text-gray-500 font-medium">
                    {conversations.length}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        ) : (
          <>
            {/* New Chat Button */}
            {setShowStartModal && (
              <div className="p-4 border-b border-gray-200 flex-shrink-0">
                <Button
                  startIcon={<PlusOutlined className="text-sm" />}
                  variant="secondary"
                  title="New Chat"
                  size="small"
                  className="px-3 mx-auto block shadow-none"
                  onClick={() => setShowStartModal(true)}
                  disabled={loading || disableNewChat}
                />
              </div>
            )}

            {/* Conversations List */}
            <div className="flex-1 overflow-y-auto min-h-0">
              {loading ? (
                <div className="text-center py-8 px-4">
                  <LoadingOutlined className="text-2xl text-gray-400 mb-3 animate-spin" />
                  <p className="text-sm text-gray-500 mb-1">
                    Initializing Agent...
                  </p>
                  <p className="text-xs text-gray-400">Please wait</p>
                </div>
              ) : conversations.length === 0 ? (
                <div className="text-center py-8 px-4">
                  <RobotOutlined className="text-3xl text-gray-300 mb-3" />
                  <p className="text-sm text-gray-500 mb-1">
                    No conversations yet
                  </p>
                  <p className="text-xs text-gray-400">
                    Start a new chat to begin
                  </p>
                </div>
              ) : (
                <div className="p-2">
                  <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3 px-2">
                    Recent Conversations
                  </h4>
                  <div className="space-y-1">
                    {conversations.map((conv, index) => {
                      const isActive =
                        currentConversationId === conv.conversation_id;
                      return (
                        <div
                          key={conv.conversation_id}
                          onClick={() => onSelectConversation(conv)}
                          className={`w-full text-left p-3 rounded-lg transition-colors group relative cursor-pointer ${
                            isActive
                              ? "bg-blue-50 border border-blue-200"
                              : "hover:bg-gray-50"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span
                              className={`text-sm font-medium truncate pr-8 ${
                                isActive ? "text-blue-900" : "text-gray-900"
                              }`}
                            >
                              {conv.title || `Chat #${index + 1}`}
                            </span>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <button
                                onClick={(e) => handleDelete(e, conv)}
                                className="p-1 rounded hover:bg-red-100 text-gray-400 hover:text-red-600 transition-colors"
                                title="Delete conversation"
                              >
                                <DeleteOutlined className="text-xs" />
                              </button>
                              {isActive && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                              )}
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-xs ${
                                isActive ? "text-blue-600" : "text-gray-600"
                              }`}
                            >
                              {conv.message_count} messages
                            </span>
                            <span
                              className={`text-xs ${
                                isActive ? "text-blue-500" : "text-gray-400"
                              }`}
                            >
                              {formatDate(conv.last_updated)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
