import React, { useEffect, useRef, useCallback, useState } from "react";

import {
  LoadingOutlined,
  MenuOutlined,
  RobotOutlined,
  SendOutlined,
  ExpandOutlined,
  PaperClipOutlined,
  CloseOutlined,
} from "@ant-design/icons";

import { Message } from "@/types/protocol-agent";
import type { ResourceItem } from "@/types/chat-resources";
import MessageItem from "./MessageItem";

type LayoutMode = "both" | "chatOnly" | "approvalOnly" | "resultsOnly";

interface ChatBoxProps {
  setMobileMenuOpen: (value: boolean) => void;
  onOpenMobileMenu?: () => void;
  isNarrowMobile?: boolean;
  mobileActiveSection?: "chat" | "approval";
  onSwitchToApproval?: () => void;
  title: string;
  messages: Message[];
  isAuthenticated?: boolean;
  user?: { name?: string; image?: string | null } | null;
  sending: boolean;
  loading: boolean;
  query: string;
  setQuery: (value: string) => void;
  onSendMessage: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  showApprovalContent: () => void;
  onExpand: () => void;
  onShowBoth: () => void;
  layoutMode: LayoutMode;
  inputDisabled?: boolean;
  inputPlaceholder?: string;
  // Drag & drop resource attachments
  attachedResources?: ResourceItem[];
  onDropResource?: (item: ResourceItem) => void;
  onRemoveResource?: (id: number, resourceType: "datahub" | "kb") => void;
}

export default function ChatBox({
  setMobileMenuOpen,
  onOpenMobileMenu,
  isNarrowMobile = false,
  mobileActiveSection = "chat",
  onSwitchToApproval,
  messages,
  title,
  isAuthenticated,
  user,
  sending,
  loading,
  query,
  setQuery,
  onSendMessage,
  onSubmit,
  showApprovalContent,
  onExpand,
  onShowBoth,
  layoutMode,
  inputDisabled,
  inputPlaceholder,
  attachedResources = [],
  onDropResource,
  onRemoveResource,
}: ChatBoxProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const dragCounterRef = useRef(0); // tracks nested dragenter/dragleave correctly

  const handleFollowUpClick = useCallback(
    (question: string) => {
      setQuery(question);
    },
    [setQuery]
  );

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  };

  useEffect(() => {
    const id = setTimeout(scrollToBottom, 100);
    return () => clearTimeout(id);
  }, [messages, sending]);

  useEffect(() => {
    if (messages?.length > 0) {
      const id = setTimeout(() => {
        if (messagesEndRef.current) {
          messagesEndRef.current.scrollIntoView({ behavior: "auto", block: "end" });
        }
      }, 200);
      return () => clearTimeout(id);
    }
  }, []);

  // Drag handlers
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounterRef.current += 1;
    if (e.dataTransfer.types.includes("application/resource-item")) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounterRef.current -= 1;
    if (dragCounterRef.current === 0) {
      setIsDragOver(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.types.includes("application/resource-item")) {
      e.dataTransfer.dropEffect = "copy";
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounterRef.current = 0;
    setIsDragOver(false);
    const raw = e.dataTransfer.getData("application/resource-item");
    if (!raw) return;
    try {
      const item = JSON.parse(raw) as ResourceItem;
      onDropResource?.(item);
    } catch {
      // ignore malformed data
    }
  };

  const derivedPlaceholder =
    inputPlaceholder ??
    (loading
      ? "Loading..."
      : sending
        ? "Waiting for reply..."
        : attachedResources.length > 0
          ? "Ask anything..."
          : "Ask anything... (drag files from Data Hub)");

  return (
    <div
      className={`relative flex-1 flex flex-col h-full transition-colors duration-150 ${isDragOver ? "ring-2 ring-inset ring-ring bg-primary/5/30" : ""
        }`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between gap-2 p-3 bg-card border-b">
        <button
          onClick={() => (onOpenMobileMenu ? onOpenMobileMenu() : setMobileMenuOpen(true))}
          className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg"
          aria-label="Open menu"
        >
          <MenuOutlined className="text-xl" />
        </button>
        {isNarrowMobile && onSwitchToApproval ? (
          <button
            onClick={onSwitchToApproval}
            className="min-w-0 py-2 px-3 text-sm font-medium text-foreground hover:text-foreground hover:bg-muted rounded-lg border border-border"
          >
            Approval Workflow
          </button>
        ) : (
          <div className="w-10 flex-shrink-0" />
        )}
      </div>

      {/* Chat Header */}
      <div
        className={`h-[65px] p-3 ${layoutMode === "chatOnly" && "pt-[13px]"
          } border-b bg-card flex-shrink-0`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <div>
              <h3 className="text-sm font-semibold text-foreground">KScribe</h3>
              <p className="text-xs text-muted-foreground truncate">{title && title}</p>
            </div>
          </div>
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
                className="hidden lg:flex p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors duration-200"
                title="Show other content"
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
            {(layoutMode === "approvalOnly" || layoutMode === "resultsOnly") && (
              <button
                onClick={onShowBoth}
                className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md"
                title="Restore split view"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path d="M7 4l6 6-6 6" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 space-y-4 bg-card min-w-0"
      >
        {messages?.length === 0 ? (
          <div className="text-center py-8">
            <RobotOutlined className="text-3xl text-border mb-3" />
            <p className="text-sm text-muted-foreground mb-1">No messages yet</p>
            <p className="text-xs text-muted-foreground">Ask anything about the protocol</p>
          </div>
        ) : (
          <>
            {messages?.map((msg: Message) => (
              <MessageItem
                key={msg.id}
                message={msg}
                isAuthenticated={isAuthenticated}
                user={user}
                compact={true}
                onFollowUpClick={handleFollowUpClick}
              />
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Drag overlay hint */}
      {isDragOver && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10">
          <div className="bg-primary text-white text-sm font-medium px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 opacity-90">
            <PaperClipOutlined />
            Drop to attach resource
          </div>
        </div>
      )}

      {/* Chat Input */}
      <div className="p-4 border-t border-border bg-card flex-shrink-0">
        {/* Attached resource chips */}
        {attachedResources.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {attachedResources.map((resource) => (
              <span
                key={`${resource.resourceType}-${resource.id}`}
                className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 bg-primary/5 border border-primary/20 rounded-md text-xs text-primary max-w-[160px] group"
              >
                <PaperClipOutlined className="flex-shrink-0 text-[10px]" />
                <span className="truncate">{resource.title}</span>
                <button
                  type="button"
                  onClick={() => onRemoveResource?.(resource.id, resource.resourceType)}
                  className="flex-shrink-0 ml-0.5 p-0.5 rounded hover:bg-primary/20 text-primary hover:text-primary transition-colors"
                  title="Remove attachment"
                >
                  <CloseOutlined className="text-[9px]" />
                </button>
              </span>
            ))}
          </div>
        )}

        <form onSubmit={onSubmit}>
          <div className="flex items-center gap-2 bg-background rounded-lg p-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={
                inputDisabled !== undefined ? inputDisabled : sending || loading
              }
              placeholder={derivedPlaceholder}
              className="flex-1 bg-transparent border-none outline-none text-sm placeholder-muted-foreground px-2 py-1"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  onSendMessage();
                }
              }}
            />
            <button
              type="submit"
              disabled={
                !query.trim() ||
                (inputDisabled !== undefined ? inputDisabled : sending || loading)
              }
              className="bg-black text-white w-7 h-7 rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors duration-200 disabled:bg-muted-foreground/30 disabled:cursor-not-allowed"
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
    </div>
  );
}
