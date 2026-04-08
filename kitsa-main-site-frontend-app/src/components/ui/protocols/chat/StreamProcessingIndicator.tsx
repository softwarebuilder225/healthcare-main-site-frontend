import React from "react";
import { DotEllipsis } from "@/components/ui/protocols/chat/DotEllipsis";

/**
 * Shown between the last user message and the first agent content while
 * waiting for the backend to start streaming.  Once the first thinking /
 * tool-result / text item arrives this indicator is removed from the list.
 */
export function StreamProcessingIndicator() {
  return (
    <div className="flex items-start gap-2 mb-3 justify-start">
      {/* Avatar */}
      <div className="w-6 h-6 mt-1 rounded flex-shrink-0 overflow-hidden">
        <img src="/images/Logo/logo-small.png" alt="Agent" className="w-full h-full object-cover" />
      </div>

      <div className="flex-1 min-w-0 max-w-[85%]">
        <div className="px-3 py-2 rounded-lg rounded-bl-sm bg-gray-100 text-sm text-gray-800 inline-block">
          <span className="italic text-gray-500 inline-flex items-center gap-1">
            <span>Thinking</span>
            <DotEllipsis />
          </span>
        </div>
      </div>
    </div>
  );
}
