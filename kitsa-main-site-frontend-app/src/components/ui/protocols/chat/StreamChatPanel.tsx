"use client";

import React, { memo, useState } from "react";
import type { ResourceItem } from "@/types/chat-resources";
import {
  CHAT_ACTION,
  type InitialMessage,
} from "./StreamTypes";
import { useStreamChat } from "@/components/ui/protocols/chat/useStreamChat";
import { StreamMessageList } from "@/components/ui/protocols/chat/StreamMessageList";
import StreamChatInput from "@/components/ui/protocols/chat/StreamChatInput";

export interface StreamChatPanelProps {
  // ── WebSocket subscriptions ─────────────────────────────────────────────────
  /** Chat WS action. Defaults to `my_trials_deliverables_send_chat`. */
  chatAction?: string;
  /** Generation WS action. If provided, generation events are handled inline. */
  generateAction?: string;
  /** Pipeline event prefix, e.g. `generation` or `validation`. */
  pipelineEventPrefix?: string;

  // ── Context for WS messages ─────────────────────────────────────────────────
  conversationId?: number;
  deliverableId: number;
  sectionId?: number;

  // ── Initial data (from REST API load) ───────────────────────────────────────
  initialMessages?: InitialMessage[];
  initialHasMore?: boolean;
  initialOldestTimestamp?: string | null;
  /**
   * Pass `true` when the REST API returns `chat_status: "in_progress"` so the
   * input is locked on mount (handles the second-tab scenario where a stream is
   * already running in another tab).  Cleared automatically by the WS events.
   */
  initialIsProcessing?: boolean;

  // ── UI customisation ────────────────────────────────────────────────────────
  title?: string;
  inputPlaceholder?: string;
  user?: { name?: string; image?: string | null } | null;
  /** Extra class applied to the root container. */
  className?: string;
  /** Extra class applied to the message list scroll area. */
  listClassName?: string;
  /**
   * Rendered on the right side of the desktop header (`hidden lg:flex`).
   * Use for layout-toggle buttons (expand, show-both, close, etc.).
   */
  headerExtra?: React.ReactNode;
  /**
   * Mobile-only bar: button placed on the LEFT — mirrors the original ChatBox
   * hamburger that opens the sidebar. The bar is suppressed when absent.
   */
  mobileMenuButton?: React.ReactNode;
  /**
   * Mobile-only bar: node placed on the RIGHT — mirrors the original
   * "Approval Workflow" switch button (or a spacer when not applicable).
   */
  mobileRightButton?: React.ReactNode;

  // ── Drag & drop resource attachments ────────────────────────────────────────
  /** Resources currently attached to the next message (managed by the parent). */
  attachedResources?: ResourceItem[];
  /** Called when a resource is dragged onto the input area. */
  onDropResource?: (item: ResourceItem) => void;
  /** Called when the user removes an attached resource chip. */
  onRemoveResource?: (id: number, resourceType: "datahub" | "kb") => void;
  /** Called right after a message is sent — use to clear attached resources. */
  onClearAttachments?: () => void;
  /** Full Data Hub list used to resolve attachment IDs in message history. */
  datahubItemsForLookup?: ResourceItem[];
  /** Full KB list used to resolve attachment IDs in message history. */
  kbItemsForLookup?: ResourceItem[];

  // ── Callbacks ───────────────────────────────────────────────────────────────
  /** Called when the user clicks a follow-up question chip. Default: sends as chat message. */
  onFollowUpClick?: (q: string) => void;
  /** Called when the user clicks "Download Document" in the generation card. */
  onGenerationDownload?: (s3Key: string, url: string) => void;
  /** Called when the user submits answers for generation planning questions. */
  onGenerationAnswerSubmit?: (
    answers: Record<string, string>,
    mode: "free_text" | "confirm_reject",
    jobId?: number | null
  ) => void;
  /** Called when the user retries a failed generation. */
  onGenerationRetry?: () => void;
}

/**
 * StreamChatPanel — universal chat/generation panel.
 *
 * Handles two independent WS event streams via a single hook:
 *
 * 1. **Chat stream** — AG-UI protocol events (REASONING_* / THINKING_*,
 *    TOOL_CALL_*, done, status) rendered as collapsible thinking blocks,
 *    tool call pills, and markdown message bubbles.
 *
 * 2. **Generation stream** — generation_started / generation_stage_* /
 *    generation_complete events rendered as an inline progress card with
 *    live stage + section status, a progress bar, and a download button.
 *
 * Usage:
 * ```tsx
 * <StreamChatPanel
 *   chatAction="my_trials_deliverables_send_chat"
 *   generateAction="my_trials_deliverables_generate_doc"  // optional
 *   deliverableId={42}
 *   sectionId={7}
 *   conversationId={123}
 *   initialMessages={messages}
 *   title="Section Assistant"
 *   onGenerationDownload={handleDownload}
 *   onGenerationAnswerSubmit={handleAnswers}
 * />
 * ```
 */
function StreamChatPanel({
  chatAction = CHAT_ACTION,
  generateAction,
  pipelineEventPrefix,
  conversationId,
  deliverableId,
  sectionId,
  initialMessages = [],
  initialHasMore = false,
  initialOldestTimestamp = null,
  initialIsProcessing = false,
  title,
  inputPlaceholder,
  user,
  className = "",
  listClassName = "",
  headerExtra,
  mobileMenuButton,
  mobileRightButton,
  attachedResources = [],
  onDropResource,
  onRemoveResource,
  onClearAttachments,
  datahubItemsForLookup = [],
  kbItemsForLookup = [],
  onFollowUpClick,
  onGenerationDownload,
  onGenerationAnswerSubmit,
  onGenerationRetry,
}: StreamChatPanelProps) {
  const {
    items,
    isProcessing,
    generationStates,
    hasMoreOlder,
    isLoadingOlder,
    olderLoadError,
    loadOlderMessages,
    sendMessage,
  } = useStreamChat({
    chatAction,
    generateAction,
    pipelineEventPrefix,
    conversationId,
    deliverableId,
    sectionId,
    initialMessages,
    initialHasMore,
    initialOldestTimestamp,
    initialIsProcessing,
  });

  const [inputPrefill, setInputPrefill] = useState<string | undefined>();

  const handleSend = (content: string, datahubIds: number[], kbIds: number[]) => {
    sendMessage(content, datahubIds, kbIds);
  };

  const handleFollowUp = (q: string) => {
    if (onFollowUpClick) {
      onFollowUpClick(q);
    } else {
      setInputPrefill(q);
    }
  };

  const handleGenerationAnswerSubmit = (
    answers: Record<string, string>,
    mode: "free_text" | "confirm_reject",
  ) => {
    const activeStates = Object.values(generationStates);
    const targetState =
      activeStates.find((state) => state.status === "awaiting_user") ||
      activeStates[activeStates.length - 1];
    onGenerationAnswerSubmit?.(answers, mode, targetState?.jobId);
  };

  return (
    <div className={`relative flex-1 flex flex-col h-full overflow-hidden bg-card ${className}`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Helvetica Neue", sans-serif' }}>
      {/* Mobile header bar — mirrors original ChatBox lg:hidden row */}
      {mobileMenuButton && (
        <div className="lg:hidden flex items-center justify-between gap-2 p-3 bg-card border-b flex-shrink-0">
          {mobileMenuButton}
          {mobileRightButton ?? <div className="w-10 flex-shrink-0" />}
        </div>
      )}

      {/* Desktop header — fixed 65 px, matches original ChatBox exactly */}
      <div className="h-[65px] p-3 border-b bg-card flex-shrink-0">
        <div className="flex items-center justify-between h-full">
          {/* Left: branding + title */}
          <div className="flex items-center gap-3 text-sm text-muted-foreground min-w-0">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-foreground">KScribe</h3>
              {title && <p className="text-xs text-muted-foreground truncate">{title}</p>}
            </div>
          </div>

          {/* Right: action buttons — each child controls its own breakpoint visibility */}
          {(headerExtra || isProcessing) && (
            <div className="flex items-center gap-1 flex-shrink-0">
              {isProcessing && (
                <span className="mr-1 inline-flex items-center">
                  <span className="w-1.5 h-1.5 bg-primary/80 rounded-full animate-pulse" />
                </span>
              )}
              {headerExtra}
            </div>
          )}
        </div>
      </div>

      {/* Message list */}
      <StreamMessageList
        items={items}
        generationStates={generationStates}
        user={user}
        datahubItemsForLookup={datahubItemsForLookup}
        kbItemsForLookup={kbItemsForLookup}
        onFollowUpClick={handleFollowUp}
        onGenerationDownload={onGenerationDownload}
        onGenerationRetry={onGenerationRetry}
        onGenerationAnswerSubmit={handleGenerationAnswerSubmit}
        hasMoreOlder={hasMoreOlder}
        isLoadingOlder={isLoadingOlder}
        olderLoadError={olderLoadError}
        onLoadOlder={loadOlderMessages}
        className={`flex-1 overflow-y-auto ${listClassName}`}
      />

      {/* Input */}
      <StreamChatInput
        onSend={handleSend}
        disabled={isProcessing}
        placeholder={inputPlaceholder}
        attachedResources={attachedResources}
        onDropResource={onDropResource}
        onRemoveResource={onRemoveResource}
        onAfterSend={onClearAttachments}
        prefillValue={inputPrefill}
      />

    </div>
  );
}

export default memo(StreamChatPanel);
