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
      <div className="lg:hidden flex items-center justify-between p-4 bg-card border-b flex-shrink-0">
        <button
          onClick={() =>
            onOpenMobileMenu ? onOpenMobileMenu() : setMobileMenuOpen(true)
          }
          className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg"
        >
          <MenuOutlined className="text-xl" />
        </button>
        <div className="w-10" />
      </div>

      {/* Document Header */}
      <div className="p-[18px] border-b bg-card flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="flex items-center gap-3 pr-3">
              {showLayoutControls ? (
                <div className="hidden lg:flex items-center gap-1">
                  {layoutMode === "both" && (
                    <button
                      onClick={onExpand}
                      className="text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg"
                      title="Expand Document"
                    >
                      <ExpandOutlined className="text-sm" />
                    </button>
                  )}
                  {layoutMode === "approvalOnly" && (
                    <button
                      onClick={onShowBoth}
                      className="hidden lg:flex p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors duration-200"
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
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="h-4 w-36 bg-muted rounded animate-pulse" />
            </div>
          </div>
          <div className="h-6 w-64 bg-muted rounded animate-pulse" />
        </div>
      </div>

      {/* Meta row */}
      <div className="flex items-center justify-between p-2 px-4">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="h-4 w-20 bg-muted rounded animate-pulse" />
            <span>•</span>
            <span className="h-4 w-28 bg-muted rounded animate-pulse" />
            <span>•</span>
            <span className="h-4 w-24 bg-muted rounded animate-pulse" />
          </div>
        </div>
        <div className="h-8 w-60 bg-muted rounded animate-pulse" />
      </div>

      {/* Inline loading notice */}
      <div className="text-center py-8 px-4">
        <LoadingOutlined className="text-2xl text-muted-foreground mb-3 animate-spin" />
        <p className="text-sm text-muted-foreground mb-1">
          Loading section content...
        </p>
        <p className="text-xs text-muted-foreground">Please wait</p>
      </div>

      {/* Editor skeleton */}
      <div className="flex-1 p-6 overflow-y-auto bg-background min-h-0">
        <div className="h-[500px] w-full bg-card border border-border rounded-lg p-4">
          <div className="space-y-3 animate-pulse">
            <div className="h-4 w-3/4 bg-muted rounded" />
            <div className="h-4 w-1/2 bg-muted rounded" />
            <div className="h-4 w-2/3 bg-muted rounded" />
            <div className="h-4 w-1/3 bg-muted rounded" />
            <div className="h-4 w-5/6 bg-muted rounded" />
            <div className="h-4 w-1/2 bg-muted rounded" />
            <div className="h-4 w-3/5 bg-muted rounded" />
          </div>
        </div>
      </div>

      {/* Feedback skeleton */}
      <div className="border-t border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <div className="h-4 w-32 bg-muted rounded animate-pulse" />
          <div className="h-8 w-28 bg-muted rounded animate-pulse" />
        </div>
        <div className="mt-4 space-y-3 animate-pulse">
          <div className="h-4 w-5/6 bg-muted rounded" />
          <div className="h-4 w-2/3 bg-muted rounded" />
          <div className="h-4 w-1/2 bg-muted rounded" />
        </div>
      </div>
    </div>
  );
}