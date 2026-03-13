import React, { useEffect, useRef, useState, useCallback } from "react";
import { websocketService } from "@/services/websocket";

// Message type definitions for type safety
export interface ProtocolChatMessage {
  type:
  | "error"
  | "status"
  | "data"
  | "output"
  | "tool_call_start"
  | "tool_call"
  | "tool_result"
  | "thinking_delta"
  | "conversation_status"
  | "done"
  | "RUN_STARTED"
  | "RUN_ERROR"
  | "RUN_FINISHED"
  // AG-UI / Copilot-style text & tool events
  | "TEXT_MESSAGE_START"
  | "TEXT_MESSAGE_CONTENT"
  | "TEXT_MESSAGE_END"
  | "TOOL_CALL_START"
  | "TOOL_CALL_ARGS"
  | "TOOL_CALL_END"
  | "TOOL_CALL_RESULT"
  | "USAGE"
  | "handshake";
  action: string;
  message?: string;
  content?: string;
  delta?: string; // For TEXT_MESSAGE_CONTENT and TOOL_CALL_ARGS
  conversation_id?: number;
  deliverable_id?: number;
  section_id?: number;
  metadata?: any;
  // AG-UI specific fields
  toolCallName?: string;
  toolCallId?: string;
  messageId?: string;
  timestamp?: number;
  threadId?: string;
  runId?: string;
  [key: string]: any;
}

export interface ConversationStatusMessage extends ProtocolChatMessage {
  type: "conversation_status";
  conversation_id: number;
  status: string;
  can_send_message: boolean;
  time_in_current_status_seconds: number;
  is_stuck: boolean;
}

/**
 * Unified Protocol Chat Hook
 *
 * Uses the unified WebSocketService with action-based routing.
 * Migrated from old multi-endpoint pattern to unified /ws endpoint.
 *
 * Features:
 * - Automatically checks conversation status on mount
 * - Blocks message sending if conversation is stuck
 * - No HTTP polling (pure WebSocket approach)
 */
export function useProtocolChat(
  deliverableId: number,
  sectionId: number,
  handlers: {
    onError?: (message: string) => void;
    onExpiredToken?: () => void;
    onProcessingStart?: () => void;
    onProcessingComplete?: () => void;
    onDataReceived?: (message: string) => void;
    onStreamingReceived?: (message: string) => void;
    onProgress?: (payload: ProtocolChatMessage) => void;
    onConversationStatus?: (status: ConversationStatusMessage) => void;
  }
) {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isStuck, setIsStuck] = useState(false);
  const [canSendMessage, setCanSendMessage] = useState(true);
  const unsubscribeRefs = useRef<Array<() => void>>([]);

  // Connect on mount
  useEffect(() => {
    websocketService.connect();

    // Subscribe to connection state changes
    const unsubState = websocketService.onStateChange((state) => {
      setIsConnected(state === "open");
      setIsConnecting(state === "connecting");
    });

    setIsConnected(websocketService.isConnected);
    setIsConnecting(websocketService.isConnecting);

    // Subscribe to chat message responses
    const chatAction = "my_trials_deliverables_send_chat";
    const statusAction = "my_trials_deliverables_get_chat_status";

    const safeParseJSON = (input: unknown): any | null => {
      if (typeof input !== "string") return null;
      try {
        return JSON.parse(input);
      } catch {
        return null;
      }
    };

    // Handle conversation status responses
    const unsubConversationStatus = websocketService.on(
      statusAction,
      "conversation_status",
      (data: ConversationStatusMessage) => {
        setIsStuck(data.is_stuck || false);
        setCanSendMessage(data.can_send_message && !data.is_stuck);
        handlers.onConversationStatus?.(data);
      }
    );

    // Handle status messages
    const unsubStatus = websocketService.on(
      chatAction,
      "status",
      (data: ProtocolChatMessage) => {
        const message = data.message || "";
        if (message === "processing") {
          handlers.onProcessingStart?.();
        } else if (message === "complete") {
          handlers.onProcessingComplete?.();
        } else {
          handlers.onProgress?.(data);
        }
      }
    );

    // Handle error messages
    const unsubError = websocketService.on(
      chatAction,
      "error",
      (data: ProtocolChatMessage) => {
        const message = data.message || data.content || "Unknown error";
        if (
          message === "expired" ||
          message.includes("expired") ||
          message.includes("token")
        ) {
          handlers.onExpiredToken?.();
        } else {
          handlers.onError?.(message);
          handlers.onProgress?.(data);
        }
      }
    );

    // Handle status action errors
    const unsubStatusError = websocketService.on(
      statusAction,
      "error",
      (data: ProtocolChatMessage) => {
        const message = data.message || data.content || "Unknown error";
        if (
          message === "expired" ||
          message.includes("expired") ||
          message.includes("token")
        ) {
          handlers.onExpiredToken?.();
        } else {
          handlers.onError?.(message);
        }
      }
    );

    // Handle output/streaming messages
    const unsubOutput = websocketService.on(
      chatAction,
      "output",
      (data: ProtocolChatMessage) => {
        // New unified format: content is in data.content or data.message
        const content = data.content || data.message || "";
        if (content && content.trim()) {
          // Send as JSON string to match old format
          const jsonString = JSON.stringify({
            content: content,
            metadata: data.metadata || {},
          });
          handlers.onStreamingReceived?.(jsonString);
        } else {
          handlers.onProgress?.(data);
        }
      }
    );

    // Handle thinking deltas
    const unsubThinking = websocketService.on(
      chatAction,
      "thinking_delta",
      (data: ProtocolChatMessage) => {
        handlers.onProgress?.(data);
      }
    );

    // Handle tool calls
    const unsubToolCallStart = websocketService.on(
      chatAction,
      "tool_call_start",
      (data: ProtocolChatMessage) => {
        handlers.onProgress?.(data);
      }
    );

    const unsubToolCall = websocketService.on(
      chatAction,
      "tool_call",
      (data: ProtocolChatMessage) => {
        handlers.onProgress?.(data);
      }
    );

    const unsubToolResult = websocketService.on(
      chatAction,
      "tool_result",
      (data: ProtocolChatMessage) => {
        handlers.onProgress?.(data);
      }
    );

    // Handle done messages
    const unsubDone = websocketService.on(
      chatAction,
      "done",
      (data: ProtocolChatMessage) => {
        // Keep existing progress behavior
        handlers.onProgress?.(data);

        // Merge final metadata (e.g. follow_up_questions, references_list)
        // into the latest agent message WITHOUT touching the accumulated content.
        if (data.metadata && Object.keys(data.metadata).length > 0) {
          const jsonString = JSON.stringify({
            content: "", // no-op for content
            metadata: data.metadata,
            delta: true, // treat as delta so existing text is preserved
          });
          handlers.onStreamingReceived?.(jsonString);
        }
      }
    );

    // Handle data messages (non-streaming complete response)
    const unsubData = websocketService.on(
      chatAction,
      "data",
      (data: ProtocolChatMessage) => {
        const message = data.message || data.content || "";
        handlers.onDataReceived?.(message);
      }
    );

    // Text streaming from AG-UI: TEXT_MESSAGE_CONTENT (delta-based)
    const unsubTextMessageContent = websocketService.on(
      chatAction,
      "TEXT_MESSAGE_CONTENT",
      (data: ProtocolChatMessage) => {
        const delta =
          (data as any).delta ||
          data.content ||
          data.message ||
          "";
        if (!delta || !String(delta).trim()) return;

        const jsonString = JSON.stringify({
          content: delta,
          metadata: data.metadata || {},
          delta: true, // mark as delta so consumers append instead of replace
        });
        handlers.onStreamingReceived?.(jsonString);
      }
    );

    // TEXT_MESSAGE_START: Create placeholder message for smooth streaming
    const unsubTextMessageStart = websocketService.on(
      chatAction,
      "TEXT_MESSAGE_START",
      (data: ProtocolChatMessage) => {
        // Create placeholder message to ensure smooth streaming
        // Pass messageId so consumers can detect when a second message starts
        // within the same run (e.g. after a display_follow_up_questions tool call).
        const jsonString = JSON.stringify({
          content: "",
          metadata: data.metadata || {},
          delta: false, // Not a delta, just placeholder
          messageId: data.messageId, // key: lets page.tsx detect a new message boundary
        });
        handlers.onStreamingReceived?.(jsonString);

        // Also surface as progress event
        handlers.onProgress?.({
          ...data,
          type: "status",
          message: "processing",
        });
      }
    );

    const unsubTextMessageEnd = websocketService.on(
      chatAction,
      "TEXT_MESSAGE_END",
      (data: ProtocolChatMessage) => {
        handlers.onProgress?.({
          ...data,
          type: "done",
        });
      }
    );

    // AG-UI tool events -> normalize into existing progress types
    const unsubAGToolCallStart = websocketService.on(
      chatAction,
      "TOOL_CALL_START",
      (data: ProtocolChatMessage) => {
        handlers.onProgress?.({
          ...data,
          type: "tool_call_start",
          metadata: {
            ...(data.metadata || {}),
            tool_name:
              (data as any).toolCallName ||
              (data.metadata || {}).tool_name,
          },
        });
      }
    );

    const unsubAGToolCallArgs = websocketService.on(
      chatAction,
      "TOOL_CALL_ARGS",
      (data: ProtocolChatMessage) => {
        // Extract delta if present (tool arguments being built)
        const delta = (data as any).delta || "";
        handlers.onProgress?.({
          ...data,
          type: "tool_call",
          message: delta ? `Building tool arguments...` : undefined,
        });
      }
    );

    // Handle TOOL_CALL_END (optional, for completeness)
    const unsubAGToolCallEnd = websocketService.on(
      chatAction,
      "TOOL_CALL_END",
      (data: ProtocolChatMessage) => {
        handlers.onProgress?.({
          ...data,
          type: "tool_call",
          message: "Tool call completed",
        });
      }
    );

    const unsubAGToolCallResult = websocketService.on(
      chatAction,
      "TOOL_CALL_RESULT",
      (data: ProtocolChatMessage) => {
        handlers.onProgress?.({
          ...data,
          type: "tool_result",
        });
      }
    );

    // Handle RUN_STARTED (run lifecycle event)
    const unsubRunStarted = websocketService.on(
      chatAction,
      "RUN_STARTED",
      (data: ProtocolChatMessage) => {
        handlers.onProcessingStart?.();
      }
    );

    // Handle RUN_FINISHED (run lifecycle event)
    const unsubRunFinished = websocketService.on(
      chatAction,
      "RUN_FINISHED",
      (data: ProtocolChatMessage) => {
        handlers.onProcessingComplete?.();
      }
    );

    // Handle RUN_ERROR (run lifecycle event)
    const unsubRunError = websocketService.on(
      chatAction,
      "RUN_ERROR",
      (data: ProtocolChatMessage) => {
        const errorMsg = data.message || data.content || "An error occurred";
        // Check for token expiration errors
        if (
          errorMsg.includes("ExpiredTokenException") ||
          errorMsg.includes("expired") ||
          errorMsg.includes("token") ||
          errorMsg.toLowerCase().includes("security token")
        ) {
          handlers.onExpiredToken?.();
        } else {
          handlers.onError?.(errorMsg);
        }
      }
    );

    // Store unsubscribe functions
    unsubscribeRefs.current = [
      unsubState,
      unsubConversationStatus,
      unsubStatus,
      unsubError,
      unsubStatusError,
      unsubOutput,
      unsubThinking,
      unsubToolCallStart,
      unsubToolCall,
      unsubToolResult,
      unsubDone,
      unsubData,
      unsubTextMessageContent,
      unsubTextMessageStart,
      unsubTextMessageEnd,
      unsubAGToolCallStart,
      unsubAGToolCallArgs,
      unsubAGToolCallEnd,
      unsubAGToolCallResult,
      unsubRunStarted,
      unsubRunFinished,
      unsubRunError,
    ];

    // Cleanup on unmount
    return () => {
      unsubscribeRefs.current.forEach((unsub) => unsub());
      unsubscribeRefs.current = [];
    };
  }, []); // Empty deps - only set up once

  /**
   * Check conversation status via WebSocket
   */
  const checkConversationStatus = useCallback((conversationId: number) => {
    return websocketService.getConversationStatus(conversationId);
  }, []);

  /**
   * Send chat message (only if not stuck)
   */
  const sendChatMessage = useCallback(
    (
      conversationId: number,
      message: string,
      metadata?: Record<string, any>
    ) => {
      // Block sending if conversation is stuck
      if (isStuck) {
        console.error("Cannot send message - conversation is stuck");
        handlers.onError?.(
          "Conversation is stuck. Please wait or refresh the page."
        );
        return false;
      }

      if (!canSendMessage) {
        console.error(
          "Cannot send message - conversation status does not allow sending"
        );
        handlers.onError?.("Cannot send message at this time. Please wait.");
        return false;
      }

      return websocketService.sendChatMessage(
        conversationId,
        message,
        deliverableId,
        sectionId,
        metadata
      );
    },
    [deliverableId, sectionId, isStuck, canSendMessage, handlers]
  );

  return {
    isConnected,
    isConnecting,
    isStuck,
    canSendMessage,
    state: websocketService.state,
    sendChatMessage,
    checkConversationStatus,
    connect: () => websocketService.connect(),
    disconnect: () => websocketService.disconnect(),
    reconnect: () => websocketService.reconnect(),
  };
}
