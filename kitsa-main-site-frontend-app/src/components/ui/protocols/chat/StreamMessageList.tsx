import React, { useEffect, useRef } from "react";
import type { GenerationState, StreamItem } from "./StreamTypes";
import StreamAgentBubble from "@/components/ui/protocols/chat/StreamAgentBubble";
import StreamUserBubble from "@/components/ui/protocols/chat/StreamUserBubble";
import StreamGenerationCard from "@/components/ui/protocols/chat/StreamGenerationCard";
import { StreamProcessingIndicator } from "@/components/ui/protocols/chat/StreamProcessingIndicator";

interface Props {
  items: StreamItem[];
  generationState: GenerationState;
  user?: { name?: string; image?: string | null } | null;
  onFollowUpClick?: (q: string) => void;
  onGenerationDownload?: (s3Key: string, url: string) => void;
  onGenerationRetry?: () => void;
  onGenerationAnswerSubmit?: (
    answers: Record<string, string>,
    mode: "free_text" | "confirm_reject"
  ) => void;
  className?: string;
}

/**
 * Renders the full list of stream items in order.
 * Auto-scrolls to bottom on new items.
 */
export function StreamMessageList({
  items,
  generationState,
  user,
  onFollowUpClick,
  onGenerationDownload,
  onGenerationRetry,
  className = "",
}: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [items]);

  const hasContent = items.length > 0;

  return (
    // min-h-0 is required so that flex-1 + overflow-y-auto actually clips and
    // scrolls rather than expanding the flex item beyond the container height.
    <div className={`min-h-0 ${className}`}>
      <div className="flex flex-col px-4 py-4 min-h-full">
      {!hasContent && (
        <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            className="text-gray-300 mb-3"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M8 14s1.5 2 4 2 4-2 4-2" />
            <line x1="9" y1="9" x2="9.01" y2="9" />
            <line x1="15" y1="9" x2="15.01" y2="9" />
          </svg>
          <p className="text-sm text-gray-500 mb-1">No messages yet</p>
          <p className="text-xs text-gray-400">Ask anything about the protocol</p>
        </div>
      )}
      {items.map((item) => {
        switch (item.kind) {
          case "user":
            return (
              <StreamUserBubble
                key={item.message.id}
                message={item.message}
                user={user}
              />
            );

          case "agent":
            return (
              <StreamAgentBubble
                key={item.message.id}
                message={item.message}
                onFollowUpClick={onFollowUpClick}
              />
            );

          case "processing":
            return (
              <StreamProcessingIndicator
                key="processing"
                thinkingText={item.thinkingText}
                toolCalls={item.toolCalls}
              />
            );

          case "generation":
            return (
              <StreamGenerationCard
                key="generation"
                state={generationState}
                onDownload={onGenerationDownload}
                onRetry={onGenerationRetry}
              />
            );

          default:
            return null;
        }
      })}
      <div ref={bottomRef} />
      </div>
    </div>
  );
}
