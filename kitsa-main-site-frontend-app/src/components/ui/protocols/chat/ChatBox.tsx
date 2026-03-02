import React, { useEffect, useRef, useCallback } from "react";

import {
  LoadingOutlined,
  MenuOutlined,
  RobotOutlined,
  SendOutlined,
  ExpandOutlined,
} from "@ant-design/icons";

import { Message } from "@/types/protocol-agent";
import MessageItem from "./MessageItem";

type LayoutMode = "both" | "chatOnly" | "approvalOnly" | "resultsOnly";

interface ChatBoxProps {
  setMobileMenuOpen: (value: boolean) => void;
  /** When hamburger is clicked, open left sidebar expanded (optional, for <1024px) */
  onOpenMobileMenu?: () => void;
  /** When true (<768px), show single-section view and "Approval Content" switch */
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
}: ChatBoxProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  console.log('onSwitchToApproval', onSwitchToApproval)

  // Memoize the follow-up click handler to prevent unnecessary re-renders
  const handleFollowUpClick = useCallback(
    (question: string) => {
      setQuery(question);
    },
    [setQuery]
  );

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  };

  // Scroll to bottom when messages change or when sending status changes
  useEffect(() => {
    // Use setTimeout to ensure DOM has updated
    const timeoutId = setTimeout(() => {
      scrollToBottom();
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [messages, sending]);

  // Initial scroll to bottom when component mounts with messages
  useEffect(() => {
    if (messages?.length > 0) {
      // Use a longer delay for initial load to ensure everything is rendered
      const timeoutId = setTimeout(() => {
        if (messagesEndRef.current) {
          messagesEndRef.current.scrollIntoView({
            behavior: "auto", // Use 'auto' for instant scroll on initial load
            block: "end",
          });
        }
      }, 200);

      return () => clearTimeout(timeoutId);
    }
  }, []); // Only run on mount

  return (
    <>
      <div className="flex-1 flex flex-col h-full">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between gap-2 p-3 pb-4 bg-white border-b">
          <button
            onClick={() =>
              onOpenMobileMenu ? onOpenMobileMenu() : setMobileMenuOpen(true)
            }
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            aria-label="Open menu"
          >
            <MenuOutlined className="text-xl" />
          </button>
          {isNarrowMobile && onSwitchToApproval ? (
            <button
              onClick={onSwitchToApproval}
              className="min-w-0 py-2 px-3 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg border border-gray-200"
            >
              Switch to Approval Content
            </button>
          ) : (
            <div className="w-10 flex-shrink-0" />
          )}
        </div>

        {/* Chat Header */}
        <div
          className={`h-[65px] p-3 ${layoutMode === "chatOnly" && "pt-[13px]"
            } border-b bg-white flex-shrink-0`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    KScribe
                  </h3>
                  <p className="text-xs text-gray-500 truncate">
                    {title && title}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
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
                    className="hidden lg:flex p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors duration-200"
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
                    className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md"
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
        </div>

        {/* Chat Messages */}
        <div
          ref={messagesContainerRef}
          className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 space-y-4 bg-white min-w-0"
        >
          {messages?.length === 0 ? (
            <div className="text-center py-8">
              <RobotOutlined className="text-3xl text-gray-300 mb-3" />
              <p className="text-sm text-gray-500 mb-1">No messages yet</p>
              <p className="text-xs text-gray-400">
                Ask anything about the protocol
              </p>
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
                  // When a follow-up question is clicked, prefill the input
                  onFollowUpClick={handleFollowUpClick}
                />
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Chat Input */}
        <div className="p-4 border-t border-gray-200 bg-white flex-shrink-0">
          <form onSubmit={onSubmit}>
            <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                disabled={
                  inputDisabled !== undefined
                    ? inputDisabled
                    : sending || loading
                }
                placeholder={
                  inputPlaceholder ??
                  (loading
                    ? "Loading..."
                    : sending
                      ? "Waiting for reply..."
                      : "Ask anything...")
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
                disabled={
                  !query.trim() ||
                  (inputDisabled !== undefined
                    ? inputDisabled
                    : sending || loading)
                }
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
      </div>
    </>
  );
}
