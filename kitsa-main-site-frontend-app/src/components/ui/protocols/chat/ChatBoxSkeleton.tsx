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
      <div className="lg:hidden flex items-center justify-between p-3 bg-card border-b">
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

      {/* Header */}
      <div className={`p-3 ${layoutMode === "chatOnly" && "p-[13.5px]"} border-b bg-card flex-shrink-0`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div>
                <h3 className="text-sm font-semibold text-foreground">KScribe</h3>
                <div className="h-3 w-40 bg-muted rounded mt-1 animate-pulse" />
              </div>
            </div>
          </div>
          {showLayoutControls ? (
            <div className="hidden lg:flex items-center gap-1">
              {layoutMode === "both" && (
                <button
                  onClick={onExpand}
                  className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg"
                  title="Expand Chat"
                >
                  <ExpandOutlined className="text-sm" />
                </button>
              )}
              {layoutMode === "chatOnly" && (
                <button
                  onClick={onShowBoth}
                  className="hidden lg:flex p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md"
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
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-background">
        <div className="text-center py-8">
          <RobotOutlined className="text-3xl text-border mb-3" />
          <p className="text-sm text-muted-foreground mb-1">Preparing your chat</p>
          <p className="text-xs text-muted-foreground">Loading conversation...</p>
        </div>

        <div className="space-y-3 animate-pulse">
          <div className="w-2/3 h-4 bg-muted rounded" />
          <div className="w-1/2 h-4 bg-muted rounded" />
          <div className="w-3/4 h-4 bg-muted rounded" />
          <div className="w-2/5 h-4 bg-muted rounded" />
          <div className="w-1/3 h-4 bg-muted rounded" />
        </div>
      </div>

      {/* Input (disabled) */}
      <div className="p-4 border-t border-border bg-card flex-shrink-0">
        <div className="flex items-center gap-2 bg-background rounded-lg p-2 opacity-60">
          <input
            type="text"
            disabled
            value=""
            placeholder="Ask anything..."
            className="flex-1 bg-transparent border-none outline-none text-sm placeholder-muted-foreground px-2 py-1"
          />
          <div className="bg-muted-foreground/30 text-white w-7 h-7 rounded-full" />
        </div>
      </div>
    </div>
  );
}