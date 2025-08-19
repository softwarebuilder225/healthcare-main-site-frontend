import React from "react";

import {
  CloseOutlined,
  MessageOutlined,
  PlusOutlined,
  NodeCollapseOutlined,
} from "@ant-design/icons";
import Button from "../../Button";

interface ChatLeftSidebarProps {
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (value: boolean) => void;
  leftSidebarCollapsed: boolean;
  setLeftSidebarCollapsed: (value: boolean) => void;
  setShowStartModal: (value: boolean) => void;
  setShowHistoryModal: (value: boolean) => void;
}

export default function ChatLeftSideBar({
  mobileMenuOpen,
  setMobileMenuOpen,
  leftSidebarCollapsed,
  setLeftSidebarCollapsed,
  setShowStartModal,
  setShowHistoryModal,
}: ChatLeftSidebarProps) {
  return (
    <div
      className={`fixed lg:relative inset-y-0 left-0 z-50 bg-white border-r border-gray-200 transform transition-all duration-300 ease-in-out lg:transform-none ${
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      } ${leftSidebarCollapsed ? "lg:w-16" : "lg:w-50"} w-50`}
    >
      <div className="flex flex-col h-full">
        {/* Sidebar Header */}
        <div className="flex items-center pl-4 pr-4 pt-2 pb-2 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLeftSidebarCollapsed(!leftSidebarCollapsed)}
              className="hidden lg:block p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
            >
              <NodeCollapseOutlined className="text-sm" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1 text-gray-500 hover:text-gray-700"
            >
              <CloseOutlined className="text-xl" />
            </button>
          </div>
          {!leftSidebarCollapsed && (
            <h3 className="text-lg font-semibold ml-4 text-gray-900">Chat</h3>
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
                onClick={() => setShowHistoryModal(true)}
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
