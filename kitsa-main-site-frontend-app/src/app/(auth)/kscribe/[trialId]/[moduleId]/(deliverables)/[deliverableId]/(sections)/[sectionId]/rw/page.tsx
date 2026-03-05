"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";

import {
  enterProtocolSectionChat,
  filterProtocolSectionChatHistory,
  getProtocolConverstion,
  myTrialsDetail,
  retrieveMyTrialsSection,
  retrieveProtocolSectionContent,
  updateProtocolSectionContent,
  updateProtocolSectionContentLock,
  retrieveWorkflowDetails,
  updateWorkflowStatus,
  retrieveWorkflowActivities,
  startNewChat,
  deleteConversation,
} from "@/app/api/my-protocols";
import {
  getComments,
  addComment,
  replyComment,
  editComment,
  deleteComment,
  getFeedbacks,
  updateFeedback,
  deleteFeedback,
} from "@/app/api/my-protocols/comments";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import {
  Conversation,
  Message,
  ConversationHistoryItem,
  SectionComment,
  ProtocolSection,
  ProtocolSectionContent,
  WorkflowStage,
  SectionEvent,
  WorkflowStageAction,
} from "@/types/protocol-agent";
import { useAuth } from "@/components/contexts/AuthContext";
import { showSuccessToast } from "@/components/ui/Toast";
import NewChatModal from "@/components/ui/protocols/chat/NewChatModal";
import ChatHistoryModal from "@/components/ui/protocols/chat/ChatHistoryModal";
import ChatLeftSideBar from "@/components/ui/protocols/chat/ChatLeftSidebar";
import ChatRightSideBar from "@/components/ui/protocols/chat/ChatRightSidebar";
import ChatHeader from "@/components/ui/protocols/chat/ChatHeader";
import ApprovalContent from "@/components/ui/protocols/chat/ApprovalContent";
import ChatBox from "@/components/ui/protocols/chat/ChatBox";
import type { MyTrial } from "@/types/my-trials";
import { OAuthUser } from "@/types/auth";
import { ActiveOrgUser } from "@/types/user";
import { getCustomerOrgUsers } from "@/app/api/organization";

// Import the new WebSocket hook
import { useProtocolChat } from "@/hooks/chatSocketProvider";
import ContentVersionModal from "@/components/ui/protocols/chat/ContentVersionModal";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ChatBoxSkeleton from "@/components/ui/protocols/chat/ChatBoxSkeleton";
import ApprovalSkeleton from "@/components/ui/protocols/chat/ApprovalSkeleton";

type LayoutMode = "both" | "chatOnly" | "approvalOnly";

export default function MyTrialDeliverableSectionResearchWorkflowPage({
  params,
}: {
  params: { trialId: number; moduleId: number; deliverableId: number; sectionId: number };
}) {
  const { isAuthenticated, user, logout } = useAuth();
  const { trialId, moduleId, deliverableId, sectionId } = params;

  // Replace the single loading flag with staged loading flags
  const [coreLoading, setCoreLoading] = useState(true);
  const [conversationsLoading, setConversationsLoading] = useState(true);
  const [chatLoading, setChatLoading] = useState(false);

  const [query, setQuery] = useState("");
  const [newChatCreating, setNewChatCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [loadingContentVersion, setLoadingContentVersion] = useState(false);

  const LAYOUT_MODE_KAY = "analysis-layout-mode";
  const LEFT_SIDEBAR_COLLAPSED_KEY = "analysis-left-sidebar-collapsed";
  const RIGHT_SIDEBAR_COLLAPSED_KEY = "analysis-right-sidebar-collapsed";

  // Layout state - replaces showChat
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(LAYOUT_MODE_KAY);
      if (
        stored === "chatOnly" ||
        stored === "approvalOnly" ||
        stored === "both"
      ) {
        return stored as LayoutMode;
      }
    }
    return "both";
  });

  // Sidebar states
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState<boolean>(
    () => {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem(LEFT_SIDEBAR_COLLAPSED_KEY);
        return stored === "true";
      }
      return true;
    }
  );
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState<boolean>(
    () => {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem(RIGHT_SIDEBAR_COLLAPSED_KEY);
        return stored === "true";
      }
      return true;
    }
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSidebarTarget, setMobileSidebarTarget] = useState<
    "left" | "right" | null
  >(null);
  const [mobileActiveSection, setMobileActiveSection] = useState<
    "chat" | "approval"
  >("chat");
  const [isNarrowMobile, setIsNarrowMobile] = useState(false);

  // Modal states
  const [showStartModal, setShowStartModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showContentVersionModal, setShowContentVersionModal] = useState(false);
  const [showDeleteConversationModal, setShowDeleteConversationModal] =
    useState(false);
  const [conversationToDelete, setConversationToDelete] =
    useState<ConversationHistoryItem | null>(null);

  // Data states
  const [history, setHistory] = useState<ConversationHistoryItem[]>([]);
  const [currentConversation, setCurrentConversation] =
    useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [trialDetails, setTrialDetails] = useState<MyTrial | null>(null);
  const [section, setSection] = useState<ProtocolSection | null>(null);
  const [sectionContent, setSectionContent] =
    useState<ProtocolSectionContent | null>(null);
  const [workflowStages, setWorkflowStages] = useState<WorkflowStage[]>([]);
  const [currentWorkflowStage, setCurrentWorkflowStage] =
    useState<WorkflowStage | null>(null);

  // Comment states
  const [comments, setComments] = useState<SectionComment[]>([]);
  const [selectedComment, setSelectedComment] = useState<SectionComment | null>(
    null
  );
  const [events, setEvents] = useState<SectionEvent[]>([]);
  const [contentVersions, setContentVersions] = useState<
    ProtocolSectionContent[]
  >([]);
  const [selectedContentVersion, setSelectedContentVersion] =
    useState<ProtocolSectionContent | null>(null);
  const [feedbackItems, setFeedbackItems] = useState<SectionComment[]>([]);
  const [replyToComment, setReplyToComment] = useState<number | null>(null);
  const [newFeedback, setNewFeedback] = useState("");
  const [selectedText, setSelectedText] = useState("");
  const [selectedRange, setSelectedRange] = useState<any | null>(null);
  const [orgMembers, setOrgMembers] = useState<ActiveOrgUser[]>([]);
  const [chatStatus, setChatStatus] = useState<string>("active");
  const statusCheckedRef = useRef<number | null>(null); // Track which conversation_id we've checked status for
  const isRefreshingRef = useRef(false); // Prevent concurrent refresh calls
  const lastSentConversationIdRef = useRef<number | null>(null); // Track which conversation this tab last sent a message for
  const suppressAnalyzingRef = useRef(false); // Suppress "Analyzing..." placeholder after mid-stream refresh
  const manuallySelectedConversationIdRef = useRef<number | null>(null); // Track manually selected conversation
  const currentConversationIdRef = useRef<number | null>(null); // Track current conversation ID for refresh logic

  const normalizeConversationResponse = useCallback((response: any) => {
    if (!response) return null;
    return response.conversation ?? response;
  }, []);

  const extractChatStatus = useCallback((response: any) => {
    if (!response) return "active";
    return (
      response.chat_status ??
      response.status ??
      response?.conversation?.chat_status ??
      response?.conversation?.status ??
      "active"
    );
  }, []);

  const refreshConversationData = useCallback(async (): Promise<void> => {
    // Prevent concurrent refresh calls
    if (isRefreshingRef.current) {
      return;
    }

    isRefreshingRef.current = true;
    try {
      const [conversationResponse, historyData] = await Promise.all([
        enterProtocolSectionChat({
          deliverable_id: deliverableId,
          section_id: sectionId,
        }),
        filterProtocolSectionChatHistory({
          deliverable_id: deliverableId,
          section_id: sectionId,
        }),
      ]);

      const normalizedConversation =
        normalizeConversationResponse(conversationResponse);

      // If user has manually selected a different conversation, don't switch to newest
      const manuallySelectedId = manuallySelectedConversationIdRef.current;
      const currentConversationId = currentConversationIdRef.current;

      if (
        manuallySelectedId &&
        normalizedConversation?.conversation_id !== manuallySelectedId &&
        currentConversationId === manuallySelectedId
      ) {
        // User has manually selected a different conversation that's still active
        // Only update history, don't change current conversation
        if (historyData && historyData.length) {
          setHistory(historyData);
        }
        // Update status from the newest conversation but keep the manually selected one
        setChatStatus(extractChatStatus(conversationResponse));
      } else {
        // No manual selection, or it matches the newest, or current conversation changed
        // Proceed normally and update manual selection to match
        setCurrentConversation(normalizedConversation);
        setMessages(normalizedConversation?.messages ?? []);
        if (normalizedConversation) {
          manuallySelectedConversationIdRef.current = normalizedConversation.conversation_id;
          currentConversationIdRef.current = normalizedConversation.conversation_id;
        }
        if (historyData && historyData.length) {
          if (historyData && historyData.length) {
            setHistory(historyData);
          } else if (normalizedConversation) {
            setHistory([
              {
                conversation_id: normalizedConversation.conversation_id,
                title: normalizedConversation.title || "New Chat",
                last_updated: new Date().toISOString(),
                message_count: normalizedConversation.message_count ?? 0,
              },
            ]);
          }
        }
        setChatStatus(extractChatStatus(conversationResponse));
      }
    } catch (error: any) {
      console.error("Failed to refresh conversation", error);
    } finally {
      isRefreshingRef.current = false;
    }
  }, [
    deliverableId,
    sectionId,
    normalizeConversationResponse,
    extractChatStatus,
  ]);

  // Auto-collapse sidebars based on layout mode
  useEffect(() => {
    if (layoutMode === "chatOnly") {
      setRightSidebarCollapsed(true);
    } else if (layoutMode === "approvalOnly") {
      setLeftSidebarCollapsed(true);
    }
    localStorage.setItem(LAYOUT_MODE_KAY, layoutMode);
  }, [layoutMode]);

  useEffect(() => {
    localStorage.setItem(
      LEFT_SIDEBAR_COLLAPSED_KEY,
      String(leftSidebarCollapsed)
    );
  }, [leftSidebarCollapsed]);

  useEffect(() => {
    localStorage.setItem(
      RIGHT_SIDEBAR_COLLAPSED_KEY,
      String(rightSidebarCollapsed)
    );
  }, [rightSidebarCollapsed]);

  // Track very small screens (< 768px) to show only one main section
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleResize = () => {
      setIsNarrowMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    getCustomerOrgUsers({
      page: 0,
      limit: 100,
    })
      .then(({ data }) => {
        const { users = [] } = data;

        setOrgMembers(users);
      })
      .catch((err) => {
        console.error(err);
        console.error(err?.message || "Failed to fetch organization users");
      });
  }, []);

  // WebSocket connection with improved lifecycle management
  // Uses unified WebSocketService with action-based routing
  const webSocket = useProtocolChat(deliverableId, sectionId, {
    onError: (message: string) => {
      console.error(message);
      setSending(false);
    },
    onExpiredToken: () => {
      logout();
    },
    onProcessingStart: () => {
      // This tab saw the run start; mark as processing
      setSending(true);
      setChatStatus("in_progress");
    },
    onProcessingComplete: () => {
      setSending(false);

      const currentConversationId = currentConversationIdRef.current;
      const lastSentConversationId = lastSentConversationIdRef.current;

      // If this tab initiated the run for this conversation, do NOT auto-refresh.
      if (
        currentConversationId &&
        lastSentConversationId &&
        currentConversationId === lastSentConversationId
      ) {
        setChatStatus("active");
        return;
      }

      // Tabs that did not initiate the run (including mid-stream joiners)
      // should refresh once so their history/status matches the backend.
      if (currentConversationId && !isRefreshingRef.current) {
        // After this mid-stream refresh completes, we want to avoid showing
        // the "Analyzing..." placeholder for this run in this tab.
        suppressAnalyzingRef.current = true;
        setChatStatus("active");

        // Delay refresh to allow backend time to commit final message to DB
        // after all streaming events are transmitted (200-300ms is sufficient)
        setTimeout(() => {
          refreshConversationData().then(() => {
            // Ensure status stays "active" after refresh (backend might temporarily return "in_progress")
            // This prevents "Analyzing..." placeholder from appearing in Browser B
            setChatStatus("active");
          });
        }, 250);
      } else {
        setChatStatus("active");
      }
    },
    onConversationStatus: (status) => {
      // Update chat status from WebSocket response
      setChatStatus(status.status || "active");
      // NOTE: We intentionally do NOT trigger refresh here anymore.
      // Refresh-on-complete is handled in onProcessingComplete based on
      // whether this tab saw the run start.
    },
    onDataReceived: (msg: string) => {
      // Final message received at once (non-stream)
      const parsed = safeParseJSON(msg);
      const content =
        parsed && typeof parsed.content === "string" ? parsed.content : msg;
      const metadata = normalizeMetadata(parsed?.metadata);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          role: "agent",
          content,
          created_at: new Date().toISOString(),
          ...(metadata ? ({ metadata } as any) : {}),
        },
      ]);
    },
    onStreamingReceived: (msg: string) => {
      // Streamed chunks; msg can be plain text or JSON string with content/metadata
      const parsed = safeParseJSON(msg);
      const incomingText =
        parsed && typeof parsed.content === "string" ? parsed.content : msg;
      const incomingMeta = normalizeMetadata(parsed?.metadata);

      setMessages((prev) => {
        if (prev.length === 0) {
          // No placeholder yet; create one
          return [
            {
              id: Date.now(),
              role: "agent",
              content: incomingText,
              created_at: new Date().toISOString(),
              ...(incomingMeta ? ({ metadata: incomingMeta } as any) : {}),
            } as any,
          ];
        }

        const next = [...prev];
        const lastIdx = next.length - 1;
        const last = next[lastIdx];

        // Ensure we're updating the latest agent message (the placeholder)
        if (!last || last.role !== "agent") {
          next.push({
            id: Date.now(),
            role: "agent",
            content: incomingText,
            created_at: new Date().toISOString(),
            ...(incomingMeta ? ({ metadata: incomingMeta } as any) : {}),
          } as any);
          return next;
        }

        // Detect delta/append semantics if server indicates chunking
        const isDelta = !!(
          parsed &&
          (parsed.delta || parsed.append || parsed.type === "delta")
        );

        const mergedContent = isDelta
          ? (last.content === "Analyzing..."
            ? ""
            : String(last.content || "")) + incomingText
          : incomingText;

        const mergedMetadata = mergeMetadata(
          (last as any).metadata,
          incomingMeta
        );

        next[lastIdx] = {
          ...last,
          content: mergedContent,
          ...(mergedMetadata ? { metadata: mergedMetadata } : {}),
        };

        // If server signals an error shape
        if (parsed && parsed.error && typeof parsed.error === "string") {
          next[lastIdx] = {
            ...next[lastIdx],
            content: parsed.error,
            ...(incomingMeta
              ? { metadata: mergeMetadata(mergedMetadata, incomingMeta) }
              : {}),
          };
        }

        return next;
      });
    },
    // NEW: collect progress/unknown messages and surface under the analyzing bubble
    onProgress: (payload) => {
      const progressLine = buildProgressLine(payload);
      if (!progressLine) return;

      setMessages((prev) => {
        const next = [...prev];
        if (next.length === 0 || next[next.length - 1].role !== "agent") {
          next.push({
            id: Date.now(),
            role: "agent",
            content: "Analyzing...",
            created_at: new Date().toISOString(),
            metadata: { progress_updates: [progressLine] },
          } as any);
          return next;
        }

        const lastIdx = next.length - 1;
        const last = next[lastIdx] as any;
        const meta = last.metadata ?? {};
        const existing: string[] = Array.isArray(meta.progress_updates)
          ? meta.progress_updates
          : [];

        if (existing[existing.length - 1] === progressLine) return next;

        next[lastIdx] = {
          ...last,
          metadata: {
            ...meta,
            progress_updates: [...existing, progressLine],
          },
        };
        return next;
      });
    },
  });

  // Helper: format various payloads into a single line for UI
  function buildProgressLine(payload: any): string | null {
    const type = payload?.type;

    // Ignore handshake messages (not user-facing)
    if (type === "handshake") {
      return null;
    }

    // Check if payload has content directly (new unified format)
    if (typeof payload?.content === "string" && payload.content.trim()) {
      return payload.content.trim();
    }

    // Check if payload has message directly
    if (typeof payload?.message === "string" && payload.message.trim()) {
      // Try parsing as JSON first (for backward compatibility)
      const parsed = safeParseJSON(payload.message);
      if (parsed && typeof parsed === "object") {
        const content = parsed.content || parsed.message || parsed.status;
        if (typeof content === "string" && content.trim()) {
          return content.trim();
        }
      }
      // If not JSON, use message directly
      return payload.message.trim();
    }

    // Legacy: try parsing message as JSON string
    const raw = payload?.message;
    if (typeof raw === "string") {
      const parsed = safeParseJSON(raw) || {};
      const meta = parsed.metadata ?? {};

      const primary =
        (typeof parsed.content === "string" && parsed.content.trim()) ||
        (typeof parsed.message === "string" && parsed.message.trim()) ||
        (typeof parsed.status === "string" && parsed.status.trim()) ||
        (typeof parsed.step === "string" && parsed.step.trim()) ||
        (typeof parsed.stage === "string" && parsed.stage.trim()) ||
        (typeof parsed.info === "string" && parsed.info.trim()) ||
        "";

      if (primary) return primary;

      // If we have an error in metadata, surface it
      const errText = extractErrorMessage(meta?.error ?? parsed?.error);
      if (type === "error" || errText) {
        return `Error: ${errText || "An unexpected error occurred."}`;
      }
    }

    // Handle AG-UI event types with specific field extraction
    if (type === "TOOL_CALL_START") {
      const toolName = payload?.toolCallName || payload?.metadata?.tool_name;
      if (toolName) {
        // Format tool name for display (e.g., "get_knowledge_context" -> "Searching knowledge base...")
        const friendlyNames: Record<string, string> = {
          get_knowledge_context: "Searching knowledge base...",
          display_follow_up_questions: "Preparing follow-up questions...",
          draft_formal_section: "Drafting formal section...",
        };
        return friendlyNames[toolName] || `Using tool: ${toolName}`;
      }
      return "Starting tool…";
    }

    if (type === "TOOL_CALL_ARGS") {
      return "Preparing tool arguments...";
    }

    if (type === "TOOL_CALL_RESULT") {
      return "Tool completed";
    }

    if (type === "TEXT_MESSAGE_START") {
      return "Generating response...";
    }

    if (type === "TEXT_MESSAGE_END") {
      return null; // Don't show anything for end events
    }

    if (type === "RUN_STARTED") {
      return "Starting analysis...";
    }

    if (type === "RUN_FINISHED") {
      return null; // Don't show anything for finished events
    }

    // Friendly fallbacks by type when content is empty
    switch (type) {
      case "tool_call_start":
        // Try to extract tool name from metadata or payload
        const toolName =
          payload?.toolCallName ||
          payload?.metadata?.tool_name ||
          payload?.tool_name;
        if (toolName) {
          const friendlyNames: Record<string, string> = {
            get_knowledge_context: "Searching knowledge base...",
            display_follow_up_questions: "Preparing follow-up questions...",
            draft_formal_section: "Drafting formal section...",
          };
          return friendlyNames[toolName] || `Using tool: ${toolName}`;
        }
        return "Starting tool…";
      case "tool_call":
        // Try to extract tool name from metadata
        if (payload?.metadata?.tool_name || payload?.toolCallName) {
          return `Using tool: ${payload.metadata?.tool_name || payload.toolCallName}`;
        }
        if (payload?.message) {
          return payload.message;
        }
        return "Running tool…";
      case "tool_result":
        return "Tool completed";
      case "output":
        return "Generating answer…";
      case "done":
        return null; // Don't show anything for done events (metadata is handled separately)
      case "status":
        const statusMsg = payload?.message || payload?.content;
        if (statusMsg === "processing") {
          return "Processing...";
        }
        if (statusMsg === "complete") {
          return null; // Don't show completion status
        }
        return statusMsg || "Processing…";
      default:
        // For unknown types, try to extract any meaningful message
        if (payload?.message) {
          return payload.message;
        }
        return null; // Return null for truly unknown types to avoid noise
    }
  }

  // Update messages when conversation changes
  useEffect(() => {
    if (!currentConversation) return;
    currentConversationIdRef.current = currentConversation.conversation_id;
    setMessages(currentConversation.messages);
    setChatStatus(
      currentConversation.chat_status || currentConversation.status || "active"
    );
  }, [currentConversation]);

  useEffect(() => {
    if (!selectedText.trim()) return;

    setSelectedComment(null);
  }, [selectedText]);

  useEffect(() => {
    if (!selectedComment) return;
  }, [selectedComment]);

  useEffect(() => {
    if (!currentConversation) return;
    // Don't add "Analyzing..." placeholder if we're currently refreshing
    // (e.g., Browser B refreshing after completion - we don't want to show placeholder)
    if (isRefreshingRef.current) return;
    // Also skip if we've explicitly suppressed analyzing after a mid-stream refresh
    if (suppressAnalyzingRef.current) return;

    if (chatStatus === "initializing" || chatStatus === "in_progress") {
      if (chatStatus === "in_progress") {
        setMessages((prev) => {
          if (prev.length === 0) {
            return [
              {
                id: Date.now(),
                role: "agent",
                content: "Analyzing...",
                created_at: new Date().toISOString(),
              },
            ];
          }
          const last = prev[prev.length - 1];
          if (last.role === "agent" && last.content === "Analyzing...") {
            return prev;
          }
          return [
            ...prev,
            {
              id: Date.now(),
              role: "agent",
              content: "Analyzing...",
              created_at: new Date().toISOString(),
            },
          ];
        });
      }
    }
  }, [chatStatus, currentConversation]);

  // Check conversation status via WebSocket when page loads and conversation is available
  // Only check once per conversation_id to prevent infinite loops
  useEffect(() => {
    if (!currentConversation || !webSocket.isConnected) return;

    const conversationId = currentConversation.conversation_id;

    // Reset status check ref when conversation_id changes (new conversation loaded)
    if (statusCheckedRef.current !== conversationId) {
      statusCheckedRef.current = null; // Reset for new conversation
    }

    // Only check status if we haven't checked for this conversation yet
    if (statusCheckedRef.current === conversationId) {
      return;
    }

    // Wait for WebSocket to be ready, then check status
    const checkStatus = () => {
      if (webSocket.isConnected && conversationId) {
        statusCheckedRef.current = conversationId; // Mark as checked before making the call
        webSocket.checkConversationStatus(conversationId);
      }
    };

    // If already connected, check immediately
    if (webSocket.isConnected) {
      checkStatus();
    } else {
      // Wait for connection
      const timeout = setTimeout(() => {
        if (webSocket.isConnected) {
          checkStatus();
        }
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [
    currentConversation?.conversation_id, // Only depend on conversation_id, not the whole object
    webSocket.isConnected,
    webSocket.checkConversationStatus,
  ]);

  // Load comments
  const fetchComments = async () => {
    if (!sectionContent) return;

    setSaving(true);
    try {
      const { comments } = await getComments(
        deliverableId,
        sectionId,
        sectionContent.id
      );
      setComments(comments);
    } catch (err: any) {
      console.error(err?.message || "Failed to load comments");
    } finally {
      setSaving(false);
    }
  };

  // Loading feedbacks
  const fetchFeedbacks = async () => {
    setSaving(true);
    try {
      const { content_versions_feedbacks = [] } = await getFeedbacks(
        deliverableId,
        sectionId
      );
      setFeedbackItems(
        content_versions_feedbacks.flatMap((item: any) => item.feedbacks)
      );
    } catch (err: any) {
      console.error(err?.message || "Failed to load comments");
    } finally {
      setSaving(false);
    }
  };

  const onShowEventDetails = (event: SectionEvent) => {
    const found = contentVersions.find(
      (item) => item.id === event.content_version_id
    );

    if (found) {
      setSelectedContentVersion(found);
      setShowContentVersionModal(true);
      return;
    }

    setSelectedContentVersion(null);
    setLoadingContentVersion(true);
    setShowContentVersionModal(true);
    retrieveProtocolSectionContent(
      deliverableId,
      sectionId,
      event.content_version_id
    )
      .then((data) => {
        console.log("contentVersion: ", data);
        setContentVersions([...contentVersions, data]);
        setSelectedContentVersion(data);
      })
      .catch((error: any) => {
        console.error(
          error?.message || "Failed to retrieve the content version."
        );
      })
      .finally(() => {
        setLoadingContentVersion(false);
      });
  };

  useEffect(() => {
    fetchComments();
  }, [deliverableId, sectionId, sectionContent]);

  // Load conversation
  const fetchConversation = async (conversationId: number) => {
    setChatLoading(true);
    try {
      const conversation = await getProtocolConverstion(
        deliverableId,
        conversationId
      );
      setCurrentConversation(conversation);
      currentConversationIdRef.current = conversation?.conversation_id ?? null;
      setChatStatus(
        conversation.chat_status || conversation.status || "active"
      );
    } finally {
      setChatLoading(false);
    }
  };

  // Initialize data - split into two stages so conversations render first

  // 1) Conversations first (fast path)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setConversationsLoading(true);
      try {
        const [conversationResponse, historyData] = await Promise.all([
          enterProtocolSectionChat({
            deliverable_id: deliverableId,
            section_id: sectionId,
          }),
          filterProtocolSectionChatHistory({
            deliverable_id: deliverableId,
            section_id: sectionId,
          }),
        ]);

        if (cancelled) return;

        const normalizedConversation =
          normalizeConversationResponse(conversationResponse);
        if (historyData.length > 0) {
          setHistory(historyData);
        } else if (normalizedConversation) {
          setHistory([
            {
              conversation_id: normalizedConversation.conversation_id,
              title: normalizedConversation.title || "New Chat",
              last_updated: new Date().toISOString(),
              message_count: normalizedConversation.message_count ?? 0,
            },
          ]);
        }
        setCurrentConversation(normalizedConversation);
        if (normalizedConversation) {
          currentConversationIdRef.current = normalizedConversation.conversation_id;
          manuallySelectedConversationIdRef.current = normalizedConversation.conversation_id;
        }
        setMessages(normalizedConversation?.messages ?? []);
        setChatStatus(extractChatStatus(conversationResponse));
      } catch (error: any) {
        if (!cancelled) {
          console.error("Conversations init error:", error);
          console.error(error?.message || "Failed to load conversations.");
        }
      } finally {
        if (!cancelled) setConversationsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    deliverableId,
    sectionId,
    extractChatStatus,
    normalizeConversationResponse,
  ]);

  // 2) Core section data (can be slower, ChatBox waits on this)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setCoreLoading(true);
      try {
        if (!trialId) return;
        const results = await Promise.allSettled([
          myTrialsDetail({ trial_id: String(trialId) }) as Promise<MyTrial>,
          retrieveMyTrialsSection(
            sectionId
          ) as Promise<ProtocolSection>,
          retrieveProtocolSectionContent(
            deliverableId,
            sectionId
          ) as Promise<ProtocolSectionContent>,
          retrieveWorkflowDetails(
            deliverableId,
            sectionId
          ) as Promise<{ workflow_stages?: WorkflowStage[] }>,
          getFeedbacks(
            deliverableId,
            sectionId
          ) as Promise<{ content_versions_feedbacks?: any[] }>,
        ]);

        const trialResult = results[0];
        const sectionResult = results[1];
        const sectionContentResult = results[2];
        const workflowResult = results[3];
        const feedbacksResult = results[4];

        if (cancelled) return;

        if (trialResult.status === "fulfilled") {
          setTrialDetails(trialResult.value as MyTrial);
        } else {
          console.error("Failed to load trial details", trialResult.reason);
        }

        if (sectionResult.status === "fulfilled") {
          setSection(sectionResult.value as ProtocolSection);
        } else {
          console.error("Failed to load section", sectionResult.reason);
        }

        if (sectionContentResult.status === "fulfilled") {
          const content = sectionContentResult.value as ProtocolSectionContent;
          setSectionContent(content);
          setContentVersions([content]);
        } else {
          console.error(
            "Failed to load section content",
            sectionContentResult.reason
          );
        }

        if (workflowResult.status === "fulfilled") {
          const { workflow_stages = [] } =
            (workflowResult.value as { workflow_stages?: WorkflowStage[] }) || {};
          setWorkflowStages(workflow_stages);
        } else {
          console.error("Failed to load workflow details", workflowResult.reason);
        }

        if (feedbacksResult.status === "fulfilled") {
          const { content_versions_feedbacks = [] } =
            (feedbacksResult.value as { content_versions_feedbacks?: any[] }) || {};
          setFeedbackItems(
            content_versions_feedbacks.flatMap((item: any) => item.feedbacks)
          );
        } else {
          console.error("Failed to load feedbacks", feedbacksResult.reason);
        }

        const { events } = await retrieveWorkflowActivities(
          deliverableId,
          sectionId
        );
        if (!cancelled) setEvents(events);
      } catch (error: any) {
        if (!cancelled) {
          console.error("Core init error:", error);
          console.error(error?.message || "Failed to load protocol data.");
        }
      } finally {
        if (!cancelled) setCoreLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [trialId, deliverableId, sectionId]);

  // Set current workflow stage
  useEffect(() => {
    const curStage = workflowStages.find((stage) => stage.is_current);
    if (curStage) {
      setCurrentWorkflowStage(curStage);
    }
  }, [workflowStages]);

  const handlerSendMessage = () => {
    if (!currentConversation || !query.trim() || !webSocket.isConnected) {
      return;
    }
    if (chatStatus === "initializing" || chatStatus === "in_progress") {
      console.error("Please wait for the agent to finish processing.");
      return;
    }

    // Add user message immediately
    const userMessage = {
      id: Date.now(),
      role: "user" as const,
      content: query,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);

    // Send via WebSocket
    const success = webSocket.sendChatMessage(
      currentConversation.conversation_id,
      query
    );

    if (!success) {
      console.error("Failed to send message. Please try again.");
      // Remove the user message if sending failed
      setMessages((prev) => prev.filter((msg) => msg.id !== userMessage.id));
      return;
    }

    // Mark this conversation as the one initiated from this tab
    lastSentConversationIdRef.current = currentConversation.conversation_id;

    // New run from this tab: allow "Analyzing..." placeholder again
    suppressAnalyzingRef.current = false;

    setQuery("");
    setChatStatus("in_progress");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim()) return;
    handlerSendMessage();
  };

  const handleOpenMobileMenuFromChat = () => {
    // On mobile, show the left sidebar expanded
    setLeftSidebarCollapsed(false);
    setMobileSidebarTarget("left");
    setMobileMenuOpen(true);
  };

  const handleOpenMobileMenuFromApproval = () => {
    // On mobile, show the right sidebar expanded
    setRightSidebarCollapsed(false);
    setMobileSidebarTarget("right");
    setMobileMenuOpen(true);
  };

  const handleCloseMobileMenu = () => {
    setMobileMenuOpen(false);
    setMobileSidebarTarget(null);
    setLeftSidebarCollapsed(true);
    setRightSidebarCollapsed(true);
  };

  const handleSwitchToApproval = () => {
    setMobileActiveSection("approval");
  };

  const handleSwitchToChat = () => {
    setMobileActiveSection("chat");
  };

  const handleHistoryClick = (conversation: ConversationHistoryItem) => {
    if (
      !currentConversation ||
      currentConversation.conversation_id !== conversation.conversation_id
    ) {
      // Mark this as a manual selection
      manuallySelectedConversationIdRef.current = conversation.conversation_id;
      fetchConversation(conversation.conversation_id);
    }
    handleCloseMobileMenu();
    setShowHistoryModal(false);
  };

  const handleNewChat = async () => {
    if (chatStatus === "initializing" || chatStatus === "in_progress") {
      console.error("Please wait for the agent to finish processing.");
      return;
    }
    setNewChatCreating(true);
    try {
      const conversation = await startNewChat({
        deliverable_id: deliverableId,
        section_id: sectionId,
        force_new: true,
        message_limit: 50,
      });

      showSuccessToast("Created successfully.");
      setHistory([
        {
          conversation_id: conversation.conversation_id,
          title: conversation.title,
          message_count: conversation.message_count,
          last_updated: new Date().toISOString(),
        },
        ...history,
      ]);
      setCurrentConversation(conversation);
      currentConversationIdRef.current = conversation?.conversation_id ?? null;
      setMessages(conversation.messages || []);
      const status =
        conversation.chat_status || conversation.status || "active";
      setChatStatus(status);
      // Update manual selection since we're switching to the new conversation
      manuallySelectedConversationIdRef.current = conversation.conversation_id;
      if (status === "initializing" || status === "in_progress") {
      }
      setShowStartModal(false);
    } catch (err: any) {
      console.error(err);
      console.error(err?.message || "Failed to start new chat.");
    } finally {
      setNewChatCreating(false);
    }
  };

  const handleContentLockStatusUpdate = async (action: string) => {
    if (!sectionContent) return;

    setSaving(true);
    try {
      const { is_locked, locked_by } = await updateProtocolSectionContentLock({
        deliverable_id: deliverableId,
        section_id: sectionId,
        content_version_id: sectionContent.id,
        action,
      });

      setSectionContent({ ...sectionContent, is_locked, locked_by });

      if (is_locked) {
        showSuccessToast(
          "Successfully locked the content so others can not edit."
        );
      } else {
        showSuccessToast(
          "Successfully unlocked the content so you can submit or others can edit now."
        );
      }
    } catch (error: any) {
      console.error(error?.message || "Failed to change lock status.");
    } finally {
      setSaving(false);
    }
  };

  const handleContentUpdate = async (content: string) => {
    if (!sectionContent) return;

    setSaving(true);
    try {
      await updateProtocolSectionContent({
        deliverable_id: deliverableId,
        section_id: sectionId,
        content_version_id: sectionContent.id,
        content,
      });

      setSectionContent({ ...sectionContent, content });
      showSuccessToast("Successfully saved.");
    } catch (error: any) {
      console.error(error?.message || "Failed to save content.");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateWorkflowStatus = async (
    action_type: string,
    action: WorkflowStageAction,
    comments: string | null
  ) => {
    if (!sectionContent) return;

    setSaving(true);
    try {
      await updateWorkflowStatus({
        deliverable_id: deliverableId,
        section_id: sectionId,
        content_version_id: sectionContent.id,
        workflow_action: {
          [action_type]: action,
        },
        comments,
      });

      showSuccessToast("Successfully updated the status");

      // Refresh data
      const [sectionContentData, { workflow_stages = [] }] = await Promise.all([
        retrieveProtocolSectionContent(deliverableId, sectionId),
        retrieveWorkflowDetails(deliverableId, sectionId),
      ]);

      setSectionContent(sectionContentData);
      setWorkflowStages(workflow_stages);

      const { events } = await retrieveWorkflowActivities(
        deliverableId,
        sectionId
      );
      setEvents(events);
    } catch (error: any) {
      console.error(error?.message || "Failed to save content.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddComment =
    (comment_type: string) => async (comment_text: string) => {
      if (!comment_text.trim() || !sectionContent) return;

      setSaving(true);
      try {
        await addComment(deliverableId, sectionId, sectionContent.id, {
          comment_text: comment_text,
          comment_type: comment_type,
          ...(comment_type === "comment" && {
            content_reference: {
              start_pos: selectedRange?.index,
              end_pos: selectedRange
                ? selectedRange.index + selectedRange.length
                : undefined,
              highlighted_text: selectedText,
            },
          }),
        });

        if (comment_type === "comment") {
          await fetchComments();

          setSelectedText("");
          setSelectedRange(null);
        } else {
          await fetchFeedbacks();
        }
      } catch (err: any) {
        console.error(err?.message || "Failed to add comment");
      }
    };

  const handleReplyComment = async (commentId: number, comment: string) => {
    setSaving(true);
    try {
      await replyComment(deliverableId, sectionId, commentId, {
        comment_text: comment,
        comment_type: "comment",
      });
      await fetchComments();
    } catch (error: any) {
      console.error(error?.message || "failed to reply.");
    } finally {
      setSaving(false);
    }
  };

  const handleEditComment =
    (comment_type: string) => async (commentId: number, comment: string) => {
      if (!sectionContent) {
        console.error("No content version is selected.");
        return;
      }
      setSaving(true);
      try {
        if (comment_type == "comment") {
          await editComment(
            deliverableId,
            sectionId,
            sectionContent.id,
            commentId,
            {
              comment_text: comment,
            }
          );
          await fetchComments();
        } else {
          await updateFeedback(deliverableId, sectionId, commentId, {
            comment_text: comment,
          });
          await fetchFeedbacks();
        }
      } catch (error: any) {
        console.error(error?.message || "failed to edit the comment.");
      } finally {
        setSaving(false);
      }
    };

  const handleResolveComment =
    (comment_type: string) => async (comment_id: number) => {
      if (!sectionContent) {
        console.error("No content version is selected.");
        return;
      }
      setSaving(true);
      try {
        if (comment_type === "comment") {
          await editComment(
            deliverableId,
            sectionId,
            sectionContent.id,
            comment_id,
            {
              is_resolved: true,
            }
          );

          await fetchComments();
        } else {
          await updateFeedback(deliverableId, sectionId, comment_id, {
            is_resolved: true,
          });
          await fetchFeedbacks();
        }
      } catch (error: any) {
        console.error(error?.message || "failed to edit the comment.");
      } finally {
        setSaving(false);
      }
    };

  const handleUnresolveComment =
    (comment_type: string) => async (comment_id: number) => {
      if (!sectionContent) {
        console.error("No content version is selected.");
        return;
      }

      setSaving(true);
      try {
        if (comment_type === "comment") {
          await editComment(
            deliverableId,
            sectionId,
            sectionContent.id,
            comment_id,
            {
              is_resolved: false,
            }
          );
          await fetchComments();
        } else {
          await updateFeedback(deliverableId, sectionId, comment_id, {
            is_resolved: false,
          });
          await fetchFeedbacks();
        }
      } catch (error: any) {
        console.error(error?.message || "failed to edit the comment.");
      } finally {
        setSaving(false);
      }
    };

  const handleDeleteComment =
    (comment_type: string) => async (comment_id: number) => {
      if (!sectionContent) {
        console.error("No content version is selected.");
        return;
      }

      setSaving(true);
      try {
        if (comment_type === "comment") {
          await deleteComment(
            deliverableId,
            sectionId,
            sectionContent.id,
            comment_id
          );

          await fetchComments();
        } else {
          await deleteFeedback(deliverableId, sectionId, comment_id);
          await fetchFeedbacks();
        }
      } catch (error: any) {
        console.error(error?.message || "failed to delete the comment.");
      } finally {
        setSaving(false);
      }
    };

  const handleAddFeedback = () => {
    if (!newFeedback.trim()) return;

    setNewFeedback("");
    setShowFeedbackModal(false);
    showSuccessToast("Feedback added successfully");
  };

  // Layout mode handlers
  const handleExpandChat = () => {
    setLayoutMode("chatOnly");
  };

  const handleExpandApproval = () => {
    setLayoutMode("approvalOnly");
  };

  const handleShowBoth = () => {
    setLayoutMode("both");
    // Re-expand sidebars when showing both
    setLeftSidebarCollapsed(true);
    setRightSidebarCollapsed(true);
  };

  const handleShowApprovalFromSidebar = () => {
    if (layoutMode === "chatOnly") {
      setLayoutMode("both");
    } else {
      setLayoutMode("approvalOnly");
    }
  };

  const handleDeleteConversation = async () => {
    if (!conversationToDelete) return;

    setSaving(true);
    try {
      await deleteConversation(
        deliverableId,
        conversationToDelete.conversation_id
      );

      // Remove from history
      setHistory(
        history.filter(
          (conv) =>
            conv.conversation_id !== conversationToDelete.conversation_id
        )
      );

      // If deleted conversation is current, clear it
      if (
        currentConversation?.conversation_id ===
        conversationToDelete.conversation_id
      ) {
        setCurrentConversation(null);
        setMessages([]);
      }

      showSuccessToast("Conversation deleted successfully.");
      setShowDeleteConversationModal(false);
      setConversationToDelete(null);
    } catch (err: any) {
      console.error(err);
      console.error(err?.message || "Failed to delete conversation.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConversationClick = (
    conversation: ConversationHistoryItem
  ) => {
    setConversationToDelete(conversation);
    setShowDeleteConversationModal(true);
  };

  const handleShowChatFromSidebar = () => {
    if (layoutMode === "approvalOnly") {
      setLayoutMode("both");
    } else {
      setLayoutMode("chatOnly");
    }
  };

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    {
      title: (trialDetails?.trial_id || trialDetails?.trial_display_id || String(trialId)) + " (Deliverables)",
      to: `/kscribe/${trialId}/${moduleId}`,
    },
    {
      title: `Section`,
      to: `/kscribe/${trialId}/${moduleId}/${deliverableId}`,
    },
    { title: "Workspace" },
  ];

  const hasWorkflowStages = workflowStages && workflowStages.length > 0;
  const hasCoreDataForChat = Boolean(
    trialDetails && section && sectionContent
  );
  const hasCoreDataForApprove = Boolean(
    trialDetails && section && sectionContent && currentWorkflowStage
  );

  const isAgentInitializing = chatStatus === "initializing";
  const isAgentProcessing = chatStatus === "in_progress";
  const chatActionsDisabled = isAgentInitializing || isAgentProcessing;

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <ChatHeader
          links={breadcrumbLinks}
          title={section ? section.title : undefined}
        />

        {/* Always render the full layout; show skeletons while loading */}
        <MainCard className="flex relative p-0 border border-gray-300 rounded-lg h-[calc(100vh-213px)] min-h-[400px] overflow-hidden">
          {/* Mobile Overlay */}
          {mobileMenuOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
              onClick={handleCloseMobileMenu}
            />
          )}

          {/* Left Sidebar - Conversations */}
          <ChatLeftSideBar
            leftSidebarCollapsed={leftSidebarCollapsed}
            mobileMenuOpen={mobileMenuOpen}
            mobileSidebarTarget={mobileSidebarTarget}
            setLeftSidebarCollapsed={setLeftSidebarCollapsed}
            setMobileMenuOpen={handleCloseMobileMenu}
            setShowStartModal={setShowStartModal}
            conversations={history}
            onSelectConversation={handleHistoryClick}
            onDeleteConversation={handleDeleteConversationClick}
            currentConversationId={currentConversation?.conversation_id}
            showApprovalContent={handleShowApprovalFromSidebar}
            layoutMode={layoutMode}
            loading={conversationsLoading}
            disableNewChat={chatActionsDisabled || newChatCreating}
          />

          {/* Main Content Area */}
          <div className="flex-1 flex min-w-0">
            {/* Chat Section - hidden on narrow mobile when approval is active.
                If there are no workflow stages, ChatBox should take full width. */}
            {((!isNarrowMobile &&
              (layoutMode === "both" || layoutMode === "chatOnly")) ||
              (isNarrowMobile && mobileActiveSection === "chat")) && (
                <div
                  className={`${
                    !isNarrowMobile &&
                    layoutMode === "both" &&
                    hasWorkflowStages
                      ? "w-1/2 border-r border-gray-200 min-w-0 flex-shrink-0"
                      : "w-full min-w-0"
                  } flex flex-col overflow-hidden`}
                >
                  {hasCoreDataForChat ? (
                    <ChatBox
                      setMobileMenuOpen={handleCloseMobileMenu}
                      onOpenMobileMenu={handleOpenMobileMenuFromChat}
                      isNarrowMobile={isNarrowMobile}
                      mobileActiveSection={mobileActiveSection}
                      onSwitchToApproval={() => setMobileActiveSection("approval")}
                      loading={coreLoading || chatLoading}
                      sending={sending}
                      messages={messages}
                      onSendMessage={handlerSendMessage}
                      onSubmit={handleSubmit}
                      isAuthenticated={isAuthenticated}
                      user={user}
                      title={currentConversation?.title || ""}
                      query={query}
                      setQuery={setQuery}
                      showApprovalContent={handleShowApprovalFromSidebar}
                      onExpand={handleExpandChat}
                      onShowBoth={handleShowBoth}
                      layoutMode={layoutMode}
                      inputDisabled={chatActionsDisabled}
                      inputPlaceholder={
                        isAgentInitializing
                          ? "Initializing agent..."
                          : isAgentProcessing
                            ? "Waiting for reply..."
                            : undefined
                      }
                    />
                  ) : (
                    <ChatBoxSkeleton
                      setMobileMenuOpen={handleCloseMobileMenu}
                      onOpenMobileMenu={handleOpenMobileMenuFromChat}
                      layoutMode={layoutMode}
                      onExpand={handleExpandChat}
                      onShowBoth={handleShowBoth}
                    />
                  )}
                </div>
              )}

            {/* Approval Content Section - only if workflow stages exist */}
            {hasWorkflowStages &&
              (((!isNarrowMobile &&
                (layoutMode === "both" || layoutMode === "approvalOnly")) ||
                (isNarrowMobile && mobileActiveSection === "approval")) && (
                  <div
                    className={`${!isNarrowMobile && layoutMode === "both"
                      ? "w-1/2 min-w-0 flex-shrink-0"
                      : "w-full min-w-0"
                      } flex flex-col overflow-hidden`}
                  >
                    {hasCoreDataForApprove && user ? (
                      <ApprovalContent
                        section={section!}
                        sectionContent={sectionContent!}
                        feedbackItems={feedbackItems}
                        saving={saving}
                        setMobileMenuOpen={handleCloseMobileMenu}
                        onOpenMobileMenu={handleOpenMobileMenuFromApproval}
                        isNarrowMobile={isNarrowMobile}
                        mobileActiveSection={mobileActiveSection}
                        onSwitchToChat={() => setMobileActiveSection("chat")}
                        user={user as OAuthUser}
                        orgUsers={orgMembers}
                        stages={workflowStages}
                        currentStage={currentWorkflowStage!}
                        updateLockStatus={handleContentLockStatusUpdate}
                        updateContent={handleContentUpdate}
                        updateWorkflowStatus={handleUpdateWorkflowStatus}
                        addFeedback={handleAddComment("feedback")}
                        editFeedback={handleEditComment("feedback")}
                        resolveFeedback={handleResolveComment("feedback")}
                        unresolveFeedback={handleUnresolveComment("feedback")}
                        deleteFeedback={handleDeleteComment("feedback")}
                        setSelectedRange={setSelectedRange}
                        setSelectedText={setSelectedText}
                        onExpand={handleExpandApproval}
                        onShowBoth={handleShowBoth}
                        layoutMode={layoutMode}
                        selectedComment={selectedComment}
                        comments={comments}
                      />
                    ) : (
                      <ApprovalSkeleton
                        setMobileMenuOpen={handleCloseMobileMenu}
                        onOpenMobileMenu={handleOpenMobileMenuFromApproval}
                        layoutMode={layoutMode}
                        onExpand={handleExpandApproval}
                        onShowBoth={handleShowBoth}
                      />
                    )}
                  </div>
                ))}
          </div>

          {/* Right Sidebar - Comments (only if workflow stages exist) */}
          {hasWorkflowStages && (
            <ChatRightSideBar
              rightSidebarCollapsed={rightSidebarCollapsed}
              setRightSidebarCollapsed={setRightSidebarCollapsed}
              mobileMenuOpen={mobileMenuOpen}
              mobileSidebarTarget={mobileSidebarTarget}
              onCloseMobileMenu={handleCloseMobileMenu}
              comments={comments}
              currentUser={user}
              events={events}
              onShowEventDetails={onShowEventDetails}
              onAddComment={handleAddComment("comment")}
              onDeleteComment={handleDeleteComment("comment")}
              onResolveComment={handleResolveComment("comment")}
              onUnresolveComment={handleUnresolveComment("comment")}
              replyToComment={replyToComment}
              onReplyComment={handleReplyComment}
              setReplyToComment={setReplyToComment}
              selectedText={selectedText}
              saving={saving}
              selectedComment={selectedComment}
              setSelectedComment={setSelectedComment}
              loading={coreLoading || saving}
              layoutMode={layoutMode}
              showApprovalContent={handleShowApprovalFromSidebar}
            />
          )}
        </MainCard>
      </MainCard>

      {/* Modals */}
      <NewChatModal
        isOpen={showStartModal}
        loading={newChatCreating}
        onClose={() => setShowStartModal(false)}
        onCreate={handleNewChat}
      />

      <ChatHistoryModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        onSelect={handleHistoryClick}
        conversations={history}
      />

      <ContentVersionModal
        isOpen={showContentVersionModal}
        onClose={() => {
          setShowContentVersionModal(false);
        }}
        loading={loadingContentVersion}
        contentVersion={selectedContentVersion}
      />

      <ConfirmModal
        isOpen={showDeleteConversationModal}
        onClose={() => {
          setShowDeleteConversationModal(false);
          setConversationToDelete(null);
        }}
        loading={saving}
        title="Delete Conversation"
        description={
          <>
            Are you sure you want to delete{" "}
            <span className="font-bold">
              {conversationToDelete?.title || "this conversation"}
            </span>
            ? This action cannot be undone.
          </>
        }
        onConfirm={handleDeleteConversation}
      />

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Add Feedback
                </h3>
                <button
                  onClick={() => setShowFeedbackModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <p className="text-gray-600 text-sm mb-4">
                Provide your insights and suggestions for improvement here.
              </p>
              <textarea
                value={newFeedback}
                onChange={(e) => setNewFeedback(e.target.value)}
                placeholder="Add feedback here..."
                className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="flex justify-end gap-3 mt-4">
                <Button
                  variant="tertiary"
                  title="Cancel"
                  onClick={() => setShowFeedbackModal(false)}
                />
                <Button
                  variant="primary"
                  title="Add Feedback"
                  onClick={handleAddFeedback}
                  disabled={!newFeedback.trim()}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Put these helpers in the same file (below the component or in a utils section)
function safeParseJSON(input: unknown): any | null {
  if (typeof input !== "string") return null;
  try {
    return JSON.parse(input);
  } catch {
    return null;
  }
}

function extractErrorMessage(err: unknown): string {
  if (!err) return "";
  const raw = typeof err === "string" ? err : JSON.stringify(err);

  // Try JSON first
  const json = safeParseJSON(raw);
  if (json && typeof json === "object") {
    const msg =
      (typeof json.message === "string" && json.message) ||
      (typeof json.error === "string" && json.error) ||
      (json.error &&
        typeof json.error.message === "string" &&
        json.error.message);
    if (msg) return msg;
  }

  // Fallback: regex for "message: '...'" or "message": "..."
  const m = raw.match(/message['"]?\s*[:=]\s*['"]([^'"]+)['"]/i);
  if (m && m[1]) return m[1];

  return raw;
}

function normalizeMetadata(meta: unknown): any | undefined {
  if (!meta) return undefined;

  let obj: any = meta;
  if (typeof meta === "string") {
    const parsed = safeParseJSON(meta);
    if (!parsed) return undefined;
    obj = parsed;
  }
  if (typeof obj !== "object") return undefined;

  // Accept common aliases from different backends
  const refs =
    obj.references_list ?? obj.references ?? obj.citations ?? obj.sources;

  const fus =
    obj.follow_up_questions ??
    obj.followups ??
    obj.followUps ??
    obj.suggested_questions ??
    obj.suggestedQuestions;

  const progress =
    obj.progress_updates ?? obj.progress ?? obj.steps ?? obj.logs;

  const toStringArray = (x: any) =>
    Array.isArray(x) ? x.map((v) => String(v)) : undefined;

  const normalized: any = { ...obj };

  const refsList = toStringArray(refs);
  const fuList = toStringArray(fus);
  const progList = toStringArray(progress);

  if (refsList) normalized.references_list = refsList;
  if (fuList) normalized.follow_up_questions = fuList;
  if (progList) normalized.progress_updates = progList;

  return normalized;
}

function mergeMetadata(a?: any, b?: any): any | undefined {
  if (!a) return b;
  if (!b) return a;

  const dedupe = (arr: string[]) => Array.from(new Set(arr));

  const merged: any = { ...a, ...b };

  if (a.references_list || b.references_list) {
    merged.references_list = dedupe([
      ...(Array.isArray(a.references_list) ? a.references_list : []),
      ...(Array.isArray(b.references_list) ? b.references_list : []),
    ]);
  }

  if (a.follow_up_questions || b.follow_up_questions) {
    merged.follow_up_questions = dedupe([
      ...(Array.isArray(a.follow_up_questions) ? a.follow_up_questions : []),
      ...(Array.isArray(b.follow_up_questions) ? b.follow_up_questions : []),
    ]);
  }

  if (a.progress_updates || b.progress_updates) {
    merged.progress_updates = [
      ...(Array.isArray(a.progress_updates) ? a.progress_updates : []),
      ...(Array.isArray(b.progress_updates) ? b.progress_updates : []),
    ];
  }

  return merged;
}
