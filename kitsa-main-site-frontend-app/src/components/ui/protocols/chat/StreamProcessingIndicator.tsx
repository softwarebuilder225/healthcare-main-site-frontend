import React from "react";
import { DotEllipsis } from "@/components/ui/protocols/chat/DotEllipsis";
import { StreamToolCallPill } from "@/components/ui/protocols/chat/StreamToolCallPill";
import type { ToolCall } from "@/components/ui/protocols/chat/StreamTypes";

interface Props {
  thinkingText: string;
  toolCalls: ToolCall[];
}

/**
 * Shown while the agent is processing.
 * Displays: live thinking text (if any) + active tool calls + animated dots.
 */
export function StreamProcessingIndicator({ thinkingText, toolCalls }: Props) {
  const hasThinking = thinkingText.trim().length > 0;
  const hasTools = toolCalls.length > 0;

  return (
    <div className="flex items-start gap-2 mb-3 justify-start">
      {/* Avatar */}
      <div className="w-6 h-6 mt-1 rounded flex-shrink-0 overflow-hidden">
        <img src="/images/Logo/logo-small.png" alt="Agent" className="w-full h-full object-cover" />
      </div>

      <div className="flex-1 min-w-0 max-w-[85%]">
        {/* Tool call pills (active) */}
        {hasTools && (
          <div className="mb-2 flex flex-wrap">
            {toolCalls.map((tc) => (
              <StreamToolCallPill key={tc.id} toolCall={tc} />
            ))}
          </div>
        )}

        {/* Bubble */}
        <div className="px-3 py-2 rounded-lg rounded-bl-sm bg-gray-100 text-sm text-gray-800 inline-block">
          {hasThinking ? (
            <div>
              <p className="text-xs text-gray-500 italic mb-1.5">Thinking…</p>
              <p className="text-xs text-gray-600 font-mono max-h-20 overflow-hidden leading-relaxed whitespace-pre-wrap line-clamp-4">
                {thinkingText}
              </p>
            </div>
          ) : (
            <span className="italic text-gray-500 inline-flex items-center gap-1">
              <span>Thinking</span>
              <DotEllipsis />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
