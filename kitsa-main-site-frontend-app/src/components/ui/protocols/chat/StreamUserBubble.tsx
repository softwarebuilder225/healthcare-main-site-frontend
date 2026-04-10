import React, { memo } from "react";
import type { UserMessage } from "@/components/ui/protocols/chat/StreamTypes";

interface Props {
  message: UserMessage;
  user?: { name?: string; image?: string | null } | null;
}

/**
 * User message bubble — right-aligned, blue background.
 */
function StreamUserBubble({ message, user }: Props) {
  const initial = user?.name?.[0]?.toUpperCase() ?? "U";

  return (
    <div className="flex items-end gap-2 mb-3 justify-end">
      <div className="flex flex-col items-end min-w-0 max-w-[85%]">
        <div className="bg-[#1279F8] text-white rounded-2xl rounded-br-md px-4 py-3 text-[14px] leading-relaxed break-words">
          {message.content}
        </div>
        {message.createdAt && (
          <div className="text-xs text-gray-400 mt-1">
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        )}
      </div>

      {/* Avatar */}
      <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
        {user?.image ? (
          <img src={user.image} alt={user.name ?? "User"} className="w-full h-full rounded-full object-cover" />
        ) : (
          <span>{initial}</span>
        )}
      </div>
    </div>
  );
}

export default memo(StreamUserBubble);
