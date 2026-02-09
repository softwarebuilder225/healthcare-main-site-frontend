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
  | "done";
  action: string;
  message?: string;
  content?: string;
  conversation_id?: number;
  deliverable_id?: number;
  metadata?: any;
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
        handlers.onProgress?.(data);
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
