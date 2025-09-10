import { useRef, useState, useEffect, useCallback } from "react";
import { useAuth } from "@/components/contexts/AuthContext";

export type WebSocketMessage = {
  type: string;
  message: string;
  [key: string]: any;
};

export type WebSocketState = "connecting" | "open" | "closing" | "closed";

export type WebSocketOptions = {
  // Connection options
  url: string;
  protocols?: string | string[];

  // Reconnection options
  shouldReconnect?: boolean;
  authRequired?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  reconnectDecay?: number;

  // Message handling
  onOpen?: (event: Event) => void;
  onMessage?: (data: WebSocketMessage, event: MessageEvent) => void;
  onError?: (event: Event) => void;
  onClose?: (event: CloseEvent) => void;

  // Connection lifecycle
  onReconnectStart?: (attempt: number) => void;
  onReconnectStop?: (attempt: number) => void;
  onReconnectFail?: () => void;

  // Custom message parser
  parseMessage?: (event: MessageEvent) => WebSocketMessage;

  // Connection management
  enabled?: boolean;
  debug?: boolean;
};

export type UseWebSocketReturn = {
  socket: WebSocket | null;
  state: WebSocketState;
  isConnected: boolean;
  isConnecting: boolean;
  reconnectAttempts: number;
  sendMessage: (data: any) => boolean;
  sendJsonMessage: (data: object) => boolean;
  connect: () => void;
  disconnect: () => void;
  reconnect: () => void;
};

const DEFAULT_OPTIONS: Partial<WebSocketOptions> = {
  shouldReconnect: true,
  reconnectInterval: 3000,
  maxReconnectAttempts: 5,
  reconnectDecay: 1.5,
  enabled: true,
  debug: false,
};

export function useWebSocket(options: WebSocketOptions): UseWebSocketReturn {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  const [state, setState] = useState<WebSocketState>("closed");
  const [reconnectAttempts, setReconnectAttempts] = useState(0);

  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isManuallyClosedRef = useRef(false);
  const initialConnectionRef = useRef(true);

  const { isAuthenticated } = useAuth();

  const log = (message: string, ...args: any[]) => {
    if (opts.debug) {
      console.log(`[WebSocket] ${message}`, ...args);
    }
  };

  const parseMessage = useCallback(
    (event: MessageEvent): WebSocketMessage => {
      if (opts.parseMessage) {
        return opts.parseMessage(event);
      }

      try {
        return JSON.parse(event.data);
      } catch (error) {
        log("Failed to parse message as JSON:", event.data);
        return { type: "raw", message: event.data };
      }
    },
    [opts.parseMessage]
  );

  const clearReconnectTimeout = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
  };

  const scheduleReconnect = () => {
    if (!opts.shouldReconnect || isManuallyClosedRef.current) {
      return;
    }

    if (
      opts.maxReconnectAttempts &&
      reconnectAttempts >= opts.maxReconnectAttempts
    ) {
      log("Max reconnection attempts reached");
      opts.onReconnectFail?.();
      return;
    }

    const timeout =
      opts.reconnectInterval! *
      Math.pow(opts.reconnectDecay!, reconnectAttempts);
    log(
      `Scheduling reconnect in ${timeout}ms (attempt ${reconnectAttempts + 1})`
    );

    clearReconnectTimeout();
    reconnectTimeoutRef.current = setTimeout(() => {
      if (!isManuallyClosedRef.current) {
        setReconnectAttempts((prev) => prev + 1);
        opts.onReconnectStart?.(reconnectAttempts + 1);
        connectInternal();
      }
    }, timeout);
  };

  const connectInternal = () => {
    // Don't connect if already connected or connecting
    if (
      socketRef.current?.readyState === WebSocket.OPEN ||
      socketRef.current?.readyState === WebSocket.CONNECTING
    ) {
      log("Already connected or connecting, skipping");
      return;
    }

    log("Connecting to:", opts.url);
    setState("connecting");

    try {
      const socket = new WebSocket(opts.url, opts.protocols);
      socketRef.current = socket;

      socket.onopen = (event) => {
        log("Connection opened");
        setState("open");
        setReconnectAttempts(0);
        isManuallyClosedRef.current = false;
        opts.onOpen?.(event);

        if (reconnectAttempts > 0) {
          opts.onReconnectStop?.(reconnectAttempts);
        }
      };

      socket.onmessage = (event) => {
        try {
          const parsedData = parseMessage(event);
          log("Message received:", parsedData);
          opts.onMessage?.(parsedData, event);
        } catch (error) {
          log("Error processing message:", error);
        }
      };

      socket.onerror = (event) => {
        if (!initialConnectionRef.current && opts.onError) {
          opts.onError(event);
        } else if (initialConnectionRef.current) {
          log("Suppressing error callback for initial connection attempt");
        }
      };

      socket.onclose = (event) => {
        log("Connection closed:", event.code, event.reason);
        setState("closed");
        socketRef.current = null;

        // Only call onClose if this is not the initial connection attempt failing
        // event.code 1006 = abnormal closure (connection failed)
        // event.code 1000 = normal closure
        const isConnectionFailure =
          event.code === 1006 || event.code === 1005 || event.code === 1015;

        if (!initialConnectionRef.current && opts.onClose) {
          opts.onClose(event);
        } else if (initialConnectionRef.current && isConnectionFailure) {
          log("Suppressing close callback for initial connection failure");
        } else if (
          initialConnectionRef.current &&
          !isConnectionFailure &&
          opts.onClose
        ) {
          // Still call onClose for normal closures even on initial connection
          opts.onClose(event);
        }

        // Only attempt to reconnect if not manually closed and should reconnect
        if (!isManuallyClosedRef.current && opts.shouldReconnect) {
          scheduleReconnect();
        }
      };
    } catch (error) {
      log("Failed to create WebSocket:", error);
      setState("closed");
      socketRef.current = null;
      if (opts.shouldReconnect && !isManuallyClosedRef.current) {
        scheduleReconnect();
      }
    }
  };

  const connect = useCallback(() => {
    log("Connect requested");
    isManuallyClosedRef.current = false;
    connectInternal();
  }, []);

  const disconnect = useCallback(() => {
    log("Disconnect requested");
    isManuallyClosedRef.current = true;
    clearReconnectTimeout();

    if (socketRef.current) {
      if (
        socketRef.current.readyState === WebSocket.OPEN ||
        socketRef.current.readyState === WebSocket.CONNECTING
      ) {
        socketRef.current.close(1000, "Manual disconnect");
      }
      socketRef.current = null;
    }

    setState("closed");
  }, []);

  const reconnect = useCallback(() => {
    log("Manual reconnect requested");
    setReconnectAttempts(0);
    clearReconnectTimeout();
    initialConnectionRef.current = false; // Manual reconnects should show errors

    // Close existing connection if any
    if (socketRef.current) {
      socketRef.current.close(1000, "Manual reconnect");
      socketRef.current = null;
    }

    setState("closed");
    isManuallyClosedRef.current = false;

    // Connect after a short delay to ensure cleanup
    setTimeout(() => {
      connectInternal();
    }, 100);
  }, []);

  const sendMessage = useCallback((data: any): boolean => {
    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
      log("Cannot send message - WebSocket not connected");
      return false;
    }

    try {
      socketRef.current.send(data);
      log("Message sent:", data);
      return true;
    } catch (error) {
      log("Failed to send message:", error);
      return false;
    }
  }, []);

  const sendJsonMessage = useCallback(
    (data: object): boolean => {
      try {
        return sendMessage(JSON.stringify(data));
      } catch (error) {
        log("Failed to serialize message:", error);
        return false;
      }
    },
    [sendMessage]
  );

  // Main effect to handle connection
  useEffect(() => {
    log("Effect running - enabled:", opts.enabled, "url:", opts.url);

    if (opts.enabled) {
      if (opts.authRequired && !isAuthenticated) {
        log("Requires to auth. Skipping");
        return;
      }

      isManuallyClosedRef.current = false;
      connectInternal();
    } else {
      disconnect();
    }

    // Cleanup when effect re-runs or component unmounts
    return () => {
      log("Cleaning up WebSocket connection");
      clearReconnectTimeout();
      if (socketRef.current) {
        socketRef.current.close(1000, "Effect cleanup");
        socketRef.current = null;
      }
      setState("closed");
    };
  }, [opts.enabled, opts.url, opts.authRequired, isAuthenticated]); // Only re-run when these change

  return {
    socket: socketRef.current,
    state,
    isConnected: state === "open",
    isConnecting: state === "connecting",
    reconnectAttempts,
    sendMessage,
    sendJsonMessage,
    connect,
    disconnect,
    reconnect,
  };
}
