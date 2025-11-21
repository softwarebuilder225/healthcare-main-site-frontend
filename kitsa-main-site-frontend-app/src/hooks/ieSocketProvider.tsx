import {
  WebSocketOptions,
  useWebSocket,
  WebSocketMessage,
} from "./useWebSocket";

interface IESplitMessage {
  version_id: number;
  action: string;
  source_criteria: string;
}

// Specialized hook for protocol chat
export function useIESourceWebSocket(
  trialId: string,
  endpoint: string,
  options?: Partial<WebSocketOptions>
) {
  const url = `${window.location.protocol === "https:" ? "wss" : "ws"}://${
    window.location.host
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
export interface IESourceChatMessage extends WebSocketMessage {
  type: "error" | "status" | "data" | "done";
  message: string;
}

// Helper hook for protocol chat with predefined handlers
export function useIESourceChat(
  trialId: string,
  handlers: {
    onError?: (message: string) => void;
    onExpiredToken?: () => void;
    onProcessingStart?: () => void;
    onProcessingComplete?: () => void;
    onDataReceived?: (message: string) => void;
    onStreamingReceived?: (message: string) => void;
    // NEW: progress/unknown messages
    onProgress?: (payload: IESourceChatMessage) => void;
  },
  endpoint?: string
) {
  const webSocket = useIESourceWebSocket(
    trialId,
    endpoint ? endpoint : `/ws/website/manage/ie/${trialId}/ws`,
    {
      onMessage: (data: WebSocketMessage) => {
        const chatData = data as IESourceChatMessage;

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

  const sendChatMessage = (data: IESplitMessage) => {
    return webSocket.sendJsonMessage(data);
  };

  return {
    ...webSocket,
    sendChatMessage,
  };
}
