/**
 * Unified Social Feed Hook
 *
 * Uses the unified WebSocketService for website backend with action-based routing.
 * Handles real-time social feed updates.
 */

import { useEffect, useRef, useState, useCallback } from "react";
import { websiteWebSocketService } from "@/services/websocket";

export interface SocialFeedMessage {
  type: "feed_data" | "error" | "status";
  action: string;
  data?: any[];
  pagination?: {
    page: number;
    limit: number;
    total_count: number;
    total_pages: number;
  };
  request_id?: string;
  message?: string;
  [key: string]: any;
}

/**
 * Unified Social Feed Hook
 *
 * Uses the unified WebSocketService for website backend.
 * Actions: social_feed_get
 */
export function useSocialFeed(
  handlers: {
    onError?: (message: string) => void;
    onExpiredToken?: () => void;
    onFeedDataReceived?: (data: any[], pagination?: any, requestId?: string) => void;
    onProgress?: (payload: SocialFeedMessage) => void;
  }
) {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const unsubscribeRefs = useRef<Array<() => void>>([]);

  // Connect on mount
  useEffect(() => {
    websiteWebSocketService.connect();

    // Subscribe to connection state changes
    const unsubState = websiteWebSocketService.onStateChange((state) => {
      setIsConnected(state === "open");
      setIsConnecting(state === "connecting");
    });

    setIsConnected(websiteWebSocketService.isConnected);
    setIsConnecting(websiteWebSocketService.isConnecting);

    // Subscribe to social feed responses
    const feedAction = "social_feed_get";

    // Handle feed data responses
    const unsubFeedData = websiteWebSocketService.on(
      feedAction,
      "feed_data",
      (data: SocialFeedMessage) => {
        console.log("[SocialFeedHook] Received feed_data message:", {
          action: data.action,
          type: data.type,
          request_id: data.request_id,
          dataLength: data.data?.length || 0,
          pagination: data.pagination,
        });

        if (data.data) {
          handlers.onFeedDataReceived?.(data.data, data.pagination, data.request_id);
        }
        handlers.onProgress?.(data);
      }
    );

    // Handle error messages
    const unsubError = websiteWebSocketService.on(
      feedAction,
      "error",
      (data: SocialFeedMessage) => {
        const message = data.message || "Unknown error";
        if (
          message === "expired" ||
          message.includes("expired") ||
          message.includes("token") ||
          message.includes("Authentication")
        ) {
          handlers.onExpiredToken?.();
        } else {
          handlers.onError?.(message);
          handlers.onProgress?.(data);
        }
      }
    );

    // Handle status messages
    const unsubStatus = websiteWebSocketService.on(
      feedAction,
      "status",
      (data: SocialFeedMessage) => {
        handlers.onProgress?.(data);
      }
    );

    // Store unsubscribe functions
    unsubscribeRefs.current = [
      unsubState,
      unsubFeedData,
      unsubError,
      unsubStatus,
    ];

    // Cleanup on unmount
    return () => {
      unsubscribeRefs.current.forEach((unsub) => unsub());
      unsubscribeRefs.current = [];
    };
  }, []); // Empty deps - only set up once

  /**
   * Request feed data via WebSocket
   */
  const getFeed = useCallback(
    (page: number = 0, limit: number = 20, requestId?: string) => {
      return websiteWebSocketService.send({
        action: "social_feed_get",
        page,
        limit,
        request_id: requestId,
      });
    },
    []
  );

  return {
    isConnected,
    isConnecting,
    state: websiteWebSocketService.state,
    getFeed,
    connect: () => websiteWebSocketService.connect(),
    disconnect: () => websiteWebSocketService.disconnect(),
    reconnect: () => websiteWebSocketService.reconnect(),
  };
}

