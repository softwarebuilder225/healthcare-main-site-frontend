import React from "react";
import { MenuOutlined, ExpandOutlined, LoadingOutlined } from "@ant-design/icons";

type LayoutMode = "both" | "chatOnly" | "approvalOnly";

interface ApprovalSkeletonProps {
  setMobileMenuOpen: (value: boolean) => void;
  /** When provided, hamburger opens right sidebar */
  onOpenMobileMenu?: () => void;
  onExpand: () => void;
  onShowBoth: () => void;
  layoutMode: LayoutMode;
  /** When false, hides desktop expand / show-both controls. */
  showLayoutControls?: boolean;
}

export default function ApprovalSkeleton({
  setMobileMenuOpen,
  onOpenMobileMenu,
  onExpand,
  onShowBoth,
  layoutMode,
  showLayoutControls = true,
}: ApprovalSkeletonProps) {
  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b flex-shrink-0">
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

      {/* Document Header */}
      <div className="p-[18px] border-b bg-white flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="flex items-center gap-3 pr-3">
              {showLayoutControls ? (
                <div className="hidden lg:flex items-center gap-1">
                  {layoutMode === "both" && (
                    <button
                      onClick={onExpand}
                      className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                      title="Expand Document"
                    >
                      <ExpandOutlined className="text-sm" />
                    </button>
                  )}
                  {layoutMode === "approvalOnly" && (
                    <button
                      onClick={onShowBoth}
                      className="hidden lg:flex p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors duration-200"
                      title="Show AI Assistant"
                    >
                      <svg
                        className="transform rotate-180"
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
                </div>
              ) : null}
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <div className="h-4 w-36 bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
          <div className="h-6 w-64 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>

      {/* Meta row */}
      <div className="flex items-center justify-between p-2 px-4">
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
            <span>•</span>
            <span className="h-4 w-28 bg-gray-200 rounded animate-pulse" />
            <span>•</span>
            <span className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
        <div className="h-8 w-60 bg-gray-200 rounded animate-pulse" />
      </div>

      {/* Inline loading notice */}
      <div className="text-center py-8 px-4">
        <LoadingOutlined className="text-2xl text-gray-400 mb-3 animate-spin" />
        <p className="text-sm text-gray-500 mb-1">
          Loading section content...
        </p>
        <p className="text-xs text-gray-400">Please wait</p>
      </div>

      {/* Editor skeleton */}
      <div className="flex-1 p-6 overflow-y-auto bg-gray-50 min-h-0">
        <div className="h-[500px] w-full bg-white border border-gray-200 rounded-lg p-4">
          <div className="space-y-3 animate-pulse">
            <div className="h-4 w-3/4 bg-gray-200 rounded" />
            <div className="h-4 w-1/2 bg-gray-200 rounded" />
            <div className="h-4 w-2/3 bg-gray-200 rounded" />
            <div className="h-4 w-1/3 bg-gray-200 rounded" />
            <div className="h-4 w-5/6 bg-gray-200 rounded" />
            <div className="h-4 w-1/2 bg-gray-200 rounded" />
            <div className="h-4 w-3/5 bg-gray-200 rounded" />
          </div>
        </div>
      </div>

      {/* Feedback skeleton */}
      <div className="border-t border-gray-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
          <div className="h-8 w-28 bg-gray-200 rounded animate-pulse" />
        </div>
        <div className="mt-4 space-y-3 animate-pulse">
          <div className="h-4 w-5/6 bg-gray-200 rounded" />
          <div className="h-4 w-2/3 bg-gray-200 rounded" />
          <div className="h-4 w-1/2 bg-gray-200 rounded" />
        </div>
      </div>
    </div>
  );
}