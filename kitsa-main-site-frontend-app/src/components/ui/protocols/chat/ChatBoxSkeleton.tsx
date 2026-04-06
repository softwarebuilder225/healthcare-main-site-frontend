import React from "react";
import { MenuOutlined, ExpandOutlined, RobotOutlined } from "@ant-design/icons";

type LayoutMode = "both" | "chatOnly" | "approvalOnly";

interface ChatBoxSkeletonProps {
  setMobileMenuOpen: (value: boolean) => void;
  /** When provided, hamburger opens left sidebar expanded */
  onOpenMobileMenu?: () => void;
  onExpand: () => void;
  onShowBoth: () => void;
  layoutMode: LayoutMode;
  /** When false, hides desktop expand / show-both controls. */
  showLayoutControls?: boolean;
}

export default function ChatBoxSkeleton({
  setMobileMenuOpen,
  onOpenMobileMenu,
  onExpand,
  onShowBoth,
  layoutMode,
  showLayoutControls = true,
}: ChatBoxSkeletonProps) {
  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between p-3 bg-white border-b">
        <button
          onClick={() =>
            onOpenMobileMenu ? onOpenMobileMenu() : setMobileMenuOpen(true)
          }
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
        >
          <MenuOutlined className="text-xl" />
        </button>
        <div className="w-10" />
      </div>

      {/* Header */}
      <div className={`p-3 ${layoutMode === "chatOnly" && "p-[13.5px]"} border-b bg-white flex-shrink-0`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">KScribe</h3>
                <div className="h-3 w-40 bg-gray-200 rounded mt-1 animate-pulse" />
              </div>
            </div>
          </div>
          {showLayoutControls ? (
            <div className="hidden lg:flex items-center gap-1">
              {layoutMode === "both" && (
                <button
                  onClick={onExpand}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                  title="Expand Chat"
                >
                  <ExpandOutlined className="text-sm" />
                </button>
              )}
              {layoutMode === "chatOnly" && (
                <button
                  onClick={onShowBoth}
                  className="hidden lg:flex p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md"
                  title="Show approval content"
                >
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5}>
                    <path d="M13 4l-6 6 6 6" />
                  </svg>
                </button>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {/* Messages Skeleton */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-gray-50">
        <div className="text-center py-8">
          <RobotOutlined className="text-3xl text-gray-300 mb-3" />
          <p className="text-sm text-gray-500 mb-1">Preparing your chat</p>
          <p className="text-xs text-gray-400">Loading conversation...</p>
        </div>

        <div className="space-y-3 animate-pulse">
          <div className="w-2/3 h-4 bg-gray-200 rounded" />
          <div className="w-1/2 h-4 bg-gray-200 rounded" />
          <div className="w-3/4 h-4 bg-gray-200 rounded" />
          <div className="w-2/5 h-4 bg-gray-200 rounded" />
          <div className="w-1/3 h-4 bg-gray-200 rounded" />
        </div>
      </div>

      {/* Input (disabled) */}
      <div className="p-4 border-t border-gray-200 bg-white flex-shrink-0">
        <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-2 opacity-60">
          <input
            type="text"
            disabled
            value=""
            placeholder="Ask anything..."
            className="flex-1 bg-transparent border-none outline-none text-sm placeholder-gray-500 px-2 py-1"
          />
          <div className="bg-gray-300 text-white w-7 h-7 rounded-full" />
        </div>
      </div>
    </div>
  );
}