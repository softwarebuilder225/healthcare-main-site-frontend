import React from "react";

import { FileTextOutlined } from "@ant-design/icons";
import Button from "../../Button";
import LatestApproveContent from "./LatestApprovalContent";
import AuditTrails from "./AuditTrails";

interface ChatRightSidebarProps {
  rightSidebarCollapsed: boolean;
  setRightSidebarCollapsed: (value: boolean) => void;
}

export default function ChatRightSideBar({
  rightSidebarCollapsed,
  setRightSidebarCollapsed,
}: ChatRightSidebarProps) {
  return (
    <div
      className={`hidden lg:block bg-white border-l border-gray-200 transition-all duration-300 ease-in-out ${
        rightSidebarCollapsed ? "w-16" : "w-96"
      }`}
    >
      <div className="flex flex-col h-full">
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          {!rightSidebarCollapsed && (
            <h3 className="text-blue-600 font-semibold text-lg">
              Approval Workspace
            </h3>
          )}
          <button
            onClick={() => setRightSidebarCollapsed(!rightSidebarCollapsed)}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            title={
              rightSidebarCollapsed ? "Expand workspace" : "Collapse workspace"
            }
          >
            {rightSidebarCollapsed ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                xmlns="http://www.w3.org/2000/svg"
                strokeWidth={1.5}
              >
                <path d="M16.5 3C16.2239 3 16 3.22386 16 3.5V16.5L16.0098 16.6006C16.0563 16.8286 16.2583 17 16.5 17C16.7417 17 16.9437 16.8286 16.9902 16.6006L17 16.5V3.5C17 3.22386 16.7761 3 16.5 3ZM8.75293 5.06836C8.55244 4.95058 8.28964 4.98547 8.12793 5.16504C7.96622 5.34471 7.95933 5.60979 8.09766 5.79688L8.16504 5.87207L12.1963 9.5H3.5C3.22386 9.5 3 9.72386 3 10C3 10.2761 3.22386 10.5 3.5 10.5H12.1963L8.16504 14.1279C7.95984 14.3127 7.94318 14.6297 8.12793 14.835C8.31268 15.0402 8.62971 15.0568 8.83496 14.8721L13.835 10.3721L13.9053 10.2939C13.9667 10.2093 14 10.1063 14 10C14 9.85828 13.9403 9.72275 13.835 9.62793L8.83496 5.12793L8.75293 5.06836Z"></path>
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
                <path d="M16.5 3C16.7761 3 17 3.22386 17 3.5V16.5L16.9902 16.6006C16.9437 16.8286 16.7417 17 16.5 17C16.2583 17 16.0563 16.8286 16.0098 16.6006L16 16.5V3.5C16 3.22386 16.2239 3 16.5 3ZM8.75293 5.06836C8.55244 4.95058 8.28964 4.98547 8.12793 5.16504C7.96622 5.34471 7.95933 5.60979 8.09766 5.79688L8.16504 5.87207L12.1963 9.5H3.5C3.22386 9.5 3 9.72386 3 10C3 10.2761 3.22386 10.5 3.5 10.5H12.1963L8.16504 14.1279C7.95984 14.3127 7.94318 14.6297 8.12793 14.835C8.31268 15.0402 8.62971 15.0568 8.83496 14.8721L13.835 10.3721L13.9053 10.2939C13.9667 10.2093 14 10.1063 14 10C14 9.85828 13.9403 9.72275 13.835 9.62793L8.83496 5.12793L8.75293 5.06836Z"></path>
              </svg>
            )}
          </button>
        </div>

        {/* Collapsed State */}
        {rightSidebarCollapsed ? (
          <div className="flex flex-col items-center py-4 space-y-3">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <FileTextOutlined className="text-base" />
            </div>

            <div className="flex flex-col items-center space-y-2">
              <button
                onClick={() => setRightSidebarCollapsed(false)}
                className="p-3 rounded-lg transition-colors duration-200 text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                title="Show Workspace"
              >
                <FileTextOutlined className="text-base" />
              </button>
            </div>

            {/* Status indicator */}
            <div className="flex flex-col items-center space-y-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="text-xs text-gray-500 font-medium">v2.1</div>
              <div className="text-xs text-gray-400">Approved</div>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {/* Add New Version Button */}
            <div className="p-4 border-b border-gray-200">
              <Button
                variant="secondary"
                title="Add New Version"
                className="w-full bg-transparent text-gray-500 border border-gray-200 rounded-lg font-medium text-sm hover:bg-gray-50 py-2.5 px-4 transition-colors duration-200"
              >
                Add New Version
              </Button>
            </div>

            <div className="p-4 space-y-6">
              <LatestApproveContent />
              <AuditTrails />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
