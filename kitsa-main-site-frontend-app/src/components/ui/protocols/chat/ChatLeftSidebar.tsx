import React, { useState, useEffect } from "react";
import {
  CloseOutlined,
  PlusOutlined,
  SendOutlined,
  LoadingOutlined,
  RobotOutlined,
} from "@ant-design/icons";
import { ConversationHistoryItem, Message } from "@/types/protocol-agent";
import MessageItem from "./MessageItem";
import WritingAnimation from "./WritingAnimation";

interface ChatLeftSidebarProps {
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (value: boolean) => void;
  leftSidebarCollapsed: boolean;
  setLeftSidebarCollapsed: (value: boolean) => void;
  setShowStartModal: (value: boolean) => void;
  setShowHistoryModal: (value: boolean) => void;
  conversations: ConversationHistoryItem[];
  onSelectConversation: (item: ConversationHistoryItem) => void | Promise<void>;
  currentConversationId?: number;
  messages: Message[];
  query: string;
  setQuery: (value: string) => void;
  sending: boolean;
  onSendMessage: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  loading: boolean;
  isAuthenticated?: boolean;
  user?: { name?: string; image?: string | null } | null;
}

export default function ChatLeftSideBar({
  mobileMenuOpen,
  setMobileMenuOpen,
  leftSidebarCollapsed,
  setLeftSidebarCollapsed,
  setShowStartModal,
  setShowHistoryModal,
  conversations,
  onSelectConversation,
  currentConversationId,
  messages,
  query,
  setQuery,
  sending,
  onSendMessage,
  onSubmit,
  loading,
  isAuthenticated = false,
  user,
}: ChatLeftSidebarProps) {
  const [showConversationDropdown, setShowConversationDropdown] =
    useState(false);
  const [currentConversationTitle, setCurrentConversationTitle] =
    useState("AI Assistant");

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
        currentConv?.title || `Chat #${currentConversationId}` || "AI Assistant"
      );
    }
  }, [currentConversationId, conversations]);

  return (
    <div
      className={`fixed lg:relative inset-y-0 left-0 z-50 bg-white border-r border-gray-200 transform transition-all duration-300 ease-in-out lg:transform-none ${
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      } ${leftSidebarCollapsed ? "lg:w-16" : "lg:w-120"} w-120`}
    >
      <div className="flex flex-col h-full">
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <RobotOutlined className="text-white text-sm" />
            </div>
            {!leftSidebarCollapsed && (
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-gray-900">
                    {currentConversationTitle}
                  </h3>
                  <div className="relative">
                    <button
                      onClick={() =>
                        setShowConversationDropdown(!showConversationDropdown)
                      }
                      className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                      title="Switch conversation"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                      >
                        <path d="M6 8l4 4 4-4" />
                      </svg>
                    </button>

                    {/* Conversations Dropdown */}
                    {showConversationDropdown && (
                      <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-64 overflow-y-auto">
                        <div className="p-2">
                          <button
                            onClick={() => {
                              setShowStartModal(true);
                              setShowConversationDropdown(false);
                            }}
                            className="w-full flex items-center gap-2 p-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <PlusOutlined className="text-xs" />
                            New Chat
                          </button>
                        </div>
                        <div className="border-t border-gray-100">
                          {conversations.length === 0 ? (
                            <div className="p-4 text-center text-gray-500 text-sm">
                              No conversations yet
                            </div>
                          ) : (
                            conversations.map((conv, index) => {
                              const isActive =
                                currentConversationId === conv.conversation_id;
                              return (
                                <button
                                  key={conv.conversation_id}
                                  onClick={() => {
                                    onSelectConversation(conv);
                                    setShowConversationDropdown(false);
                                  }}
                                  className={`w-full text-left p-3 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-b-0 ${
                                    isActive ? "bg-blue-50 border-blue-100" : ""
                                  }`}
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2 mb-1">
                                        <span
                                          className={`text-sm font-medium truncate ${
                                            isActive
                                              ? "text-blue-900"
                                              : "text-gray-900"
                                          }`}
                                        >
                                          {conv.title || `Chat #${index + 1}`}
                                        </span>
                                        {isActive && (
                                          <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                                        )}
                                      </div>
                                      <div className="flex items-center justify-between">
                                        <span
                                          className={`text-xs ${
                                            isActive
                                              ? "text-blue-600"
                                              : "text-gray-600"
                                          }`}
                                        >
                                          {conv.message_count} messages
                                        </span>
                                        <span
                                          className={`text-xs ${
                                            isActive
                                              ? "text-blue-500"
                                              : "text-gray-400"
                                          }`}
                                        >
                                          {formatDate(conv.last_updated)}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-xs text-gray-500">
                  Protocol writing support
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setLeftSidebarCollapsed(!leftSidebarCollapsed)}
              className="hidden lg:flex p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors duration-200"
              title={
                leftSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
              }
            >
              {!leftSidebarCollapsed && (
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
              )}
            </button>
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
          <div className="hidden lg:flex flex-col items-center py-4 space-y-3">
            <button
              onClick={() => setLeftSidebarCollapsed(false)}
              className="p-3 rounded-lg transition-colors duration-200 text-blue-500 hover:text-blue-600 hover:bg-blue-50"
              title="Expand AI Assistant"
            >
              <RobotOutlined className="text-base" />
            </button>

            {conversations.length > 0 && (
              <div className="text-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mb-1"></div>
                <div className="text-xs text-gray-500 font-medium">
                  {conversations.length}
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-8">
                  <RobotOutlined className="text-3xl text-gray-300 mb-3" />
                  <p className="text-sm text-gray-500 mb-1">No messages yet</p>
                  <p className="text-xs text-gray-400">
                    Ask anything about the protocol
                  </p>
                </div>
              ) : (
                <>
                  {messages.map((msg: Message, index) => (
                    <MessageItem
                      key={index}
                      message={msg}
                      isAuthenticated={isAuthenticated}
                      user={user}
                      compact={true}
                    />
                  ))}
                  {sending && (
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-6 h-6 rounded bg-[#BFBFBF] flex items-center justify-center text-white text-xs font-medium">
                        A
                      </div>
                      <div className="flex-1 max-w-[85%]">
                        <div className="bg-gray-100 text-gray-800 px-3 py-2 rounded-lg text-sm">
                          <WritingAnimation />
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t border-gray-200">
              <form onSubmit={onSubmit}>
                <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-2">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    disabled={sending || loading}
                    placeholder={
                      loading
                        ? "Loading..."
                        : sending
                        ? "Waiting for reply..."
                        : "Ask anything..."
                    }
                    className="flex-1 bg-transparent border-none outline-none text-sm placeholder-gray-500 px-2 py-1"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        onSendMessage();
                      }
                    }}
                  />
                  <button
                    type="submit"
                    disabled={!query.trim() || sending || loading}
                    className="bg-black text-white w-7 h-7 rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors duration-200 disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    {sending ? (
                      <LoadingOutlined className="text-xs" />
                    ) : (
                      <SendOutlined className="text-xs" />
                    )}
                  </button>
                </div>
              </form>
            </div>
          </>
        )}

        {/* Click outside to close dropdown */}
        {showConversationDropdown && (
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowConversationDropdown(false)}
          />
        )}
      </div>
    </div>
  );
}
