import React, { createContext, useContext, ReactNode } from "react";
import {
  useWebSocket,
  WebSocketOptions,
  UseWebSocketReturn,
  WebSocketMessage,
} from "./useWebSocket";

type WebSocketContextType = UseWebSocketReturn | null;

const WebSocketContext = createContext<WebSocketContextType>(null);

export interface WebSocketProviderProps {
  children: ReactNode;
  options: WebSocketOptions;
}

export function WebSocketProvider({
  children,
  options,
}: WebSocketProviderProps) {
  const webSocket = useWebSocket(options);

  return (
    <WebSocketContext.Provider value={webSocket}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocketContext(): UseWebSocketReturn {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error(
      "useWebSocketContext must be used within a WebSocketProvider"
    );
  }
  return context;
}

// Specialized hook for protocol chat
export function useProtocolChatWebSocket(
  protocolId: number,
  endpoint: string,
  options?: Partial<WebSocketOptions>
) {
  const url = `${window.location.protocol === "https:" ? "wss" : "ws"}://${window.location.host
    }${endpoint}`;

  return useWebSocket({
    url,
    shouldReconnect: true,
    reconnectInterval: 3000,
    maxReconnectAttempts: 5,
    debug: process.env.NODE_ENV === "development",
    ...options,
  });
}

// Message type definitions for type safety
export interface ProtocolChatMessage extends WebSocketMessage {
  type:
  | "error"
  | "status"
  | "data"
  | "output"
  | "tool_call_start"
  | "tool_call"
  | "done";
  message: string;
}

// Helper hook for protocol chat with predefined handlers
export function useProtocolChat(
  protocolId: number,
  handlers: {
    onError?: (message: string) => void;
    onExpiredToken?: () => void;
    onProcessingStart?: () => void;
    onProcessingComplete?: () => void;
    onDataReceived?: (message: string) => void;
    onStreamingReceived?: (message: string) => void;
    // NEW: progress/unknown messages
    onProgress?: (payload: ProtocolChatMessage) => void;
  },
  endpoint?: string
) {
  const webSocket = useProtocolChatWebSocket(
    protocolId,
    endpoint ? endpoint : `/ws/abp/protocol/${protocolId}/ws`,
    {
      onMessage: (data: WebSocketMessage) => {
        const chatData = data as ProtocolChatMessage;

        const safeParseJSON = (input: unknown): any | null => {
          if (typeof input !== "string") return null;
          try {
            return JSON.parse(input);
          } catch {
            return null;
          }
        };

        switch (chatData.type) {
          case "error":
            if (chatData.message === "expired") {
              handlers.onExpiredToken?.();
            } else {
              handlers.onError?.(chatData.message);
              // surface the error also as progress under "Analyzing..."
              handlers.onProgress?.(chatData);
            }
            break;

          case "status":
            if (chatData.message === "processing") {
              handlers.onProcessingStart?.();
            } else if (chatData.message === "complete") {
              handlers.onProcessingComplete?.();
            } else {
              handlers.onProgress?.(chatData);
            }
            break;

          case "data":
            handlers.onDataReceived?.(chatData.message);
            break;

          case "output": {
            const parsed = safeParseJSON(chatData.message);
            const content =
              parsed && typeof parsed.content === "string" ? parsed.content : null;

            // If streaming content is empty, show a corresponding progress line instead
            if (!content || content.trim() === "") {
              handlers.onProgress?.(chatData);
            } else {
              handlers.onStreamingReceived
                ? handlers.onStreamingReceived(chatData.message)
                : console.log(chatData.message);
            }
            break;
          }

          case "tool_call_start":
          case "tool_call":
          case "done":
            handlers.onProgress?.(chatData);
            break;

          default:
            handlers.onProgress?.(chatData);
        }
      },
      onError: () => {
        handlers.onError?.("Connection error occurred");
      },
      onClose: (event) => {
        if (event.code !== 1000) {
          handlers.onError?.("Connection lost");
        }
      },
      authRequired: true,
      enabled: true,
      debug: true,
    }
  );

  const sendChatMessage = (conversationId: number, message: string) => {
    return webSocket.sendJsonMessage({
      conversation_id: conversationId,
      message: message,
    });
  };

  return {
    ...webSocket,
    sendChatMessage,
  };
}
