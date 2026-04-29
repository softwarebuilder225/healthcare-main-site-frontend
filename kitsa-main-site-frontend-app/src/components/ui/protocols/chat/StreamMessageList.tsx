import React, { useEffect, useRef, useCallback, useLayoutEffect } from "react";
import type { GenerationStateMap, StreamItem } from "./StreamTypes";
import type { ResourceItem } from "@/types/chat-resources";
import StreamAgentBubble from "@/components/ui/protocols/chat/StreamAgentBubble";
import StreamUserBubble from "@/components/ui/protocols/chat/StreamUserBubble";
import StreamGenerationCard from "@/components/ui/protocols/chat/StreamGenerationCard";
import { StreamProcessingIndicator } from "@/components/ui/protocols/chat/StreamProcessingIndicator";
import StreamThinkingItem from "@/components/ui/protocols/chat/StreamThinkingItem";
import { StreamToolCallPill } from "@/components/ui/protocols/chat/StreamToolCallPill";

interface Props {
  items: StreamItem[];
  generationStates: GenerationStateMap;
  user?: { name?: string; image?: string | null } | null;
  datahubItemsForLookup?: ResourceItem[];
  kbItemsForLookup?: ResourceItem[];
  onFollowUpClick?: (q: string) => void;
  onGenerationDownload?: (s3Key: string, url: string) => void;
  onGenerationRetry?: () => void;
  onGenerationAnswerSubmit?: (
    answers: Record<string, string>,
    mode: "free_text" | "confirm_reject"
  ) => void;
  hasMoreOlder?: boolean;
  isLoadingOlder?: boolean;
  olderLoadError?: string | null;
  onLoadOlder?: () => void | Promise<void>;
  className?: string;
}

/**
 * Renders the full list of stream items in order.
 * Auto-scrolls to bottom on new items.
 */
// How many pixels from the bottom counts as "at the bottom"
const SCROLL_THRESHOLD = 80;
const LOAD_OLDER_THRESHOLD = 160;

export function StreamMessageList({
  items,
  generationStates,
  user,
  datahubItemsForLookup = [],
  kbItemsForLookup = [],
  onFollowUpClick,
  onGenerationDownload,
  onGenerationRetry,
  onGenerationAnswerSubmit,
  hasMoreOlder = false,
  isLoadingOlder = false,
  olderLoadError = null,
  onLoadOlder,
  className = "",
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const preserveScrollHeightRef = useRef<number | null>(null);
  // true  → user is near the bottom → auto-scroll is active
  // false → user has scrolled up    → auto-scroll is paused
  const isAtBottomRef = useRef(true);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "auto") => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  const checkIfAtBottom = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    isAtBottomRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight <= SCROLL_THRESHOLD;
  }, []);

  const maybeLoadOlder = useCallback(() => {
    const el = scrollRef.current;
    if (!el || !onLoadOlder || !hasMoreOlder || isLoadingOlder) return;
    if (el.scrollTop > LOAD_OLDER_THRESHOLD) return;

    preserveScrollHeightRef.current = el.scrollHeight;
    void onLoadOlder();
  }, [hasMoreOlder, isLoadingOlder, onLoadOlder]);

  const handleScroll = useCallback(() => {
    checkIfAtBottom();
    maybeLoadOlder();
  }, [checkIfAtBottom, maybeLoadOlder]);

  // Re-enable auto-scroll when the user scrolls back to the bottom; load older
  // pages when they approach the top.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    const previousHeight = preserveScrollHeightRef.current;
    if (!el || previousHeight == null) return;

    const heightDelta = el.scrollHeight - previousHeight;
    el.scrollTop += heightDelta;
    preserveScrollHeightRef.current = null;
    checkIfAtBottom();
  }, [items.length, checkIfAtBottom]);

  useEffect(() => {
    if (!isLoadingOlder) {
      preserveScrollHeightRef.current = null;
    }
  }, [isLoadingOlder]);

  // Scroll to bottom only when already pinned there
  useEffect(() => {
    if (isAtBottomRef.current) {
      scrollToBottom();
    }
  }, [items, scrollToBottom]);

  // Always scroll to bottom when a new user message is added (i.e. just sent)
  const prevItemCountRef = useRef(items.length);
  useEffect(() => {
    const prev = prevItemCountRef.current;
    prevItemCountRef.current = items.length;
    // A new item was appended and it is a user message → jump to bottom
    if (items.length > prev && items[items.length - 1]?.kind === "user") {
      isAtBottomRef.current = true;
      scrollToBottom();
    }
  }, [items, scrollToBottom]);

  const hasContent = items.length > 0;
  const isActiveGenerationItem = (item: StreamItem) => {
    if (item.kind !== "generation") return false;
    const state = generationStates[item.jobId];
    if (!state) return false;
    return (
      state.status === "starting" ||
      state.status === "running" ||
      state.status === "awaiting_user"
    );
  };
  const activeGenerationItems = items.filter(isActiveGenerationItem);
  const displayItems =
    activeGenerationItems.length > 0
      ? [...items.filter((item) => !isActiveGenerationItem(item)), ...activeGenerationItems]
      : items;

  return (
    // min-h-0 is required so that flex-1 + overflow-y-auto actually clips and
    // scrolls rather than expanding the flex item beyond the container height.
    <div ref={scrollRef} className={`min-h-0 ${className}`}>
      <div className="flex flex-col px-4 py-4 min-h-full">
        {(hasMoreOlder || isLoadingOlder || olderLoadError) && hasContent && (
          <div className="flex justify-center pb-3">
            {olderLoadError ? (
              <button
                type="button"
                onClick={() => {
                  const el = scrollRef.current;
                  preserveScrollHeightRef.current = el?.scrollHeight ?? null;
                  void onLoadOlder?.();
                }}
                className="text-xs text-red-600 hover:text-red-700"
              >
                Retry earlier messages
              </button>
            ) : (
              <div
                className={`h-5 w-5 rounded-full border-2 border-border border-t-gray-500 ${
                  isLoadingOlder ? "animate-spin" : "opacity-0"
                }`}
                aria-hidden="true"
              />
            )}
          </div>
        )}
        {!hasContent && (
          <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
            <svg
              width="36"
              height="36"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              className="text-border mb-3"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M8 14s1.5 2 4 2 4-2 4-2" />
              <line x1="9" y1="9" x2="9.01" y2="9" />
              <line x1="15" y1="9" x2="15.01" y2="9" />
            </svg>
            <p className="text-sm text-muted-foreground mb-1">No messages yet</p>
            <p className="text-xs text-muted-foreground">Ask anything about the protocol</p>
          </div>
        )}
        {displayItems.map((item, idx) => {
          const isAgentSide = (kind: string) =>
            ["thinking", "tool_result", "agent", "processing", "generation"].includes(kind);
          const isFirstOfAgentTurn =
            isAgentSide(item.kind) &&
            (idx === 0 || !isAgentSide(displayItems[idx - 1].kind));

          const agentLogo = isFirstOfAgentTurn ? (
            <div className="flex items-center gap-2 mt-3 mb-1">
              <div className="w-6 h-6 rounded overflow-hidden flex-shrink-0">
                <img src="/images/Logo/logo-small.png" alt="Agent" className="w-full h-full object-cover" />
              </div>
              <span className="text-xs font-semibold text-black">KScribe</span>
            </div>
          ) : null;

          switch (item.kind) {
            case "user":
              return (
                <StreamUserBubble
                  key={item.message.id}
                  message={item.message}
                  user={user}
                  datahubItems={datahubItemsForLookup}
                  kbItems={kbItemsForLookup}
                />
              );

            case "thinking":
              return (
                <React.Fragment key={item.id}>
                  {agentLogo}
                  <StreamThinkingItem
                    id={item.id}
                    content={item.content}
                    isStreaming={item.isStreaming}
                  />
                </React.Fragment>
              );

            case "tool_result":
              return (
                <React.Fragment key={item.toolCall.id}>
                  {agentLogo}
                  <StreamToolCallPill toolCall={item.toolCall} />
                </React.Fragment>
              );

            case "agent":
              return (
                <React.Fragment key={item.message.id}>
                  {agentLogo}
                  <StreamAgentBubble
                    message={item.message}
                    onFollowUpClick={onFollowUpClick}
                  />
                </React.Fragment>
              );

            case "processing":
              return (
                <React.Fragment key="processing">
                  {agentLogo}
                  <StreamProcessingIndicator />
                </React.Fragment>
              );

            case "generation":
              return (
                <StreamGenerationCard
                  key={`generation-${item.jobId}`}
                  state={generationStates[item.jobId]}
                  onDownload={onGenerationDownload}
                  onRetry={onGenerationRetry}
                  onAnswerSubmit={onGenerationAnswerSubmit}
                />
              );

            default:
              return null;
          }
        })}
      </div>
    </div>
  );
}
