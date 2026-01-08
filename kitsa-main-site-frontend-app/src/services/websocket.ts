/**
 * Unified WebSocket Service
 *
 * Single WebSocket connection for all real-time features (chat, notifications, etc.)
 * Uses action-based routing to handle different features.
 *
 * Architecture:
 * - One connection per user (shared across all features)
 * - Cookie-based authentication (no URL params)
 * - Action-based message routing
 * - Multi-tab support (messages broadcast to all user's tabs)
 * - Supports both APB and Website backends
 */

type MessageHandler = (data: any) => void;
type UnsubscribeFn = () => void;

interface WebSocketMessage {
  type: string;
  action: string;
  message?: string;
  [key: string]: any;
}

type BackendType = "apb" | "website";

class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 3000;
  private reconnectDecay = 1.5;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private isManuallyClosed = false;
  private messageHandlers: Map<string, Set<MessageHandler>> = new Map();
  private connectionState: "connecting" | "open" | "closing" | "closed" =
    "closed";
  private onStateChangeCallbacks: Set<(state: string) => void> = new Set();
  private backendType: BackendType = "apb"; // Default to APB

  /**
   * Get WebSocket URL for backend
   * WebSocket connections must go directly to backend (rewrites don't work for WebSocket)
   */
  private getWebSocketUrl(): string {
    // Get backend URL from environment variable
    let backendUrl: string;

    if (this.backendType === "apb") {
      backendUrl = process.env.NEXT_PUBLIC_BACKEND_APB_API_URL || "";
    } else {
      backendUrl = process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL || "";
    }

    if (!backendUrl) {
      console.error(
        `[WebSocketService] Backend URL not configured for ${this.backendType}`
      );
      // Fallback: try to construct from current host (for development)
      const protocol = window.location.protocol === "https:" ? "wss" : "ws";
      const host = window.location.host;
      // Assume backend is on same host but different port (common in dev)
      if (host.includes("localhost")) {
        return `${protocol}://localhost:8000/ws`;
      }
      return `${protocol}://${host}/ws`;
    }

    // Convert HTTP/HTTPS URL to WS/WSS
    const url = new URL(backendUrl);

    // CRITICAL: If the page is loaded over HTTPS, we MUST use WSS
    // even if the backend URL is HTTP. Browsers block insecure WebSocket
    // connections from HTTPS pages for security reasons.
    const isPageHttps = window.location.protocol === "https:";
    const isBackendHttps = url.protocol === "https:";

    // Use WSS if either the page or backend is HTTPS
    const protocol = isPageHttps || isBackendHttps ? "wss" : "ws";

    // Construct WebSocket URL: ws://host:port/ws or wss://host:port/ws
    return `${protocol}://${url.host}/ws`;
  }

  /**
   * Set backend type (apb or website)
   */
  setBackendType(backend: BackendType): void {
    if (this.backendType !== backend) {
      // Disconnect current connection if backend changes
      this.disconnect();
      this.backendType = backend;
    }
  }

  /**
   * Connect to WebSocket
   */
  connect(): void {
    if (
      this.ws?.readyState === WebSocket.OPEN ||
      this.ws?.readyState === WebSocket.CONNECTING
    ) {
      console.log("[WebSocketService] Already connected or connecting");
      return;
    }

    if (this.isManuallyClosed) {
      console.log(
        "[WebSocketService] Connection was manually closed, not reconnecting"
      );
      return;
    }

    const url = this.getWebSocketUrl();
    console.log(`[WebSocketService] Connecting to: ${url}`);
    this.connectionState = "connecting";
    this.notifyStateChange();

    try {
      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        console.log("[WebSocketService] ✅ Connected");
        this.connectionState = "open";
        this.reconnectAttempts = 0;
        this.isManuallyClosed = false;
        this.notifyStateChange();
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          this.handleMessage(message);
        } catch (error) {
          console.error(
            "[WebSocketService] Failed to parse message:",
            error,
            event.data
          );
        }
      };

      this.ws.onerror = (error) => {
        console.error("[WebSocketService] ❌ WebSocket error:", error);
      };

      this.ws.onclose = (event) => {
        console.log(
          `[WebSocketService] 🔌 Disconnected: code=${event.code}, reason=${event.reason}`
        );
        this.connectionState = "closed";
        this.ws = null;
        this.notifyStateChange();

        // Auto-reconnect if not manually closed
        if (
          !this.isManuallyClosed &&
          this.reconnectAttempts < this.maxReconnectAttempts
        ) {
          this.scheduleReconnect();
        }
      };
    } catch (error) {
      console.error("[WebSocketService] Failed to create WebSocket:", error);
      this.connectionState = "closed";
      this.notifyStateChange();
      if (!this.isManuallyClosed) {
        this.scheduleReconnect();
      }
    }
  }

  /**
   * Schedule reconnection with exponential backoff
   */
  private scheduleReconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }

    const delay =
      this.reconnectInterval *
      Math.pow(this.reconnectDecay, this.reconnectAttempts);
    console.log(
      `[WebSocketService] 🔄 Reconnecting in ${delay}ms (attempt ${
        this.reconnectAttempts + 1
      })`
    );

    this.reconnectTimeout = setTimeout(() => {
      if (!this.isManuallyClosed) {
        this.reconnectAttempts++;
        this.connect();
      }
    }, delay);
  }

  /**
   * Handle incoming message and route to appropriate handlers
   */
  private handleMessage(message: WebSocketMessage): void {
    const { action, type } = message;

    // Route by action:type combination
    const key = `${action}:${type}`;
    const handlers = this.messageHandlers.get(key);

    if (handlers) {
      handlers.forEach((handler) => {
        try {
          handler(message);
        } catch (error) {
          console.error(`[WebSocketService] Handler error for ${key}:`, error);
        }
      });
    } else {
      // Also try action-only handlers (for backward compatibility)
      const actionOnlyKey = `${action}:*`;
      const actionHandlers = this.messageHandlers.get(actionOnlyKey);
      if (actionHandlers) {
        actionHandlers.forEach((handler) => {
          try {
            handler(message);
          } catch (error) {
            console.error(
              `[WebSocketService] Handler error for ${actionOnlyKey}:`,
              error
            );
          }
        });
      } else {
        console.warn(`[WebSocketService] No handler for ${key}`);
      }
    }
  }

  /**
   * Subscribe to messages for a specific action and type
   *
   * @param action - Action name (e.g., "my_trials_deliverables_send_chat")
   * @param type - Message type (e.g., "output", "error", "done")
   * @param handler - Handler function
   * @returns Unsubscribe function
   */
  on(action: string, type: string, handler: MessageHandler): UnsubscribeFn {
    const key = `${action}:${type}`;

    if (!this.messageHandlers.has(key)) {
      this.messageHandlers.set(key, new Set());
    }

    this.messageHandlers.get(key)!.add(handler);

    // Auto-connect if not connected
    if (!this.isConnected && !this.isManuallyClosed) {
      this.connect();
    }

    // Return unsubscribe function
    return () => this.off(action, type, handler);
  }

  /**
   * Unsubscribe from messages
   */
  off(action: string, type: string, handler: MessageHandler): void {
    const key = `${action}:${type}`;
    this.messageHandlers.get(key)?.delete(handler);
  }

  /**
   * Send message to WebSocket
   */
  send(data: any): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.error("[WebSocketService] Cannot send - WebSocket not connected");
      return false;
    }

    try {
      this.ws.send(JSON.stringify(data));
      return true;
    } catch (error) {
      console.error("[WebSocketService] Failed to send message:", error);
      return false;
    }
  }

  /**
   * Disconnect WebSocket
   */
  disconnect(): void {
    console.log("[WebSocketService] Disconnect requested");
    this.isManuallyClosed = true;

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.ws) {
      this.connectionState = "closing";
      this.notifyStateChange();
      this.ws.close(1000, "Manual disconnect");
      this.ws = null;
    }

    this.connectionState = "closed";
    this.notifyStateChange();
  }

  /**
   * Reconnect WebSocket
   */
  reconnect(): void {
    console.log("[WebSocketService] Manual reconnect requested");
    this.reconnectAttempts = 0;
    this.isManuallyClosed = false;
    this.disconnect();

    // Connect after a short delay
    setTimeout(() => {
      this.connect();
    }, 100);
  }

  /**
   * Get current connection state
   */
  get state(): string {
    return this.connectionState;
  }

  /**
   * Check if connected
   */
  get isConnected(): boolean {
    return (
      this.connectionState === "open" && this.ws?.readyState === WebSocket.OPEN
    );
  }

  /**
   * Check if connecting
   */
  get isConnecting(): boolean {
    return this.connectionState === "connecting";
  }

  /**
   * Subscribe to connection state changes
   */
  onStateChange(callback: (state: string) => void): UnsubscribeFn {
    this.onStateChangeCallbacks.add(callback);
    return () => {
      this.onStateChangeCallbacks.delete(callback);
    };
  }

  /**
   * Notify state change callbacks
   */
  private notifyStateChange(): void {
    this.onStateChangeCallbacks.forEach((callback) => {
      try {
        callback(this.connectionState);
      } catch (error) {
        console.error("[WebSocketService] State change callback error:", error);
      }
    });
  }

  // ============================================================================
  // CONVENIENCE METHODS FOR SPECIFIC ACTIONS
  // ============================================================================

  /**
   * Send chat message (APB backend)
   */
  sendChatMessage(
    conversationId: number,
    message: string,
    deliverableId: number,
    metadata?: Record<string, any>,
    requestId?: string
  ): boolean {
    return this.send({
      action: "my_trials_deliverables_send_chat",
      conversation_id: conversationId,
      message: message,
      deliverable_id: deliverableId,
      metadata: metadata || {},
      request_id: requestId,
    });
  }

  /**
   * Get conversation status (APB backend)
   */
  getConversationStatus(conversationId: number): boolean {
    return this.send({
      action: "my_trials_deliverables_get_chat_status",
      conversation_id: conversationId,
    });
  }

  /**
   * Send IE split message (Website backend)
   */
  sendIESplit(
    trialId: number,
    sourceCriteria: string,
    confirm: boolean = true
  ): boolean {
    return this.send({
      action: "manage_ie_split",
      trial_id: trialId,
      source_criteria: sourceCriteria,
      confirm: confirm,
    });
  }

  /**
   * Send IE map message (Website backend)
   */
  sendIEMap(
    trialId: number,
    criteriaIdList?: { inclusion?: number[]; exclusion?: number[] },
    generateAll: boolean = false,
    batchSize: number = 10,
    maxWorkers: number = 5
  ): boolean {
    const payload: any = {
      action: "manage_ie_map",
      trial_id: trialId,
      generate_all: generateAll,
      batch_size: batchSize,
      max_workers: maxWorkers,
    };

    if (criteriaIdList) {
      payload.criteria_id_list = criteriaIdList;
    }

    return this.send(payload);
  }
}

// Export singleton instances for each backend
export const websocketService = new WebSocketService(); // APB backend (default)
export const websiteWebSocketService = new WebSocketService(); // Website backend
websiteWebSocketService.setBackendType("website");

// Auto-connect on module load (will connect when first subscription is made)
// But don't connect immediately - wait for first subscription
