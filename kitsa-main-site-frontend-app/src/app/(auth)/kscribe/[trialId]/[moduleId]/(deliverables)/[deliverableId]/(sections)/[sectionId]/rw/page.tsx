"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import DocumentViewer from "@/components/ui/DocumentViewer";
import NewChatModal from "@/components/ui/protocols/chat/NewChatModal";
import ChatHistoryModal from "@/components/ui/protocols/chat/ChatHistoryModal";
import ChatLeftSideBar from "@/components/ui/protocols/chat/ChatLeftSidebar";
import ChatRightSideBar from "@/components/ui/protocols/chat/ChatRightSidebar";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageHeader from "@/components/ui/PageHeader";
import Chip from "@/components/ui/Chip";
import ApprovalContent from "@/components/ui/protocols/chat/ApprovalContent";
import DirectContent from "@/components/ui/protocols/chat/DirectContent";
import StreamChatPanel from "@/components/ui/protocols/chat/StreamChatPanel";
import ContentVersionModal from "@/components/ui/protocols/chat/ContentVersionModal";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ChatBoxSkeleton from "@/components/ui/protocols/chat/ChatBoxSkeleton";
import ApprovalSkeleton from "@/components/ui/protocols/chat/ApprovalSkeleton";
import { useAuth } from "@/components/contexts/AuthContext";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import {
  MenuOutlined,
  MessageOutlined,
  CheckCircleOutlined,
  LayoutOutlined,
  ExpandOutlined
} from "@ant-design/icons";

import {
  enterProtocolSectionChat,
  filterProtocolSectionChatHistory,
  getProtocolConversation,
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
  addActivityComment,
  replyActivityComment,
  editActivityComment,
  deleteActivityComment,
  getSectionFeedbacks,
  updateFeedback,
  deleteFeedback,
} from "@/app/api/my-protocols/comments";
import { getCustomerOrgUsers } from "@/app/api/organization";
import { listDataHubItems, getKnowledgeBaseList } from "@/app/api/my-trials/apb";
import { getKScribeDeliverables } from "@/app/api/kscribe";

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
import type { InitialMessage } from "@/components/ui/protocols/chat/StreamTypes";

type LayoutMode = "both" | "chatOnly" | "approvalOnly";
type WorkspaceView = "research" | "review" | "full";

const KB_SOURCE_TYPE_LABELS: Record<string, string> = {
  research_agent: "Research",
  ctgov: "Clinical Trial",
  data_hub: "Data Hub",
};

export default function ResearchWorkflowPage() {
  const { isAuthenticated, user, logout } = useAuth();

  const routeParams = useParams();
  const trialId = parseInt(routeParams.trialId as string, 10);
  const moduleId = parseInt(routeParams.moduleId as string, 10);
  const deliverableId = parseInt(routeParams.deliverableId as string, 10);
  const sectionId = parseInt(routeParams.sectionId as string, 10);

  // Replace the single loading flag with staged loading flags
  const [coreLoading, setCoreLoading] = useState(true);
  const [conversationsLoading, setConversationsLoading] = useState(true);
  const [chatLoading, setChatLoading] = useState(false);

  const [newChatCreating, setNewChatCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedbackSaving, setFeedbackSaving] = useState(false);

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

  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>("research");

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
  const [currentDeliverable, setCurrentDeliverable] = useState<any>(null);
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

  // Document viewer modal (Data Hub items)
  const [showDocViewerModal, setShowDocViewerModal] = useState(false);
  const [selectedDocForViewer, setSelectedDocForViewer] = useState<{
    src: string;
    file_name?: string;
  } | null>(null);

  const manuallySelectedConversationIdRef = useRef<number | null>(null); // Track manually selected conversation
  const currentConversationIdRef = useRef<number | null>(null); // Track current conversation ID

  // ---------------------------------------------------------------------------
  // Resource (Data Hub / Knowledge Base) helpers
  // ---------------------------------------------------------------------------

  // Keeps track of active filter params so pagination re-uses them.
  const datahubFilterRef = useRef<{ search?: string; category?: string; source?: string; file_type?: string }>({});
  const kbFilterRef = useRef<{ document_name?: string; source_type?: string }>({});

  /** `page` is 1-based (matches listDataHubItems). */
  const fetchDatahubResources = async (
    page: number,
    append: boolean,
    filterOverride?: typeof datahubFilterRef.current,
  ) => {
    const activeFilters = filterOverride !== undefined ? filterOverride : datahubFilterRef.current;
    try {
      const resp = await listDataHubItems({
        my_trials_id: trialId,
        associated_deliverable_id: deliverableId,
        page,
        limit: 20,
        ...activeFilters,
      });
      // Response: { org_id, items, pagination: { total_count, page, limit, ... } } plus normalized total_items
      const items: any[] = Array.isArray(resp?.items) ? resp.items : [];
      const total: number = resp?.total_items ?? resp?.total ?? items.length;
      const mapped: ResourceItem[] = items.map((item: any) => ({
        id: Number(item.id),
        resourceType: "datahub",
        title: item.title || item.file_name || `Item #${item.id}`,
        subtype: item.source || item.category || "Document",
        date: undefined,
        s3_url: item.s3_url || undefined,
      }));
      setDatahubResources((prev) => (append ? [...prev, ...mapped] : mapped));
      setHasMoreDatahub(total > page * 20);
      setDatahubPage(page);
    } catch (err: any) {
      console.error("Failed to fetch data hub resources:", err?.message);
    }
  };

  const fetchKbResources = async (
    page: number,
    append: boolean,
    filterOverride?: typeof kbFilterRef.current,
  ) => {
    const activeFilters = filterOverride !== undefined ? filterOverride : kbFilterRef.current;
    try {
      const resp = await getKnowledgeBaseList({
        trial_id: trialId,
        module_id: moduleId,
        deliverable_id: deliverableId,
        page,
        limit: 20,
        ...activeFilters,
      } as Parameters<typeof getKnowledgeBaseList>[0]);
      // Response shape: { knowledge_base_items: [...], pagination: { total_items, ... } }
      const items: any[] = Array.isArray(resp?.knowledge_base_items) ? resp.knowledge_base_items : [];
      const total: number = resp?.pagination?.total_items ?? items.length;
      const mapped: ResourceItem[] = items.map((item: any) => ({
        id: item.kb_id || Number(item.id),
        resourceType: "kb",
        title: item.title || item.nct_id || `KB #${item.id}`,
        subtype: KB_SOURCE_TYPE_LABELS[item.source_type] || item.source_type || "Knowledge Base",
        date: undefined,
        url: item.url || undefined,
        nct_id: item.nct_id || undefined,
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

  const handleApplyDatahubFilters = useCallback(
    async (params: { search?: string; category?: string; source?: string; file_type?: string }) => {
      datahubFilterRef.current = params;
      setResourcesLoading(true);
      await fetchDatahubResources(1, false, params);
      setResourcesLoading(false);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trialId, deliverableId],
  );

  const handleApplyKbFilters = useCallback(
    async (params: { document_name?: string; source_type?: string }) => {
      kbFilterRef.current = params;
      setResourcesLoading(true);
      await fetchKbResources(0, false, params);
      setResourcesLoading(false);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trialId, moduleId, deliverableId],
  );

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

  const handleOpenDatahubItem = useCallback((item: ResourceItem) => {
    if (!item.s3_url) return;
    setSelectedDocForViewer({
      src: item.s3_url,
      file_name: item.title,
    });
    setShowDocViewerModal(true);
  }, []);

  const normalizeConversationResponse = useCallback((response: any) => {
    if (!response) return null;
    return response.conversation ?? response;
  }, []);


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

  // WebSocket streaming is now handled internally by StreamChatPanel via useStreamChat.

  // Sync messages state when conversation changes (used as initialMessages for StreamChatPanel)
  useEffect(() => {
    if (!currentConversation) return;
    currentConversationIdRef.current = currentConversation.conversation_id;
    setMessages(currentConversation.messages);
  }, [currentConversation]);

  useEffect(() => {
    if (!selectedText.trim()) return;

    setSelectedComment(null);
  }, [selectedText]);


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
  }, [deliverableId, sectionId, currentStage?.stage_id]);

  // Load conversation
  const fetchConversation = async (conversationId: number) => {
    setChatLoading(true);
    try {
      const conversation = await getProtocolConversation(
        deliverableId,
        conversationId
      );
      setCurrentConversation(conversation);
      currentConversationIdRef.current = conversation?.conversation_id ?? null;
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
          getKScribeDeliverables({
            trial_id: trialId,
            module_id: moduleId,
          }),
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

        const deliverablesResult = results[3];
        if (deliverablesResult.status === "fulfilled") {
          const responseData = deliverablesResult.value as {
            deliverables?: any[];
          };
          const deliverable =
            responseData?.deliverables?.find(
              (d: any) => d.id === deliverableId
            ) || null;
          setCurrentDeliverable(deliverable);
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
  }, [trialId, moduleId, deliverableId, sectionId]);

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
    setShowHistoryModal(false);
  };

  const handleNewChat = async () => {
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
      manuallySelectedConversationIdRef.current = conversation.conversation_id;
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
        await addActivityComment({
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
      await replyActivityComment({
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
          await editActivityComment({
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
          await editActivityComment({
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
          await editActivityComment({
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
          await deleteActivityComment(sectionId, stageId, trialId, comment_id);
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

  const handleWorkspaceViewChange = useCallback(
    (next: WorkspaceView) => {
      setMobileMenuOpen(false);
      setMobileSidebarTarget(null);
      setWorkspaceView(next);
      if (next === "full") {
        setLeftSidebarCollapsed(true);
        setRightSidebarCollapsed(true);
      }
      if (next === "research") {
        setLeftSidebarCollapsed(false);
      }
      if (next === "review" && workflowStages.length > 0) {
        setRightSidebarCollapsed(false);
      }
    },
    [workflowStages]
  );

  const handleSwitchFromApprovalMobileToChat = useCallback(() => {
    setWorkspaceView((prev) => (prev === "review" ? "research" : prev));
    setMobileActiveSection("chat");
  }, []);

  const handleShowApprovalFromSidebar = () => {
    if (workspaceView === "research") {
      handleWorkspaceViewChange("review");
      setLayoutMode("both");
      return;
    }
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

  const handleClearSelectionAndComment = () => {
    setSelectedText("");
    setSelectedRange(null);
    setSelectedComment(null);
  };

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    {
      title: (trialDetails?.trial_display_id || String(trialId)),
      to: `/kscribe/${trialId}/${moduleId}`,
    },
    {
      title: currentDeliverable?.deliverable_name || currentDeliverable?.name || "",
      to: `/kscribe/${trialId}/${moduleId}/${deliverableId}`,
    },
    { title: section?.section_name ?? "" },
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

  const isFullWorkspace = workspaceView === "full";
  const isResearchView = workspaceView === "research";
  const isReviewView = workspaceView === "review";

  const showReviewEmpty = isReviewView && !hasWorkflowStages;

  const showChatColumnFull =
    isFullWorkspace &&
    ((!isNarrowMobile &&
      (layoutMode === "both" || layoutMode === "chatOnly")) ||
      (isNarrowMobile && mobileActiveSection === "chat"));

  const showChatColumn = isResearchView || showChatColumnFull;

  const showApprovalColumnFull =
    isFullWorkspace &&
    hasRightPanel &&
    ((!isNarrowMobile &&
      (layoutMode === "both" || layoutMode === "approvalOnly")) ||
      (isNarrowMobile && mobileActiveSection === "approval"));

  const showApprovalColumn =
    (isReviewView && hasWorkflowStages) || showApprovalColumnFull;

  const showLeftSidebar = isResearchView || isFullWorkspace;

  const chatColumnWidthClass = isResearchView
    ? "w-full min-w-0 flex-shrink-0"
    : !isNarrowMobile && layoutMode === "both" && hasRightPanel
      ? "w-1/2 border-r border-border min-w-0 flex-shrink-0"
      : "w-full min-w-0";

  const approvalColumnWidthClass = isReviewView
    ? "flex-1 min-w-0 flex-shrink-0"
    : !isNarrowMobile && layoutMode === "both"
      ? "w-1/2 min-w-0 flex-shrink-0"
      : "w-full min-w-0";

  const workspaceTabClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${active
      ? "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-sm"
      : "text-muted-foreground hover:text-foreground hover:bg-secondary/70"
    }`;

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader
        label="Protocol Workspace"
        title={section ? section.section_name : "..."}
        meta={
          trialDetails?.conditions && Array.isArray(trialDetails.conditions) && trialDetails.conditions.length > 0 ? (
            <>
              <span className="font-medium text-foreground">Conditions:</span>
              {trialDetails.conditions.slice(0, 5).map((condition: string, index: number) => (
                <Chip key={index} label={condition} status="tag" className="text-xs" color="primary" />
              ))}
              {trialDetails.conditions.length > 5 && (
                <span className="text-muted-foreground">+{trialDetails.conditions.length - 5} more</span>
              )}
            </>
          ) : null
        }
        actions={
          <div
            className="inline-flex items-center gap-1 rounded-full border border-border bg-background p-1 shadow-sm"
            role="tablist"
            aria-label="Workspace mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={workspaceView === "research"}
              className={workspaceTabClass(workspaceView === "research")}
              onClick={() => handleWorkspaceViewChange("research")}
            >
              <MessageOutlined className="text-sm" aria-hidden />
              Research
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={workspaceView === "review"}
              className={workspaceTabClass(workspaceView === "review")}
              onClick={() => handleWorkspaceViewChange("review")}
            >
              <CheckCircleOutlined className="text-sm" aria-hidden />
              Review
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={workspaceView === "full"}
              className={workspaceTabClass(workspaceView === "full")}
              onClick={() => handleWorkspaceViewChange("full")}
            >
              <LayoutOutlined className="text-sm" aria-hidden />
              Full Workspace
            </button>
          </div>
        }
      />
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >

        {/* Always render the full layout; show skeletons while loading */}
        <MainCard className="flex relative p-0 border border-border rounded-lg h-[calc(120vh-213px)] min-h-[400px] overflow-hidden">
          {/* Mobile Overlay */}
          {mobileMenuOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
              onClick={handleCloseMobileMenu}
            />
          )}

          {/* Left Sidebar - Resources & conversations */}
          {showLeftSidebar && (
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
              disableNewChat={newChatCreating}
              trialId={trialId}
              deliverableId={deliverableId}
              datahubItems={datahubResources}
              kbItems={kbResources}
              resourcesLoading={resourcesLoading}
              hasMoreDatahub={hasMoreDatahub}
              hasMoreKb={hasMoreKb}
              onLoadMoreDatahub={handleLoadMoreDatahub}
              onLoadMoreKb={handleLoadMoreKb}
              onOpenDatahubItem={handleOpenDatahubItem}
              onApplyDatahubFilters={handleApplyDatahubFilters}
              onApplyKbFilters={handleApplyKbFilters}
            />
          )}

          {/* Main Content Area */}
          <div className="flex-1 flex min-w-0">
            {showReviewEmpty && (
              <div className="flex-1 flex flex-col items-center justify-center bg-background text-center text-muted-foreground text-sm p-8 min-h-[200px] min-w-0">
                <p>No approval workflow is available for this section.</p>
              </div>
            )}

            {/* Chat — keep mounted across view switches to preserve in-progress stream UI */}
            <div
              className={`${chatColumnWidthClass} ${showChatColumn ? "flex" : "hidden"
                } flex-col overflow-hidden`}
            >
              {hasCoreDataForChat ? (
                <StreamChatPanel
                  key={currentConversation?.conversation_id ?? "no-conv"}
                  conversationId={currentConversation?.conversation_id}
                  deliverableId={deliverableId}
                  sectionId={sectionId}
                  initialIsProcessing={currentConversation?.chat_status === "in_progress"}
                  initialHasMore={Boolean(currentConversation?.has_more)}
                  initialOldestTimestamp={currentConversation?.oldest_timestamp ?? null}
                  initialMessages={(messages as any[]).map(
                    (m): InitialMessage => ({
                      id: m.id,
                      role: m.role,
                      content: m.content,
                      created_at: m.created_at,
                      metadata: m.metadata,
                      message_type: m.message_type,
                      turn_group_id: m.turn_group_id,
                      tool_name: m.tool_name,
                      sequence_order: m.sequence_order,
                    })
                  )}
                  user={user}
                  title={currentConversation?.title || "Chat"}
                  className="h-full"
                  attachedResources={attachedResources}
                  datahubItemsForLookup={datahubResources}
                  kbItemsForLookup={kbResources}
                  onDropResource={handleDropResource}
                  onRemoveResource={handleRemoveResource}
                  onClearAttachments={() => setAttachedResources([])}
                  mobileMenuButton={
                    <button
                      type="button"
                      onClick={handleOpenMobileMenuFromChat}
                      className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg"
                      aria-label="Open menu"
                    >
                      <MenuOutlined className="text-xl" />
                    </button>
                  }
                  mobileRightButton={
                    isNarrowMobile && hasWorkflowStages ? (
                      workspaceView === "research" ? (
                        <button
                          type="button"
                          onClick={() => {
                            handleWorkspaceViewChange("review");
                            setMobileActiveSection("approval");
                          }}
                          className="min-w-0 py-2 px-3 text-sm font-medium text-foreground hover:text-foreground hover:bg-muted rounded-lg border border-border"
                        >
                          Review
                        </button>
                      ) : workspaceView === "full" && mobileActiveSection === "chat" ? (
                        <button
                          type="button"
                          onClick={() => setMobileActiveSection("approval")}
                          className="min-w-0 py-2 px-3 text-sm font-medium text-foreground hover:text-foreground hover:bg-muted rounded-lg border border-border"
                        >
                          Approval Workflow
                        </button>
                      ) : (
                        <div className="w-10 flex-shrink-0" />
                      )
                    ) : (
                      <div className="w-10 flex-shrink-0" />
                    )
                  }
                  headerExtra={
                    workspaceView === "full" ? (
                      <>
                        {!isNarrowMobile && layoutMode !== "chatOnly" && (
                          <button
                            type="button"
                            onClick={handleExpandChat}
                            title="Expand chat"
                            className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg"
                          >
                            <ExpandOutlined className="text-sm" />
                          </button>
                        )}
                        {!isNarrowMobile && layoutMode === "chatOnly" && hasRightPanel && (
                          <button
                            type="button"
                            onClick={handleShowBoth}
                            title="Show both panels"
                            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors duration-200"
                          >
                            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5}>
                              <path d="M13 4l-6 6 6 6" />
                            </svg>
                          </button>
                        )}
                      </>
                    ) : null
                  }
                />
              ) : (
                <ChatBoxSkeleton
                  setMobileMenuOpen={handleCloseMobileMenu}
                  onOpenMobileMenu={handleOpenMobileMenuFromChat}
                  layoutMode={layoutMode}
                  onExpand={handleExpandChat}
                  onShowBoth={handleShowBoth}
                  showLayoutControls={workspaceView === "full"}
                />
              )}
            </div>

            {/* Right panel: Approval workflow (ApprovalContent) or Direct workflow (DirectContent) */}
            {showApprovalColumn && hasRightPanel && (
              <div
                className={`${approvalColumnWidthClass} flex flex-col overflow-hidden`}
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
                      onSwitchToChat={handleSwitchFromApprovalMobileToChat}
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
                      onClearSelectedComment={handleClearSelectionAndComment}
                      onExpand={handleExpandApproval}
                      onShowBoth={handleShowBoth}
                      layoutMode={layoutMode}
                      showLayoutToggles={workspaceView === "full"}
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
                      showLayoutControls={workspaceView === "full"}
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
                      onSwitchToChat={handleSwitchFromApprovalMobileToChat}
                      hasWorkflowStages={hasWorkflowStages}
                    />
                  )
                )}
              </div>
            )}
          </div>

          {/* Right Sidebar - Comments (only if workflow stages exist) */}
          {hasWorkflowStages && (isFullWorkspace || isReviewView) && (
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
              onClearSelection={handleClearSelectionAndComment}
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

      {/* Document Viewer modal (Data Hub items) */}
      <Modal
        isOpen={showDocViewerModal}
        onClose={() => { setShowDocViewerModal(false); setSelectedDocForViewer(null); }}
        title="Document Viewer"
        size="xl"
        footer={
          <div className="flex justify-end">
            <Button
              variant="primary"
              title="Close"
              onClick={() => { setShowDocViewerModal(false); setSelectedDocForViewer(null); }}
              className="px-6 py-2"
            />
          </div>
        }
      >
        <div className="px-6 py-6">
          {selectedDocForViewer && (
            <DocumentViewer
              src={selectedDocForViewer.src}
              fileName={selectedDocForViewer.file_name}
              className="w-full"
              showPreview={true}
              compact={true}
            />
          )}
        </div>
      </Modal>

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-foreground">
                  Add Feedback
                </h3>
                <button
                  onClick={() => setShowFeedbackModal(false)}
                  className="text-muted-foreground hover:text-muted-foreground"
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
              <p className="text-muted-foreground text-sm mb-4">
                Provide your insights and suggestions for improvement here.
              </p>
              <textarea
                value={newFeedback}
                onChange={(e) => setNewFeedback(e.target.value)}
                placeholder="Add feedback here..."
                className="w-full h-32 p-3 border border-border rounded-lg resize-none focus:ring-2 focus:ring-ring focus:border-transparent"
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
