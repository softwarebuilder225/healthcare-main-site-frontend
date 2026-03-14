"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import NewChatModal from "@/components/ui/protocols/chat/NewChatModal";
import ChatHistoryModal from "@/components/ui/protocols/chat/ChatHistoryModal";
import ChatLeftSideBar from "@/components/ui/protocols/chat/ChatLeftSidebar";
import ChatRightSideBar from "@/components/ui/protocols/chat/ChatRightSidebar";
import ChatHeader from "@/components/ui/protocols/chat/ChatHeader";
import ApprovalContent from "@/components/ui/protocols/chat/ApprovalContent";
import DirectContent from "@/components/ui/protocols/chat/DirectContent";
import ChatBox from "@/components/ui/protocols/chat/ChatBox";
import ContentVersionModal from "@/components/ui/protocols/chat/ContentVersionModal";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ChatBoxSkeleton from "@/components/ui/protocols/chat/ChatBoxSkeleton";
import ApprovalSkeleton from "@/components/ui/protocols/chat/ApprovalSkeleton";
import { useAuth } from "@/components/contexts/AuthContext";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

import {
  enterProtocolSectionChat,
  filterProtocolSectionChatHistory,
  getProtocolConverstion,
  myTrialsDetail,
  listComponentsSections,
  getContentDetail,
  updateContent,
  lockStage,
  unlockStage,
  getSectionWorkflow,
  advanceStage,
  getActivityList,
  getActivityDetail,
  startNewChat,
  deleteConversation,
} from "@/app/api/my-protocols";
import {
  getSectionComments,
  addComment,
  replyComment,
  editComment,
  deleteComment,
  getSectionFeedbacks,
  updateFeedback,
  deleteFeedback,
} from "@/app/api/my-protocols/comments";
import { getCustomerOrgUsers } from "@/app/api/organization";
import { listDataHubItems, getKnowledgeBaseList } from "@/app/api/my-trials/apb";

import type { ResourceItem } from "@/types/chat-resources";
import {
  Conversation,
  Message,
  ConversationHistoryItem,
  SectionComment,
  ProtocolSection,
  ProtocolSectionContent,
  WorkflowStage,
  WorkflowActivity,
  WorkflowStageAction,
} from "@/types/protocol-agent";
import type { MyTrial } from "@/types/my-trials";
import { OAuthUser } from "@/types/auth";
import { ActiveOrgUser } from "@/types/user";
import { useProtocolChat } from "@/hooks/chatSocketProvider";
import { safeParseJSON, normalizeMetadata, mergeMetadata, buildProgressLine } from "@/utils";

type LayoutMode = "both" | "chatOnly" | "approvalOnly";

const KB_SOURCE_TYPE_LABELS: Record<string, string> = {
  research_agent: "Research",
  ctgov: "Clinical Trial",
  data_hub: "Data Hub",
};

export default function ResearchWorkflowPage({
  params,
}: {
  params: {
    trialId: string;
    moduleId: string;
    deliverableId: string;
    sectionId: string;
  };
}) {
  const { isAuthenticated, user, logout } = useAuth();

  const trialId = parseInt(params.trialId);
  const moduleId = parseInt(params.moduleId);
  const deliverableId = parseInt(params.deliverableId);
  const sectionId = parseInt(params.sectionId);

  // Replace the single loading flag with staged loading flags
  const [coreLoading, setCoreLoading] = useState(true);
  const [conversationsLoading, setConversationsLoading] = useState(true);
  const [chatLoading, setChatLoading] = useState(false);

  const [query, setQuery] = useState("");
  const [newChatCreating, setNewChatCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedbackSaving, setFeedbackSaving] = useState(false);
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
  const [currentStage, setCurrentStage] =
    useState<WorkflowStage | null>(null);

  // Comment states
  const [comments, setComments] = useState<SectionComment[]>([]);
  const [selectedComment, setSelectedComment] = useState<SectionComment | null>(
    null
  );
  const [activities, setActivities] = useState<WorkflowActivity[]>([]);
  const [workflowType, setWorkflowType] = useState<"approval" | "direct" | null>(null);
  const [directBlocks, setDirectBlocks] = useState<any[]>([]);

  const [selectedContentVersion, setSelectedContentVersion] =
    useState<ProtocolSectionContent | null>(null);
  const [feedbackItems, setFeedbackItems] = useState<SectionComment[]>([]);
  const [replyToComment, setReplyToComment] = useState<number | null>(null);
  const [newFeedback, setNewFeedback] = useState("");
  const [selectedText, setSelectedText] = useState("");
  const [selectedRange, setSelectedRange] = useState<any | null>(null);
  const [orgMembers, setOrgMembers] = useState<ActiveOrgUser[]>([]);
  const [chatStatus, setChatStatus] = useState<string>("active");

  // Resources (Data Hub + Knowledge Base) for the sidebar
  const [datahubResources, setDatahubResources] = useState<ResourceItem[]>([]);
  const [kbResources, setKbResources] = useState<ResourceItem[]>([]);
  const [datahubPage, setDatahubPage] = useState(0);
  const [kbPage, setKbPage] = useState(0);
  const [hasMoreDatahub, setHasMoreDatahub] = useState(false);
  const [hasMoreKb, setHasMoreKb] = useState(false);
  const [resourcesLoading, setResourcesLoading] = useState(false);
  const datahubLoadingMoreRef = useRef(false);
  const kbLoadingMoreRef = useRef(false);

  // Resources attached to the current chat message (drag & drop)
  const [attachedResources, setAttachedResources] = useState<ResourceItem[]>([]);

  const statusCheckedRef = useRef<number | null>(null); // Track which conversation_id we've checked status for
  const isRefreshingRef = useRef(false); // Prevent concurrent refresh calls
  const lastSentConversationIdRef = useRef<number | null>(null); // Track which conversation this tab last sent a message for
  const suppressAnalyzingRef = useRef(false); // Suppress "Analyzing..." placeholder after mid-stream refresh
  const manuallySelectedConversationIdRef = useRef<number | null>(null); // Track manually selected conversation
  const currentConversationIdRef = useRef<number | null>(null); // Track current conversation ID for refresh logic
  const streamingMessageIdRef = useRef<string | null>(null); // Track current AG-UI messageId to detect multiple messages per run

  // ---------------------------------------------------------------------------
  // Resource (Data Hub / Knowledge Base) helpers
  // ---------------------------------------------------------------------------

  const fetchDatahubResources = async (page: number, append: boolean) => {
    try {
      const resp = await listDataHubItems({
        my_trials_id: trialId,
        page,
        page_size: 20,
      });
      // Response shape: { org_id, my_trials_id, total_items, items: [...], page, page_size }
      const items: any[] = Array.isArray(resp?.items) ? resp.items : [];
      const total: number = resp?.total_items ?? items.length;
      const mapped: ResourceItem[] = items.map((item: any) => ({
        id: Number(item.id),
        resourceType: "datahub",
        title: item.title || item.file_name || `Item #${item.id}`,
        // Show source in second line; fall back to category, then generic label
        subtype: item.source || item.category || "Document",
        date: undefined, // response has no date fields
      }));
      setDatahubResources((prev) => (append ? [...prev, ...mapped] : mapped));
      setHasMoreDatahub(total > (page + 1) * 20);
    } catch (err: any) {
      console.error("Failed to fetch data hub resources:", err?.message);
    }
  };

  const fetchKbResources = async (page: number, append: boolean) => {
    try {
      const resp = await getKnowledgeBaseList({
        trial_id: trialId,
        module_id: moduleId,
        deliverable_id: deliverableId,
        page,
        limit: 20,
      });
      // Response shape: { knowledge_base_items: [...], pagination: { total_items, ... } }
      const items: any[] = Array.isArray(resp?.knowledge_base_items) ? resp.knowledge_base_items : [];
      const total: number = resp?.pagination?.total_items ?? items.length;
      const mapped: ResourceItem[] = items.map((item: any) => ({
        id: item.kb_id || Number(item.id),
        resourceType: "kb",
        title: item.title || item.nct_id || `KB #${item.id}`,
        // Show human-readable source_type label in second line
        subtype: KB_SOURCE_TYPE_LABELS[item.source_type] || item.source_type || "Knowledge Base",
        date: undefined,
      }));
      setKbResources((prev) => (append ? [...prev, ...mapped] : mapped));
      setHasMoreKb(total > (page + 1) * 20);
    } catch (err: any) {
      console.error("Failed to fetch knowledge base resources:", err?.message);
    }
  };

  const handleLoadMoreDatahub = useCallback(async () => {
    if (datahubLoadingMoreRef.current || !hasMoreDatahub) return;
    datahubLoadingMoreRef.current = true;
    const nextPage = datahubPage + 1;
    setDatahubPage(nextPage);
    await fetchDatahubResources(nextPage, true);
    datahubLoadingMoreRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMoreDatahub, datahubPage]);

  const handleLoadMoreKb = useCallback(async () => {
    if (kbLoadingMoreRef.current || !hasMoreKb) return;
    kbLoadingMoreRef.current = true;
    const nextPage = kbPage + 1;
    setKbPage(nextPage);
    await fetchKbResources(nextPage, true);
    kbLoadingMoreRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMoreKb, kbPage]);

  const handleDropResource = useCallback((item: ResourceItem) => {
    setAttachedResources((prev) => {
      const already = prev.some((r) => r.resourceType === item.resourceType && r.id === item.id);
      if (already) return prev;
      return [...prev, item];
    });
  }, []);

  const handleRemoveResource = useCallback((id: number, resourceType: "datahub" | "kb") => {
    setAttachedResources((prev) => prev.filter((r) => !(r.id === id && r.resourceType === resourceType)));
  }, []);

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

  // Load sidebar resources once on mount
  useEffect(() => {
    setResourcesLoading(true);
    Promise.all([
      fetchDatahubResources(1, false),
      fetchKbResources(0, false),
    ]).finally(() => setResourcesLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      // Reset message-boundary tracking so the first TEXT_MESSAGE_START of the
      // new run replaces the "Analyzing..." placeholder instead of pushing a new entry.
      streamingMessageIdRef.current = null;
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
      const isDelta = !!(
        parsed &&
        (parsed.delta || parsed.append || parsed.type === "delta")
      );

      // Detect if this TEXT_MESSAGE_START belongs to a new AG-UI message boundary.
      // messageId is only present on TEXT_MESSAGE_START events (non-delta), so this
      // check only activates when the backend starts a brand-new assistant message
      // within the same run (e.g. after a display_follow_up_questions tool call).
      //
      // IMPORTANT: update the ref synchronously HERE — before setMessages — so
      // React's automatic batching cannot cause the functional update and the
      // onProgress("Processing...") update (fired right after by chatSocketProvider)
      // to see inconsistent state.
      const incomingMessageId: string | undefined = parsed?.messageId;
      const isNewMessageBoundary = !!(
        incomingMessageId &&
        incomingMessageId !== streamingMessageIdRef.current
      );
      if (isNewMessageBoundary) {
        streamingMessageIdRef.current = incomingMessageId!;
      }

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

        // If the last message is not from the agent, always push a new one.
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

        // A new messageId signals the backend started a second (or third…) assistant
        // message within the same run. Push a fresh entry only when the previous
        // message already has real content — otherwise replace the placeholder
        // ("Analyzing..." or the empty string left by the first TEXT_MESSAGE_START).
        if (isNewMessageBoundary) {
          const lastHasContent =
            last.content &&
            last.content !== "Analyzing..." &&
            String(last.content).trim().length > 0;
          if (lastHasContent) {
            next.push({
              id: Date.now(),
              role: "agent",
              content: incomingText,
              created_at: new Date().toISOString(),
              ...(incomingMeta ? ({ metadata: incomingMeta } as any) : {}),
            } as any);
            return next;
          }
          // Fall through: replace the empty/Analyzing placeholder with this new start.
        }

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

  // Load comments (backend returns SectionCommentSummary with entries)
  const fetchSectionComments = async () => {
    if (currentStage?.stage_id == null) return;

    setSaving(true);
    try {
      const commentsData = await getSectionComments(
        trialId,
        moduleId,
        deliverableId,
        sectionId,
        currentStage.stage_id,
      );
      setComments(commentsData?.entries ?? []);
    } catch (err: any) {
      console.error(err?.message || "Failed to load section comments");
    } finally {
      setSaving(false);
    }
  };

  const fetchSectionFeedbacks = async () => {
    const stageId = currentStage?.stage_id;
    if (stageId == null) return;
    setSaving(true);
    try {
      const feedbacksData = await getSectionFeedbacks(
        trialId,
        moduleId,
        deliverableId,
        sectionId,
        stageId,
      );
      setFeedbackItems(feedbacksData?.entries ?? []);
    } catch (err: any) {
      console.error(err?.message || "Failed to load section feedbacks");
    } finally {
      setSaving(false);
    }
  };

  const onShowActivityDetails = (activity: WorkflowActivity) => {
    if (!currentStage?.stage_id) return;

    setLoadingContentVersion(true);
    setShowContentVersionModal(true);
    getActivityDetail(
      activity.association_id,
      trialId,
      moduleId,
      deliverableId,
      sectionId,
      currentStage?.stage_id,
    )
      .then((data) => {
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
    fetchSectionComments();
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

  useEffect(() => {
    const fetchAllConversations = async () => {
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
        console.error(error?.message || "Failed to load conversations.");
      } finally {
        setConversationsLoading(false);
      }
    }

    fetchAllConversations();
  }, [
    deliverableId,
    sectionId,
    extractChatStatus,
    normalizeConversationResponse,
  ]);

  // 2) Core section data (trial, section, workflow stages only; content/feedbacks loaded after current stage is known)
  useEffect(() => {
    const fetchCoreData = async () => {
      setCoreLoading(true);
      try {
        if (!trialId) return;
        const results = await Promise.allSettled([
          myTrialsDetail({ trial_id: String(trialId) }) as Promise<MyTrial>,
          listComponentsSections(
            sectionId
          ) as Promise<ProtocolSection>,
          getSectionWorkflow(
            trialId,
            moduleId,
            deliverableId,
            sectionId
          ),
        ]);

        const trialResult = results[0];
        const sectionResult = results[1];
        const workflowResult = results[2] as PromiseSettledResult<{
          section_id: number;
          deliverable_id: number;
          workflow_type: "approval" | "direct";
          workflow_id: number | null;
          workflow_stages: WorkflowStage[] | null;
          blocks: any[] | null;
        }>;

        if (trialResult.status === "fulfilled") {
          setTrialDetails(trialResult.value as MyTrial);
        } else {
          const msg =
            trialResult.reason instanceof Error
              ? trialResult.reason.message
              : String(trialResult.reason ?? "Failed to load trial details");
          showErrorToast(msg);
        }

        if (sectionResult.status === "fulfilled") {
          setSection(sectionResult.value as ProtocolSection);
        } else {
          const msg =
            sectionResult.reason instanceof Error
              ? sectionResult.reason.message
              : String(sectionResult.reason ?? "Failed to load section");
          showErrorToast(msg);
        }

        if (workflowResult.status === "fulfilled") {
          const wf = workflowResult.value;
          const workflow_stages = (wf?.workflow_stages || []) as WorkflowStage[];
          setWorkflowStages(workflow_stages);
          setWorkflowType(wf?.workflow_type ?? null);
          setDirectBlocks(wf?.blocks ?? []);
        } else {
          const msg =
            workflowResult.reason instanceof Error
              ? workflowResult.reason.message
              : String(workflowResult.reason ?? "Failed to load workflow details");
          showErrorToast(msg);
        }
      } catch (error: any) {
        showErrorToast(error?.message || "Failed to load protocol data.");
      } finally {
        setCoreLoading(false);
      }
    }
    fetchCoreData();
  }, [trialId, deliverableId, sectionId]);

  // Set current workflow stage and load content/feedbacks that depend on it
  useEffect(() => {
    const curStage = workflowStages.find((stage) => stage.is_current) ?? null;
    setCurrentStage(curStage);

    if (workflowStages.length === 0) return;

    const stageId = curStage?.stage_id;
    if (stageId == null) return;

    const fetchContentAndFeedbacks = async () => {
      try {
        const [contentData, feedbacksData, activitiesData] = await Promise.all([
          getContentDetail(trialId, moduleId, deliverableId, sectionId, stageId),
          getSectionFeedbacks(trialId, moduleId, deliverableId, sectionId, stageId),
          getActivityList(trialId, moduleId, deliverableId, sectionId, stageId),
        ]);
        if (contentData) {
          setSectionContent(contentData);
        }
        if (feedbacksData?.entries) {
          setFeedbackItems(feedbacksData.entries);
        }
        if (activitiesData) {
          setActivities(activitiesData.activities);
        }
      } catch (error: any) {
        console.error(
          error?.message ?? "Failed to load section content or feedbacks."
        );
      }
    }
    fetchContentAndFeedbacks();
  }, [workflowStages, deliverableId, sectionId, trialId, moduleId]);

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

    // TODO: include datahub/kb IDs in WS payload when backend supports it
    // const datahubIds = attachedResources.filter(r => r.resourceType === "datahub").map(r => r.id);
    // const kbIds = attachedResources.filter(r => r.resourceType === "kb").map(r => r.id);
    setAttachedResources([]);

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

  const handleLockStage = async () => {
    if (!sectionContent) return;

    setSaving(true);
    try {
      const response = await lockStage({
        deliverable_id: deliverableId,
        section_id: sectionId,
        stage_id: currentStage?.stage_id
      });

      setCurrentStage((prev: WorkflowStage | null) => ({ ...prev, ...{ is_locked: response.is_locked, locked_by: response.locked_by } }) as WorkflowStage);

      showSuccessToast(
        "Successfully locked the content so others can not edit."
      );
    } catch (error: any) {
      console.error(error?.message || "Failed to lock stage.");
    } finally {
      setSaving(false);
    }
  };

  const handleUnlockStage = async () => {
    if (!sectionContent) return;

    setSaving(true);
    try {
      const response = await unlockStage({
        deliverable_id: deliverableId,
        section_id: sectionId,
        stage_id: currentStage?.stage_id
      });

      showSuccessToast("Successfully unlocked the content.");

      setCurrentStage((prev: WorkflowStage | null) => ({ ...prev, ...{ is_locked: response.is_locked, locked_by: response.locked_by } }) as WorkflowStage);
    } catch (error: any) {
      console.error(error?.message || "Failed to unlock stage.");
    } finally {
      setSaving(false);
    }
  };

  const handleContentUpdate = async (content: string) => {
    if (!sectionContent || !currentStage?.stage_id) return;

    setSaving(true);
    try {
      await updateContent({
        deliverable_id: deliverableId,
        section_id: sectionId,
        stage_id: currentStage?.stage_id,
        content_id: sectionContent.content_id,
        content_text: content,
      });

      setSectionContent({ ...sectionContent, content });
      showSuccessToast("Successfully saved content.");
    } catch (error: any) {
      console.error(error?.message || "Failed to save content.");
    } finally {
      setSaving(false);
    }
  };

  const handleAdvanceStage = async (
    target_stage_id: number,
    action: string,
    comments: string | null
  ) => {
    if (!currentStage?.stage_id) return;

    try {
      const response = await advanceStage({
        deliverable_id: deliverableId,
        section_id: sectionId,
        current_stage_id: currentStage.stage_id,
        target_stage_id: target_stage_id,
        action: action,
        comments,
      });

      const wf = await getSectionWorkflow(trialId, moduleId, deliverableId, sectionId);
      const workflow_stages = (wf?.workflow_stages || []) as WorkflowStage[];
      setWorkflowStages(workflow_stages);

      showSuccessToast(response.message || "Stage advanced successfully");
    } catch (error: any) {
      console.error(error?.message || "Failed to save content.");
    }
  };

  const handleAddComment =
    (comment_type: string) => async (comment_text: string) => {
      const stageId = currentStage?.stage_id;
      if (!comment_text.trim() || stageId == null) return;
      if (!sectionContent || sectionContent.association_id == null) return;

      setSaving(true);
      try {
        await addComment({
          section_id: sectionId,
          stage_id: stageId,
          trial_id: trialId,
          association_id: sectionContent.association_id,
          comment_text: comment_text.trim(),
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
          await fetchSectionComments();
          setSelectedText("");
          setSelectedRange(null);
        } else {
          await fetchSectionFeedbacks();
        }
      } catch (err: any) {
        console.error(err?.message || "Failed to add comment");
      } finally {
        setSaving(false);
      }
    };

  const handleReplyComment = async (commentId: number, comment: string) => {
    const stageId = currentStage?.stage_id;
    if (stageId == null) return;
    setSaving(true);
    try {
      await replyComment({
        deliverable_id: deliverableId,
        section_id: sectionId,
        stage_id: stageId,
        parent_comment_id: commentId,
        comment_text: comment,
      });
      await fetchSectionComments();
    } catch (error: any) {
      console.error(error?.message || "failed to reply.");
    } finally {
      setSaving(false);
    }
  };

  const handleEditComment =
    (comment_type: string) => async (commentId: number, comment: string) => {
      const stageId = currentStage?.stage_id;
      if (stageId == null) return;
      try {
        if (comment_type === "comment") {
          setSaving(true);
          await editComment({
            section_id: sectionId,
            stage_id: stageId,
            trial_id: trialId,
            comment_id: commentId,
            comment_text: comment,
          });
          await fetchSectionComments();
        } else {
          setFeedbackSaving(true);
          await updateFeedback({
            section_id: sectionId,
            stage_id: stageId,
            trial_id: trialId,
            comment_id: commentId,
            comment_text: comment,
          });
          await fetchSectionFeedbacks();
        }
      } catch (error: any) {
        console.error(error?.message || "failed to edit the comment.");
      } finally {
        setSaving(false);
        setFeedbackSaving(false);
      }
    };

  const handleResolveComment =
    (comment_type: string) => async (comment_id: number) => {
      const stageId = currentStage?.stage_id;
      if (stageId == null) return;
      try {
        if (comment_type === "comment") {
          setSaving(true);
          await editComment({
            section_id: sectionId,
            stage_id: stageId,
            trial_id: trialId,
            comment_id: comment_id,
            is_resolved: true,
          });
          await fetchSectionComments();
        } else {
          setFeedbackSaving(true);
          await updateFeedback({
            section_id: sectionId,
            stage_id: stageId,
            trial_id: trialId,
            comment_id: comment_id,
            is_resolved: true
          });
          await fetchSectionFeedbacks();
        }
      } catch (error: any) {
        console.error(error?.message || "failed to edit the comment.");
      } finally {
        setSaving(false);
        setFeedbackSaving(false);
      }
    };

  const handleUnresolveComment =
    (comment_type: string) => async (comment_id: number) => {
      const stageId = currentStage?.stage_id;
      if (stageId == null) return;
      try {
        if (comment_type === "comment") {
          setSaving(true);
          await editComment({
            section_id: sectionId,
            stage_id: stageId,
            trial_id: trialId,
            comment_id: comment_id,
            is_resolved: false,
          });
          await fetchSectionComments();
        } else {
          setFeedbackSaving(true);
          await updateFeedback({
            section_id: sectionId,
            stage_id: stageId,
            trial_id: trialId,
            comment_id: comment_id,
            is_resolved: false
          });
          await fetchSectionFeedbacks();
        }
      } catch (error: any) {
        console.error(error?.message || "failed to edit the comment.");
      } finally {
        setSaving(false);
        setFeedbackSaving(false);
      }
    };

  const handleDeleteComment =
    (comment_type: string) => async (comment_id: number) => {
      const stageId = currentStage?.stage_id;
      if (stageId == null) return;
      try {
        if (comment_type === "comment") {
          setSaving(true);
          await deleteComment(sectionId, stageId, trialId, comment_id);
          await fetchSectionComments();
        } else {
          setFeedbackSaving(true);
          await deleteFeedback({
            section_id: sectionId,
            stage_id: stageId,
            trial_id: trialId,
            feedback_id: comment_id
          });
          await fetchSectionFeedbacks();
        }
      } catch (error: any) {
        showErrorToast(error?.message || "failed to delete the comment.");
      } finally {
        setSaving(false);
        setFeedbackSaving(false);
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
  const isDirectWorkflow = workflowType === "direct";
  /** Right panel is either Approval (stages) or Direct (content blocks); used for layout width and mobile switch */
  const hasRightPanel = hasWorkflowStages || isDirectWorkflow;
  const hasCoreDataForChat = Boolean(
    trialDetails
  );
  const hasCoreDataForApprove = Boolean(
    trialDetails && section && sectionContent && currentStage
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
          title={section ? section.section_name : undefined}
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
            datahubItems={datahubResources}
            kbItems={kbResources}
            resourcesLoading={resourcesLoading}
            hasMoreDatahub={hasMoreDatahub}
            hasMoreKb={hasMoreKb}
            onLoadMoreDatahub={handleLoadMoreDatahub}
            onLoadMoreKb={handleLoadMoreKb}
          />

          {/* Main Content Area */}
          <div className="flex-1 flex min-w-0">
            {/* Chat Section - hidden on narrow mobile when approval is active.
                If there are no workflow stages, ChatBox should take full width. */}
            {((!isNarrowMobile &&
              (layoutMode === "both" || layoutMode === "chatOnly")) ||
              (isNarrowMobile && mobileActiveSection === "chat")) && (
                <div
                  className={`${!isNarrowMobile &&
                    layoutMode === "both" &&
                    hasRightPanel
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
                      attachedResources={attachedResources}
                      onDropResource={handleDropResource}
                      onRemoveResource={handleRemoveResource}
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

            {/* Right panel: Approval workflow (ApprovalContent) or Direct workflow (DirectContent) */}
            {hasRightPanel &&
              (((!isNarrowMobile &&
                (layoutMode === "both" || layoutMode === "approvalOnly")) ||
                (isNarrowMobile && mobileActiveSection === "approval")) && (
                  <div
                    className={`${!isNarrowMobile && layoutMode === "both"
                      ? "w-1/2 min-w-0 flex-shrink-0"
                      : "w-full min-w-0"
                      } flex flex-col overflow-hidden`}
                  >
                    {hasWorkflowStages ? (
                      hasCoreDataForApprove && user ? (
                        <ApprovalContent
                          section={section!}
                          sectionContent={sectionContent!}
                          feedbackItems={feedbackItems}
                          saving={saving}
                          feedbackSaving={feedbackSaving}
                          setMobileMenuOpen={handleCloseMobileMenu}
                          onOpenMobileMenu={handleOpenMobileMenuFromApproval}
                          isNarrowMobile={isNarrowMobile}
                          mobileActiveSection={mobileActiveSection}
                          onSwitchToChat={() => setMobileActiveSection("chat")}
                          user={user as OAuthUser}
                          orgUsers={orgMembers}
                          stages={workflowStages}
                          currentStage={currentStage!}
                          lockStage={handleLockStage}
                          unlockStage={handleUnlockStage}
                          updateContent={handleContentUpdate}
                          advanceStage={handleAdvanceStage}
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
                      )
                    ) : (
                      isDirectWorkflow && (
                        <DirectContent
                          trialId={trialId}
                          moduleId={moduleId}
                          deliverableId={deliverableId}
                          sectionId={sectionId}
                          blocks={directBlocks}
                          onBlocksChange={setDirectBlocks}
                          setMobileMenuOpen={setMobileMenuOpen}
                          onOpenMobileMenu={handleOpenMobileMenuFromApproval}
                          isNarrowMobile={isNarrowMobile}
                          onSwitchToChat={() => setMobileActiveSection("chat")}
                        />
                      )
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
              activities={activities}
              onShowActivityDetails={onShowActivityDetails}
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
