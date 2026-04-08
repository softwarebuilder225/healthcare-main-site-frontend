import React, { useEffect, useRef, useCallback } from "react";
import type { GenerationState, StreamItem } from "./StreamTypes";
import StreamAgentBubble from "@/components/ui/protocols/chat/StreamAgentBubble";
import StreamUserBubble from "@/components/ui/protocols/chat/StreamUserBubble";
import StreamGenerationCard from "@/components/ui/protocols/chat/StreamGenerationCard";
import { StreamProcessingIndicator } from "@/components/ui/protocols/chat/StreamProcessingIndicator";
import StreamThinkingItem from "@/components/ui/protocols/chat/StreamThinkingItem";
import { StreamToolCallPill } from "@/components/ui/protocols/chat/StreamToolCallPill";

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
// How many pixels from the bottom counts as "at the bottom"
const SCROLL_THRESHOLD = 80;

export function StreamMessageList({
  items,
  generationState,
  user,
  onFollowUpClick,
  onGenerationDownload,
  onGenerationRetry,
  className = "",
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  // true  → user is near the bottom → auto-scroll is active
  // false → user has scrolled up    → auto-scroll is paused
  const isAtBottomRef = useRef(true);

  const checkIfAtBottom = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    isAtBottomRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight <= SCROLL_THRESHOLD;
  }, []);

  // Re-enable auto-scroll when the user scrolls back to the bottom
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", checkIfAtBottom, { passive: true });
    return () => el.removeEventListener("scroll", checkIfAtBottom);
  }, [checkIfAtBottom]);

  // Scroll to bottom only when already pinned there
  useEffect(() => {
    if (isAtBottomRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [items]);

  // Always scroll to bottom when a new user message is added (i.e. just sent)
  const prevItemCountRef = useRef(items.length);
  useEffect(() => {
    const prev = prevItemCountRef.current;
    prevItemCountRef.current = items.length;
    // A new item was appended and it is a user message → jump to bottom
    if (items.length > prev && items[items.length - 1]?.kind === "user") {
      isAtBottomRef.current = true;
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [items]);

  const hasContent = items.length > 0;

  return (
    // min-h-0 is required so that flex-1 + overflow-y-auto actually clips and
    // scrolls rather than expanding the flex item beyond the container height.
    <div ref={scrollRef} className={`min-h-0 ${className}`}>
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
      {items.map((item, idx) => {
        switch (item.kind) {
          case "user":
            return (
              <StreamUserBubble
                key={item.message.id}
                message={item.message}
                user={user}
              />
            );

          case "thinking":
            return (
              <StreamThinkingItem
                key={item.id}
                id={item.id}
                content={item.content}
                isStreaming={item.isStreaming}
              />
            );

          case "tool_result":
            return (
              <div key={item.toolCall.id} className="flex items-start gap-2 mb-1 justify-start">
                <div className="w-6 h-6 mt-1 rounded flex-shrink-0 overflow-hidden opacity-40">
                  <img src="/images/Logo/logo-small.png" alt="Agent" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0 max-w-[85%]">
                  <StreamToolCallPill toolCall={item.toolCall} />
                </div>
              </div>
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
            return <StreamProcessingIndicator key="processing" />;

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
