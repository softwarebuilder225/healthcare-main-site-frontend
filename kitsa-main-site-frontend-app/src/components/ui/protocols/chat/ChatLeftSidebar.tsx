import React from "react";

import {
  CloseOutlined,
  MessageOutlined,
  PlusOutlined,
  EllipsisOutlined,
} from "@ant-design/icons";
import Button from "../../Button";
import { ConversationHistoryItem } from "@/types/protocol-agent";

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
}: ChatLeftSidebarProps) {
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

  const getConversationPreview = (conv: ConversationHistoryItem) => {
    // You can customize this based on your data structure
    return `${conv.message_count} messages`;
  };

  return (
    <div
      className={`fixed lg:relative inset-y-0 left-0 z-50 bg-white border-r border-gray-200 transform transition-all duration-300 ease-in-out lg:transform-none ${
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      } ${leftSidebarCollapsed ? "lg:w-16" : "lg:w-80"} w-80`}
    >
      <div className="flex flex-col h-full">
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setLeftSidebarCollapsed(!leftSidebarCollapsed)}
              className="hidden lg:flex p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              title={
                leftSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
              }
            >
              {leftSidebarCollapsed ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                  strokeWidth={1.5}
                >
                  <path d="M16.5 4C17.3284 4 18 4.67157 18 5.5V14.5C18 15.3284 17.3284 16 16.5 16H3.5C2.67157 16 2 15.3284 2 14.5V5.5C2 4.67157 2.67157 4 3.5 4H16.5ZM7 15H16.5C16.7761 15 17 14.7761 17 14.5V5.5C17 5.22386 16.7761 5 16.5 5H7V15ZM3.5 5C3.22386 5 3 5.22386 3 5.5V14.5C3 14.7761 3.22386 15 3.5 15H6V5H3.5Z"></path>
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                  strokeWidth={1.5}
                >
                  <path d="M3.5 3C3.77614 3 4 3.22386 4 3.5V16.5L3.99023 16.6006C3.94371 16.8286 3.74171 17 3.5 17C3.25829 17 3.05629 16.8286 3.00977 16.6006L3 16.5V3.5C3 3.22386 3.22386 3 3.5 3ZM11.2471 5.06836C11.4476 4.95058 11.7104 4.98547 11.8721 5.16504C12.0338 5.34471 12.0407 5.60979 11.9023 5.79688L11.835 5.87207L7.80371 9.5H16.5C16.7761 9.5 17 9.72386 17 10C17 10.2761 16.7761 10.5 16.5 10.5H7.80371L11.835 14.1279C12.0402 14.3127 12.0568 14.6297 11.8721 14.835C11.6873 15.0402 11.3703 15.0568 11.165 14.8721L6.16504 10.3721L6.09473 10.2939C6.03333 10.2093 6 10.1063 6 10C6 9.85828 6.05972 9.72275 6.16504 9.62793L11.165 5.12793L11.2471 5.06836Z"></path>
                </svg>
              )}
            </button>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <CloseOutlined className="text-lg" />
            </button>
            {!leftSidebarCollapsed && (
              <h3 className="text-lg font-semibold text-gray-900">
                Chat History
              </h3>
            )}
          </div>
        </div>

        {/* Collapsed State */}
        {leftSidebarCollapsed ? (
          <div className="hidden lg:flex flex-col items-center py-4 space-y-3">
            <button
              onClick={() => setShowStartModal(true)}
              className="p-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200 shadow-sm"
              title="New Chat"
            >
              <PlusOutlined className="text-base" />
            </button>

            <div className="flex flex-col space-y-2">
              <button
                onClick={() => setLeftSidebarCollapsed(false)}
                className="p-3 rounded-lg transition-colors duration-200 text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                title="Show Chats"
              >
                <MessageOutlined className="text-base" />
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* New Chat Button */}
            <div className="p-4 border-b border-gray-200">
              <Button
                variant="primary"
                title="New Chat"
                size="medium"
                startIcon={<PlusOutlined />}
                onClick={() => setShowStartModal(true)}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white rounded-lg py-2.5 px-4 font-medium transition-colors duration-200 flex items-center justify-center gap-2"
              >
                <PlusOutlined className="text-sm" />
                New Chat
              </Button>
            </div>

            {/* History List */}
            <div className="flex-1 overflow-y-auto">
              {conversations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                  <MessageOutlined className="text-4xl text-gray-300 mb-3" />
                  <p className="text-sm text-gray-500 mb-1">
                    No conversations yet
                  </p>
                  <p className="text-xs text-gray-400">
                    Start a new chat to begin
                  </p>
                </div>
              ) : (
                <div className="py-2">
                  {conversations.map((conv, index) => {
                    const isActive =
                      currentConversationId === conv.conversation_id;

                    return (
                      <div
                        key={conv.conversation_id}
                        onClick={() => onSelectConversation(conv)}
                        className={`mx-2 mb-1 p-3 rounded-lg cursor-pointer transition-all duration-200 group ${
                          isActive
                            ? "bg-blue-50 border border-blue-200 shadow-sm"
                            : "hover:bg-gray-50 border border-transparent"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <h4
                                className={`text-sm font-medium truncate ${
                                  isActive ? "text-blue-900" : "text-gray-900"
                                }`}
                              >
                                {conv.title || `Chat #${index + 1}`}
                              </h4>
                              {isActive && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                              )}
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

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              // Handle conversation options (edit, delete, etc.)
                            }}
                            className={`ml-2 opacity-0 group-hover:opacity-100 p-1 rounded transition-all duration-200 ${
                              isActive
                                ? "text-blue-500 hover:bg-blue-100"
                                : "text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                            }`}
                          >
                            <EllipsisOutlined className="text-xs" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
