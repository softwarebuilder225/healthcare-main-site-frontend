"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";

// Import your existing API functions
import {
  enterProtocolSectionChat,
  filterProtocolSectionChatHistory,
  getProtocolConverstion,
  myProtocolsDetail,
  checkConversationStatus,
  retrieveProtocolSection,
  retrieveProtocolSectionContent,
  updateProtocolSectionContent,
  updateProtocolSectionContentLock,
  retrieveWorkflowDetails,
  updateWorkflowStatus,
  retrieveWorkflowActivities,
  startNewChat,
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

// Import your existing components
import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import {
  Conversation,
  Message,
  ConversationHistoryItem,
  SectionComment,
  ProtocolSection,
  Protocol,
  ProtocolSectionContent,
  WorkflowStage,
  SectionEvent,
  WorkflowStageAction,
} from "@/types/protocol-agent";
import { useAuth } from "@/components/contexts/AuthContext";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import NewChatModal from "@/components/ui/protocols/chat/NewChatModal";
import ChatHistoryModal from "@/components/ui/protocols/chat/ChatHistoryModal";
import ChatLeftSideBar from "@/components/ui/protocols/chat/ChatLeftSidebar";
import Loading from "@/components/ui/protocols/chat/Loading";
import ChatRightSideBar from "@/components/ui/protocols/chat/ChatRightSidebar";
import ChatHeader from "@/components/ui/protocols/chat/ChatHeader";
import ApprovalContent from "@/components/ui/protocols/chat/ApprovalContent";
import ChatBox from "@/components/ui/protocols/chat/ChatBox";
import { OAuthUser } from "@/types/auth";
import { ActiveOrgUser } from "@/types/user";
import { getCustomerOrgUsers } from "@/app/api/settings/users";

// Import the new WebSocket hook
import { useProtocolChat } from "@/hooks/socketProvider";
import ContentVersionModal from "@/components/ui/protocols/chat/ContentVersionModal";

type LayoutMode = "both" | "chatOnly" | "approvalOnly";

export default function ProtocolFeasibilityAnalysisPage({
  params,
}: {
  params: { protocolId: number; sectionId: number };
}) {
  const { isAuthenticated, user, logout } = useAuth();
  const { protocolId, sectionId } = params;

  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [loadingContentVersion, setLoadingContentVersion] = useState(false);

  const LAYOUT_MODE_KAY = "analysis-layout-mode";
  const LEFT_SIDEBAR_COLLAPSED_KEY = "analysis-left-sidebar-collapsed";
  const RIGHT_SIDEBAR_COLLAPSED_KEY = "analysis-right-sidebar-collapsed";
  const SPLIT_PERCENT_KEY = "analysis-split-percent"; // persist chat/approval split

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

  // Chat/Approval resizable split
  const [splitPercent, setSplitPercent] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem(SPLIT_PERCENT_KEY);
      const parsed = raw ? parseFloat(raw) : 50;
      return Number.isFinite(parsed) ? Math.min(75, Math.max(25, parsed)) : 50;
    }
    return 50;
  });
  const [isResizing, setIsResizing] = useState(false);
  const centerContainerRef = useRef<HTMLDivElement | null>(null);

  // Modal states
  const [showStartModal, setShowStartModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showContentVersionModal, setShowContentVersionModal] = useState(false);

  // Data states
  const [history, setHistory] = useState<ConversationHistoryItem[]>([]);
  const [currentConversation, setCurrentConversation] =
    useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [protocol, setProtocol] = useState<Protocol | null>(null);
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
  const statusPollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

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

  const clearStatusPolling = useCallback(() => {
    if (statusPollingRef.current) {
      clearInterval(statusPollingRef.current);
      statusPollingRef.current = null;
    }
  }, []);

  const refreshConversationData = useCallback(async () => {
    try {
      const [conversationResponse, historyData] = await Promise.all([
        enterProtocolSectionChat({
          protocol_id: protocolId,
          section_id: sectionId,
        }),
        filterProtocolSectionChatHistory({
          protocol_id: protocolId,
          section_id: sectionId,
        }),
      ]);

      const normalizedConversation =
        normalizeConversationResponse(conversationResponse);
      setCurrentConversation(normalizedConversation);
      setMessages(normalizedConversation?.messages ?? []);
      if (historyData && historyData.length) {
        setHistory(historyData);
      } else if (normalizedConversation) {
        setHistory([
          {
            conversation_id: normalizedConversation.conversation_id,
            title: normalizedConversation.title || "New Chat",
            message_count: normalizedConversation.message_count ?? 0,
            last_updated: new Date().toISOString(),
          },
        ]);
      }
      setChatStatus(extractChatStatus(conversationResponse));
    } catch (error: any) {
      console.error("Failed to refresh conversation", error);
    }
  }, [protocolId, sectionId, extractChatStatus, normalizeConversationResponse]);

  const checkConversationHeartbeat = useCallback(async () => {
    if (!currentConversation) return;
    try {
      const data = await checkConversationStatus(
        protocolId,
        currentConversation.conversation_id
      );
      const nextStatus = data?.status || chatStatus;
      if (nextStatus) {
        setChatStatus(nextStatus);
      }
      if (nextStatus === "active") {
        clearStatusPolling();
        await refreshConversationData();
      }
    } catch (error) {
      console.error("Failed to check conversation status", error);
    }
  }, [
    protocolId,
    currentConversation,
    chatStatus,
    clearStatusPolling,
    refreshConversationData,
  ]);

  const startStatusPolling = useCallback(() => {
    if (statusPollingRef.current || !currentConversation) return;
    statusPollingRef.current = setInterval(() => {
      checkConversationHeartbeat();
    }, 10000);
  }, [currentConversation, checkConversationHeartbeat]);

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

  useEffect(() => {
    localStorage.setItem(SPLIT_PERCENT_KEY, String(splitPercent));
  }, [splitPercent]);

  // Handle drag events for splitter (mouse + touch)
  useEffect(() => {
    if (!isResizing) return;

    const handleMove = (e: MouseEvent | TouchEvent) => {
      const container = centerContainerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      let clientX: number;

      if (e instanceof TouchEvent) {
        if (e.touches.length === 0) return;
        clientX = e.touches[0].clientX;
      } else {
        clientX = e.clientX;
      }

      const x = clientX - rect.left;
      const percent = (x / rect.width) * 100;
      const clamped = Math.min(75, Math.max(25, percent));
      setSplitPercent(clamped);
    };

    const stop = () => setIsResizing(false);

    // Visual feedback and prevent text selection while dragging
    const prevUserSelect = document.body.style.userSelect;
    const prevCursor = document.body.style.cursor;
    document.body.style.userSelect = "none";
    document.body.style.cursor = "col-resize";

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", stop);
    window.addEventListener("touchmove", handleMove, { passive: false });
    window.addEventListener("touchend", stop);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", stop);
      window.removeEventListener("touchmove", handleMove);
      window.removeEventListener("touchend", stop);
      document.body.style.userSelect = prevUserSelect;
      document.body.style.cursor = prevCursor;
    };
  }, [isResizing]);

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
        showErrorToast(err?.message || "Failed to fetch organization users");
      });
  }, []);

  // WebSocket connection with improved lifecycle management
  const webSocket = useProtocolChat(
    protocolId,
    {
      onError: (message: string) => {
        showErrorToast(message);
        setSending(false);
      },
      onExpiredToken: () => {
        logout();
      },
      onProcessingStart: () => {
        setSending(true);
        setChatStatus("in_progress");
        startStatusPolling();
      },
      onProcessingComplete: () => {
        setSending(false);
        setChatStatus("active");
        clearStatusPolling();
      },
      onDataReceived: (message: string) => {
        // setMessages((prev) => [
        //   ...prev,
        //   {
        //     id: Date.now(),
        //     role: "agent",
        //     content: message,
        //     timestamp: new Date().toISOString(),
        //   },
        // ]);
        console.log(message);
      },
      onStreamingReceived: (message: string) => {
        setMessages((prev) =>
          prev.map((item, idx) =>
            idx === prev.length - 1 ? { ...item, content: message } : item
          )
        );
      },
    },
    `/ws/abp/protocol/${protocolId}/ws/tool`
  );

  // Update messages when conversation changes
  useEffect(() => {
    if (!currentConversation) return;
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
      startStatusPolling();
    } else {
      clearStatusPolling();
    }
  }, [chatStatus, currentConversation, startStatusPolling, clearStatusPolling]);

  useEffect(() => {
    return () => {
      clearStatusPolling();
    };
  }, [clearStatusPolling]);

  // Load comments
  const fetchComments = async () => {
    if (!sectionContent) return;

    setSaving(true);
    try {
      const { comments } = await getComments(
        protocolId,
        sectionId,
        sectionContent.id
      );
      setComments(comments);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to load comments");
    } finally {
      setSaving(false);
    }
  };

  // Loading feedbacks
  const fetchFeedbacks = async () => {
    setSaving(true);
    try {
      const { content_versions_feedbacks = [] } = await getFeedbacks(
        protocolId,
        sectionId
      );
      setFeedbackItems(
        content_versions_feedbacks.flatMap((item: any) => item.feedbacks)
      );
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to load comments");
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
      protocolId,
      sectionId,
      event.content_version_id
    )
      .then((data) => {
        console.log("contentVersion: ", data);
        setContentVersions([...contentVersions, data]);
        setSelectedContentVersion(data);
      })
      .catch((error: any) => {
        showErrorToast(
          error?.message || "Failed to retrieve the content version."
        );
      })
      .finally(() => {
        setLoadingContentVersion(false);
      });
  };

  useEffect(() => {
    fetchComments();
  }, [protocolId, sectionId, sectionContent]);

  // Load conversation
  const fetchConversation = async (conversationId: number) => {
    setLoading(true);
    try {
      const conversation = await getProtocolConverstion(
        protocolId,
        conversationId
      );
      setCurrentConversation(conversation);
      setChatStatus(
        conversation.chat_status || conversation.status || "active"
      );
    } finally {
      setLoading(false);
    }
  };

  // Initialize data
  useEffect(() => {
    (async () => {
      setLoading(true);

      try {
        const [
          conversationResponse,
          historyData,
          protocolData,
          sectionData,
          sectionContentData,
          { workflow_stages = [] },
          { content_versions_feedbacks = [] },
        ] = await Promise.all([
          enterProtocolSectionChat({
            protocol_id: protocolId,
            section_id: sectionId,
          }),
          filterProtocolSectionChatHistory({
            protocol_id: protocolId,
            section_id: sectionId,
          }),
          myProtocolsDetail({ protocol_id: protocolId }),
          retrieveProtocolSection(protocolId, sectionId),
          retrieveProtocolSectionContent(protocolId, sectionId),
          retrieveWorkflowDetails(protocolId, sectionId),
          getFeedbacks(protocolId, sectionId),
        ]);

        const normalizedConversation =
          normalizeConversationResponse(conversationResponse);
        setCurrentConversation(normalizedConversation);
        setMessages(normalizedConversation?.messages ?? []);
        setChatStatus(extractChatStatus(conversationResponse));
        if (historyData && historyData.length) {
          setHistory(historyData);
        } else if (normalizedConversation) {
          setHistory([
            {
              conversation_id: normalizedConversation.conversation_id,
              title: normalizedConversation.title || "New Chat",
              message_count: normalizedConversation.message_count ?? 0,
              last_updated: new Date().toISOString(),
            },
          ]);
        }
        setProtocol(protocolData);
        setSection(sectionData);
        setSectionContent(sectionContentData);
        setContentVersions([sectionContentData]);
        setWorkflowStages(workflow_stages);
        setFeedbackItems(
          content_versions_feedbacks.flatMap((item: any) => item.feedbacks)
        );

        const { events } = await retrieveWorkflowActivities(
          protocolId,
          sectionId
        );
        setEvents(events);
      } catch (error: any) {
        console.error("Initialization error:", error);
        showErrorToast(error?.message || "Failed to load protocol data.");
      } finally {
        setLoading(false);
      }
    })();
  }, [protocolId, sectionId, extractChatStatus, normalizeConversationResponse]);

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
      showErrorToast("Please wait for the agent to finish processing.");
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
      showErrorToast("Failed to send message. Please try again.");
      // Remove the user message if sending failed
      setMessages((prev) => prev.filter((msg) => msg.id !== userMessage.id));
      return;
    }

    setQuery("");
    setChatStatus("in_progress");
    startStatusPolling();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim()) return;
    handlerSendMessage();
  };

  const handleHistoryClick = (conversation: ConversationHistoryItem) => {
    if (
      !currentConversation ||
      currentConversation.conversation_id !== conversation.conversation_id
    ) {
      fetchConversation(conversation.conversation_id);
    }
    setMobileMenuOpen(false);
    setShowHistoryModal(false);
  };

  const handleNewChat = async () => {
    if (chatStatus === "initializing" || chatStatus === "in_progress") {
      showErrorToast("Please wait for the agent to finish processing.");
      return;
    }
    setSaving(true);
    try {
      const { conversation } = await startNewChat({
        protocol_id: protocolId,
        section_id: sectionId,
        force_new: true,
        message_limit: 50,
      });

      showSuccessToast("Created successfully.");
      setHistory([
        {
          conversation_id: conversation.conversation_id,
          title: conversation.title,
          message_count: conversation.total_message_count,
          last_updated: conversation.oldest_timestamp,
        },
        ...history,
      ]);
      setCurrentConversation(conversation);
      setMessages(conversation.messages || []);
      const status =
        conversation.chat_status || conversation.status || "active";
      setChatStatus(status);
      if (status === "initializing" || status === "in_progress") {
        startStatusPolling();
      }
      setShowStartModal(false);
    } catch (err: any) {
      console.error(err);
      showErrorToast(err?.message || "Failed to start new chat.");
    } finally {
      setSaving(false);
    }
  };

  const handleContentLockStatusUpdate = async (action: string) => {
    if (!sectionContent) return;

    setSaving(true);
    try {
      const { is_locked, locked_by } = await updateProtocolSectionContentLock({
        protocol_id: protocolId,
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
      showErrorToast(error?.message || "Failed to change lock status.");
    } finally {
      setSaving(false);
    }
  };

  const handleContentUpdate = async (content: string) => {
    if (!sectionContent) return;

    setSaving(true);
    try {
      await updateProtocolSectionContent({
        protocol_id: protocolId,
        section_id: sectionId,
        content_version_id: sectionContent.id,
        content,
      });

      setSectionContent({ ...sectionContent, content });
      showSuccessToast("Successfully saved.");
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to save content.");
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
        protocol_id: protocolId,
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
        retrieveProtocolSectionContent(protocolId, sectionId),
        retrieveWorkflowDetails(protocolId, sectionId),
      ]);

      setSectionContent(sectionContentData);
      setWorkflowStages(workflow_stages);

      const { events } = await retrieveWorkflowActivities(
        protocolId,
        sectionId
      );
      setEvents(events);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to save content.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddComment =
    (comment_type: string) => async (comment_text: string) => {
      if (!comment_text.trim() || !sectionContent) return;

      setSaving(true);
      try {
        await addComment(protocolId, sectionId, sectionContent.id, {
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
        showErrorToast(err?.message || "Failed to add comment");
      }
    };

  const handleReplyComment = async (commentId: number, comment: string) => {
    setSaving(true);
    try {
      await replyComment(protocolId, sectionId, commentId, {
        comment_text: comment,
        comment_type: "comment",
      });
      await fetchComments();
    } catch (error: any) {
      showErrorToast(error?.message || "failed to reply.");
    } finally {
      setSaving(false);
    }
  };

  const handleEditComment =
    (comment_type: string) => async (commentId: number, comment: string) => {
      if (!sectionContent) {
        showErrorToast("No content version is selected.");
        return;
      }
      setSaving(true);
      try {
        if (comment_type == "comment") {
          await editComment(
            protocolId,
            sectionId,
            sectionContent.id,
            commentId,
            {
              comment_text: comment,
            }
          );
          await fetchComments();
        } else {
          await updateFeedback(protocolId, sectionId, commentId, {
            comment_text: comment,
          });
          await fetchFeedbacks();
        }
      } catch (error: any) {
        showErrorToast(error?.message || "failed to edit the comment.");
      } finally {
        setSaving(false);
      }
    };

  const handleResolveComment =
    (comment_type: string) => async (comment_id: number) => {
      if (!sectionContent) {
        showErrorToast("No content version is selected.");
        return;
      }
      setSaving(true);
      try {
        if (comment_type === "comment") {
          await editComment(
            protocolId,
            sectionId,
            sectionContent.id,
            comment_id,
            {
              is_resolved: true,
            }
          );

          await fetchComments();
        } else {
          await updateFeedback(protocolId, sectionId, comment_id, {
            is_resolved: true,
          });
          await fetchFeedbacks();
        }
      } catch (error: any) {
        showErrorToast(error?.message || "failed to edit the comment.");
      } finally {
        setSaving(false);
      }
    };

  const handleUnresolveComment =
    (comment_type: string) => async (comment_id: number) => {
      if (!sectionContent) {
        showErrorToast("No content version is selected.");
        return;
      }

      setSaving(true);
      try {
        if (comment_type === "comment") {
          await editComment(
            protocolId,
            sectionId,
            sectionContent.id,
            comment_id,
            {
              is_resolved: false,
            }
          );
          await fetchComments();
        } else {
          await updateFeedback(protocolId, sectionId, comment_id, {
            is_resolved: false,
          });
          await fetchFeedbacks();
        }
      } catch (error: any) {
        showErrorToast(error?.message || "failed to edit the comment.");
      } finally {
        setSaving(false);
      }
    };

  const handleDeleteComment =
    (comment_type: string) => async (comment_id: number) => {
      if (!sectionContent) {
        showErrorToast("No content version is selected.");
        return;
      }

      setSaving(true);
      try {
        if (comment_type === "comment") {
          await deleteComment(
            protocolId,
            sectionId,
            sectionContent.id,
            comment_id
          );

          await fetchComments();
        } else {
          await deleteFeedback(protocolId, sectionId, comment_id);
          await fetchFeedbacks();
        }
      } catch (error: any) {
        showErrorToast(error?.message || "failed to delete the comment.");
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

  const handleShowChatFromSidebar = () => {
    if (layoutMode === "approvalOnly") {
      setLayoutMode("both");
    } else {
      setLayoutMode("chatOnly");
    }
  };

  const breadcrumbLinks = [
    { title: "My Trials", to: "/my-trials" },
    {
      title: protocol?.trial_id
        ? `Section Dashboard (${protocol.trial_id})`
        : "Section Dashboard",
      to: `/my-trials/${protocolId}/section`,
    },
    { title: section?.title || "loading..." },
  ];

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

        {loading ? (
          <Loading />
        ) : (
          <MainCard className="flex relative p-0 border border-gray-300 rounded-lg h-[calc(100vh-213px)] min-h-[400px] overflow-hidden">
            {/* Mobile Overlay */}
            {mobileMenuOpen && (
              <div
                className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                onClick={() => setMobileMenuOpen(false)}
              />
            )}

            {/* Left Sidebar - Conversations */}
            <ChatLeftSideBar
              leftSidebarCollapsed={leftSidebarCollapsed}
              mobileMenuOpen={mobileMenuOpen}
              setLeftSidebarCollapsed={setLeftSidebarCollapsed}
              setMobileMenuOpen={setMobileMenuOpen}
              setShowStartModal={setShowStartModal}
              conversations={history}
              onSelectConversation={handleHistoryClick}
              onDeleteConversation={(item: ConversationHistoryItem) => {}}
              currentConversationId={currentConversation?.conversation_id}
              showApprovalContent={handleShowApprovalFromSidebar}
              layoutMode={layoutMode}
              disableNewChat={chatActionsDisabled}
            />

            {/* Main Content Area */}
            <div className="flex-1 flex" ref={centerContainerRef}>
              {/* Chat Section */}
              {(layoutMode === "both" || layoutMode === "chatOnly") && (
                <div
                  className={`${
                    layoutMode === "both"
                      ? "border-r border-gray-200"
                      : "w-full"
                  }`}
                  style={
                    layoutMode === "both"
                      ? { flexBasis: `${splitPercent}%`, minWidth: 0 }
                      : undefined
                  }
                >
                  {protocol &&
                    section &&
                    sectionContent &&
                    currentWorkflowStage && (
                      <ChatBox
                        setMobileMenuOpen={setMobileMenuOpen}
                        loading={loading}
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
                    )}
                </div>
              )}

              {/* Vertical Splitter (draggable) */}
              {layoutMode === "both" && (
                <div
                  className="hidden md:block w-1.5 bg-gray-200 hover:bg-gray-300 cursor-col-resize relative z-10"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setIsResizing(true);
                  }}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    setIsResizing(true);
                  }}
                  onDoubleClick={() => setSplitPercent(50)}
                  role="separator"
                  aria-orientation="vertical"
                  aria-valuenow={Math.round(splitPercent)}
                  aria-valuemin={25}
                  aria-valuemax={75}
                  title="Drag to resize. Double-click to reset."
                />
              )}

              {/* Approval Content Section */}
              {(layoutMode === "both" || layoutMode === "approvalOnly") && (
                <div
                  className={`${layoutMode === "both" ? "" : "w-full"}`}
                  style={
                    layoutMode === "both"
                      ? { flexBasis: `${100 - splitPercent}%`, minWidth: 0 }
                      : undefined
                  }
                >
                  {protocol &&
                    section &&
                    sectionContent &&
                    currentWorkflowStage &&
                    user && (
                      <ApprovalContent
                        section={section}
                        sectionContent={sectionContent}
                        feedbackItems={feedbackItems}
                        saving={saving}
                        setMobileMenuOpen={setMobileMenuOpen}
                        user={user as OAuthUser}
                        orgUsers={orgMembers}
                        stages={workflowStages}
                        currentStage={currentWorkflowStage}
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
                    )}
                </div>
              )}
            </div>

            {/* Right Sidebar - Comments */}
            <ChatRightSideBar
              rightSidebarCollapsed={rightSidebarCollapsed}
              setRightSidebarCollapsed={setRightSidebarCollapsed}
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
            />
          </MainCard>
        )}
      </MainCard>

      {/* Modals */}
      <NewChatModal
        isOpen={showStartModal}
        loading={saving}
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
