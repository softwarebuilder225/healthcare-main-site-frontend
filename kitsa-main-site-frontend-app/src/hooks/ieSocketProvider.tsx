/**
 * Unified IE Processing Hook
 *
 * Uses the unified WebSocketService for website backend with action-based routing.
 * Migrated from old multi-endpoint pattern to unified /ws endpoint.
 */

import { useEffect, useRef, useState, useCallback } from "react";
import { websiteWebSocketService } from "@/services/websocket";

export interface IESourceChatMessage {
  type: "error" | "status" | "data" | "output" | "progress" | "done";
  action: string;
  message?: string;
  content?: string;
  trial_id?: number;
  [key: string]: any;
}

/**
 * Unified IE Source Chat Hook
 *
 * Uses the unified WebSocketService for website backend.
 * Actions: manage_ie_split, manage_ie_map
 */
export function useIESourceChat(
  trialId: number,
  handlers: {
    onError?: (message: string) => void;
    onExpiredToken?: () => void;
    onProcessingStart?: () => void;
    onProcessingComplete?: () => void;
    onDataReceived?: (message: string) => void;
    onStreamingReceived?: (message: string) => void;
    onProgress?: (payload: IESourceChatMessage) => void;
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

    // Subscribe to IE split responses
    const splitAction = "manage_ie_split";

    const unsubSplitStatus = websiteWebSocketService.on(
      splitAction,
      "status",
      (data: IESourceChatMessage) => {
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

    const unsubSplitError = websiteWebSocketService.on(
      splitAction,
      "error",
      (data: IESourceChatMessage) => {
        const message = data.message || data.content || "Unknown error";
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

    const unsubSplitOutput = websiteWebSocketService.on(
      splitAction,
      "output",
      (data: IESourceChatMessage) => {
        // Check if this is structured data (final result)
        if (data.trial_criteria_split_data) {
          // This is the final result - send to onDataReceived
          handlers.onDataReceived?.(JSON.stringify(data));
        } else {
          // This is streaming content
          const content = data.content || data.message || "";
          if (content && content.trim()) {
            handlers.onStreamingReceived?.(content);
          } else {
            handlers.onProgress?.(data);
          }
        }
      }
    );

    const unsubSplitData = websiteWebSocketService.on(
      splitAction,
      "data",
      (data: IESourceChatMessage) => {
        // Data messages contain the final result
        const message = data.message || data.content || JSON.stringify(data);
        handlers.onDataReceived?.(message);
      }
    );

    const unsubSplitProgress = websiteWebSocketService.on(
      splitAction,
      "progress",
      (data: IESourceChatMessage) => {
        handlers.onProgress?.(data);
      }
    );

    const unsubSplitDone = websiteWebSocketService.on(
      splitAction,
      "done",
      (data: IESourceChatMessage) => {
        handlers.onProcessingComplete?.();
        handlers.onProgress?.(data);
      }
    );

    // Subscribe to IE map responses
    const mapAction = "manage_ie_map";

    const unsubMapStatus = websiteWebSocketService.on(
      mapAction,
      "status",
      (data: IESourceChatMessage) => {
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

    const unsubMapError = websiteWebSocketService.on(
      mapAction,
      "error",
      (data: IESourceChatMessage) => {
        const message = data.message || data.content || "Unknown error";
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

    const unsubMapOutput = websiteWebSocketService.on(
      mapAction,
      "output",
      (data: IESourceChatMessage) => {
        // Check if this is structured data (final result with inclusion/exclusion)
        if (data.inclusion || data.exclusion) {
          // This is the final result - send to onDataReceived
          handlers.onDataReceived?.(JSON.stringify(data));
        } else {
          // This is streaming content
          const content = data.content || data.message || "";
          if (content && content.trim()) {
            handlers.onStreamingReceived?.(content);
          } else {
            handlers.onProgress?.(data);
          }
        }
      }
    );

    const unsubMapData = websiteWebSocketService.on(
      mapAction,
      "data",
      (data: IESourceChatMessage) => {
        // Data messages contain the final result
        const message = data.message || data.content || JSON.stringify(data);
        handlers.onDataReceived?.(message);
      }
    );

    const unsubMapProgress = websiteWebSocketService.on(
      mapAction,
      "progress",
      (data: IESourceChatMessage) => {
        handlers.onProgress?.(data);
      }
    );

    const unsubMapDone = websiteWebSocketService.on(
      mapAction,
      "done",
      (data: IESourceChatMessage) => {
        handlers.onProcessingComplete?.();
        handlers.onProgress?.(data);
      }
    );

    // Store unsubscribe functions
    unsubscribeRefs.current = [
      unsubState,
      unsubSplitStatus,
      unsubSplitError,
      unsubSplitOutput,
      unsubSplitData,
      unsubSplitProgress,
      unsubSplitDone,
      unsubMapStatus,
      unsubMapError,
      unsubMapOutput,
      unsubMapData,
      unsubMapProgress,
      unsubMapDone,
    ];

    // Cleanup on unmount
    return () => {
      unsubscribeRefs.current.forEach((unsub) => unsub());
      unsubscribeRefs.current = [];
    };
  }, []); // Empty deps - only set up once

  const sendIESplit = useCallback(
    (sourceCriteria: string, confirm: boolean = true) => {
      return websiteWebSocketService.sendIESplit(
        trialId,
        sourceCriteria,
        confirm
      );
    },
    [trialId]
  );

  const sendIEMap = useCallback(
    (
      criteriaIdList?: { inclusion?: number[]; exclusion?: number[] },
      generateAll: boolean = false,
      batchSize: number = 10,
      maxWorkers: number = 5
    ) => {
      return websiteWebSocketService.sendIEMap(
        trialId,
        criteriaIdList,
        generateAll,
        batchSize,
        maxWorkers
      );
    },
    [trialId]
  );

  // Legacy method name for backward compatibility
  const sendChatMessage = useCallback(
    (data: { action: string; [key: string]: any }) => {
      if (data.action === "split") {
        return sendIESplit(data.source_criteria, data.confirm ?? true);
      } else if (data.action === "map") {
        return sendIEMap(
          data.criteria_id_list,
          data.generate_all ?? false,
          data.batch_size ?? 10,
          data.max_workers ?? 5
        );
      }
      return false;
    },
    [sendIESplit, sendIEMap]
  );

  return {
    isConnected,
    isConnecting,
    state: websiteWebSocketService.state,
    sendIESplit,
    sendIEMap,
    sendChatMessage, // Legacy compatibility
    connect: () => websiteWebSocketService.connect(),
    disconnect: () => websiteWebSocketService.disconnect(),
    reconnect: () => websiteWebSocketService.reconnect(),
  };
}
