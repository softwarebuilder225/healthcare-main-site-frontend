import React, { useEffect, useRef } from "react";

import {
  LoadingOutlined,
  MenuOutlined,
  RobotOutlined,
  SendOutlined,
  FileSyncOutlined,
} from "@ant-design/icons";

import { Message } from "@/types/protocol-agent";
import MessageItem from "./MessageItem";
import WritingAnimation from "./WritingAnimation";

interface ChatBoxProps {
  setMobileMenuOpen: (value: boolean) => void;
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
}

export default function ChatBox({
  setMobileMenuOpen,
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
}: ChatBoxProps) {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      (messagesEndRef.current as HTMLElement).scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest",
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  return (
    <>
      <div className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between p-3 pb-4 bg-white border-b">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <MenuOutlined className="text-xl" />
          </button>
          <div className="w-10" />
        </div>

        {/* Document Header */}
        <div className="p-3 border-b bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <button
                onClick={showApprovalContent}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                title="Show Approval Content"
              >
                <FileSyncOutlined className="text-xl" />
              </button>
              <span>{title}</span>
            </div>
          </div>
        </div>

        {/* Document Content */}
        <div className="flex-1 p-6 overflow-y-auto bg-gray-50">
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <RobotOutlined className="text-3xl text-gray-300 mb-3" />
                <p className="text-sm text-gray-500 mb-1">No messages yet</p>
                <p className="text-xs text-gray-400">
                  Ask anything about the protocol
                </p>
              </div>
            ) : (
              <>
                {messages.map((msg: Message, index) => (
                  <MessageItem
                    key={index}
                    message={msg}
                    isAuthenticated={isAuthenticated}
                    user={user}
                    compact={true}
                  />
                ))}
                {sending && (
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-6 h-6 mt-1 rounded flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                      <img
                        src="/images/Logo/logo-small.png"
                        alt="Agent"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 max-w-[85%]">
                      <div className="bg-gray-100 text-gray-800 px-3 py-2 rounded-lg text-sm">
                        <WritingAnimation />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Chat Input */}
          <div className="p-4 border-t border-gray-200">
            <form onSubmit={onSubmit}>
              <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-2">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  disabled={sending || loading}
                  placeholder={
                    loading
                      ? "Loading..."
                      : sending
                      ? "Waiting for reply..."
                      : "Ask anything..."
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
                  disabled={!query.trim() || sending || loading}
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

          <div ref={messagesEndRef} />
        </div>
      </div>
    </>
  );
}
