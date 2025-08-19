import React from "react";

import {
  CloseOutlined,
  MessageOutlined,
  PlusOutlined,
  NodeCollapseOutlined,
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
}: ChatLeftSidebarProps) {
  return (
    <div
      className={`fixed lg:relative inset-y-0 left-0 z-50 bg-white border-r border-gray-200 transform transition-all duration-300 ease-in-out lg:transform-none ${
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      } ${leftSidebarCollapsed ? "lg:w-16" : "lg:w-80"} w-80`}
    >
      <div className="flex flex-col h-full">
        {/* Sidebar Header */}
        <div className="flex items-center pl-4 pr-4 pt-2 pb-2 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLeftSidebarCollapsed(!leftSidebarCollapsed)}
              className="hidden lg:block p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
            >
              {leftSidebarCollapsed ? (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-7 h-7"
                  aria-hidden="true"
                  strokeWidth={1}
                >
                  <path d="M16.5 4C17.3284 4 18 4.67157 18 5.5V14.5C18 15.3284 17.3284 16 16.5 16H3.5C2.67157 16 2 15.3284 2 14.5V5.5C2 4.67157 2.67157 4 3.5 4H16.5ZM7 15H16.5C16.7761 15 17 14.7761 17 14.5V5.5C17 5.22386 16.7761 5 16.5 5H7V15ZM3.5 5C3.22386 5 3 5.22386 3 5.5V14.5C3 14.7761 3.22386 15 3.5 15H6V5H3.5Z"></path>
                </svg>
              ) : (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-7 h-7 transition-all"
                  aria-hidden="true"
                >
                  <path d="M3.5 3C3.77614 3 4 3.22386 4 3.5V16.5L3.99023 16.6006C3.94371 16.8286 3.74171 17 3.5 17C3.25829 17 3.05629 16.8286 3.00977 16.6006L3 16.5V3.5C3 3.22386 3.22386 3 3.5 3ZM11.2471 5.06836C11.4476 4.95058 11.7104 4.98547 11.8721 5.16504C12.0338 5.34471 12.0407 5.60979 11.9023 5.79688L11.835 5.87207L7.80371 9.5H16.5C16.7761 9.5 17 9.72386 17 10C17 10.2761 16.7761 10.5 16.5 10.5H7.80371L11.835 14.1279C12.0402 14.3127 12.0568 14.6297 11.8721 14.835C11.6873 15.0402 11.3703 15.0568 11.165 14.8721L6.16504 10.3721L6.09473 10.2939C6.03333 10.2093 6 10.1063 6 10C6 9.85828 6.05972 9.72275 6.16504 9.62793L11.165 5.12793L11.2471 5.06836Z"></path>
                </svg>
              )}
            </button>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1 text-gray-500 hover:text-gray-700"
            >
              <CloseOutlined className="text-xl" />
            </button>
          </div>
          {!leftSidebarCollapsed && (
            <h3 className="text-lg font-semibold ml-3 text-gray-900">Chat</h3>
          )}
        </div>

        {/* Collapsed State */}
        {leftSidebarCollapsed ? (
          <div className="hidden lg:flex flex-col items-center p-2 space-y-2">
            <button
              onClick={() => setShowStartModal(true)}
              className="p-1 pl-2 pr-2 bg-blue-500 text-white rounded-lg hover:bg-blue-700 transition-colors"
              title="New Chat"
            >
              <PlusOutlined className="text-sm" />
            </button>
            <div className="flex flex-col space-y-2">
              <button
                onClick={() => setLeftSidebarCollapsed(false)}
                className={`p-2 rounded transition-colors text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                  }`}
                title={`Chats`}
              >
                <MessageOutlined className="text-sm" />
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* History List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              <div className="text-center text-gray-500 py-2">
                <Button
                  variant="quaternary"
                  title="New Chat"
                  size="small"
                  startIcon={<PlusOutlined />}
                  onClick={() => setShowStartModal(true)}
                  className="w-full"
                >
                  <PlusOutlined />
                  New Chat
                </Button>
              </div>

              <div className="text-center text-gray-500 py-2">
                <Button
                  variant="quaternary"
                  title="History"
                  size="small"
                  startIcon={<MessageOutlined />}
                  onClick={() => setShowHistoryModal(true)}
                  className="w-full"
                >
                  <MessageOutlined />
                  Chats
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
