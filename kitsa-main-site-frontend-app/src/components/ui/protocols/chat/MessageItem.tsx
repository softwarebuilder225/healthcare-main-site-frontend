import React, { ReactNode } from "react";
import { Message } from "@/types/protocol-agent";
import { UserAvatar } from "../../Avatar";
import ReactMarkdown from "react-markdown";

interface MessageItemProps {
  message: Message;
  isAuthenticated?: boolean;
  user?: { name?: string; image?: string | null } | null;
  compact?: boolean;
}

export default function MessageItem({
  message,
  isAuthenticated = false,
  user,
  compact = false,
}: MessageItemProps) {
  const formatTimestamp = (date: Date) => {
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  if (compact) {
    // Compact version for left sidebar
    return (
      <div
        className={`flex items-start gap-2 mb-3 ${
          message.role === "user" ? "justify-end" : "justify-start"
        }`}
      >
        {message.role !== "user" && (
          <div className="w-6 h-6 mt-1 rounded flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
            <img
              src="/images/Logo/logo-small.png"
              alt="Agent"
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div className="flex-1 max-w-[85%]">
          <div
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`px-3 py-2 rounded-lg text-sm max-w-full ${
                message.role === "user"
                  ? "bg-blue-500 text-white rounded-br-sm"
                  : "bg-gray-100 text-gray-800 rounded-bl-sm"
              }`}
            >
              <div className="whitespace-pre-line leading-relaxed">
                {message.role === "user" ? (
                  message.content
                ) : (
                  <ReactMarkdown
                    components={{
                      a: ({ node, ...props }) => (
                        <a
                          {...props}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline hover:text-blue-800"
                        >
                          {props.children}
                        </a>
                      ),
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                )}
              </div>
            </div>
          </div>
          <div
            className={`text-xs text-gray-500 mt-1 ${
              message.role === "user" ? "text-right" : "text-left"
            }`}
          >
            {formatTimestamp(new Date(message.timestamp))}
          </div>
        </div>
        {message.role === "user" && (
          <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
            <UserAvatar isAuthenticated={isAuthenticated} user={user} />
          </div>
        )}
      </div>
    );
  }

  // Full version for main chat area
  return (
    <div
      className={`flex items-start gap-3 mb-6 ${
        message.role === "user" ? "justify-end" : "justify-start"
      }`}
    >
      {message.role !== "user" && (
        <div className="w-8 h-8 rounded bg-[#BFBFBF] flex items-center justify-center text-white text-sm font-medium">
          A
        </div>
      )}
      <div className="flex-1 max-w-[80%]">
        <div
          className={`flex ${
            message.role === "user" ? "justify-end" : "justify-start"
          }`}
        >
          <div
            className={`px-3 py-2 max-w-full w-fit rounded-2xl shadow-none border-none ${
              message.role === "user"
                ? "bg-blue-500 text-white rounded-br-sm"
                : "bg-gray-100 text-gray-800 rounded-bl-sm"
            }`}
          >
            <div className="whitespace-pre-line leading-relaxed text-sm">
              <div className={message.role === "user" ? "" : "mb-2"}>
                {message.content}
              </div>
            </div>
          </div>
        </div>
        <div
          className={`text-xs text-gray-500 mt-1 ${
            message.role === "user" ? "text-right" : "text-left"
          }`}
        >
          {formatTimestamp(new Date(message.timestamp))}
        </div>
      </div>
      {message.role === "user" && (
        <div className="w-8 h-8 rounded rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
          <UserAvatar isAuthenticated={isAuthenticated} user={user} />
        </div>
      )}
    </div>
  );
}
