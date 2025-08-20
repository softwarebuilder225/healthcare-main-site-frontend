import React, { ReactNode } from "react";

import { Message } from "@/types/protocol-agent";
import { UserAvatar } from "../../Avatar";

interface MessageItemProps {
  message: Message;
  isAuthenticated?: boolean;
  user?: { name?: string; image?: string | null } | null;
}

export default function MessageItem({
  message,
  isAuthenticated = false,
  user,
}: MessageItemProps) {
  const formatTimestamp = (date: Date) => {
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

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
