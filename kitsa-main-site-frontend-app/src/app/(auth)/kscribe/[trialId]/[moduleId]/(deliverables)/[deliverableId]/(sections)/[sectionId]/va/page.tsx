"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import DocumentViewer from "@/components/ui/DocumentViewer";
import NewChatModal from "@/components/ui/protocols/chat/NewChatModal";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ChatLeftSideBar from "@/components/ui/protocols/chat/ChatLeftSidebar";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageHeader from "@/components/ui/PageHeader";
import Chip from "@/components/ui/Chip";
import StreamChatPanel from "@/components/ui/protocols/chat/StreamChatPanel";
import { useAuth } from "@/components/contexts/AuthContext";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { MenuOutlined } from "@ant-design/icons";

import {
  enterProtocolSectionChat,
  filterProtocolSectionChatHistory,
  getProtocolConversation,
  myTrialsDetail,
  startNewChat,
  deleteConversation,
} from "@/app/api/my-protocols";
import { listDataHubItems, getKnowledgeBaseList } from "@/app/api/my-trials/apb";
import { getKScribeDeliverables } from "@/app/api/kscribe";
import { websocketService } from "@/services/websocket";

import type { ResourceItem } from "@/types/chat-resources";
import type { MyTrial } from "@/types/my-trials";
import type { Conversation, ConversationHistoryItem } from "@/types/protocol-agent";
import {
  CHAT_ACTION,
  VALIDATE_DOC_ACTION,
  type InitialMessage,
} from "@/components/ui/protocols/chat/StreamTypes";

const KB_SOURCE_TYPE_LABELS: Record<string, string> = {
  research_agent: "Research",
  ctgov: "Clinical Trial",
  data_hub: "Data Hub",
};

const LEFT_SIDEBAR_COLLAPSED_KEY = "va-left-sidebar-collapsed";

/** Shown only when `GET /my-trials/chat/enter/...` returns an empty `messages` array. */
const VALIDATOR_WELCOME_FALLBACK: InitialMessage[] = [
  {
    id: "va-welcome-agent-final",
    role: "assistant",
    message_type: "agent_final",
    created_at: new Date().toISOString(),
    content: [
      "## Welcome to Protocol Validation",
      "",
      "I can help you validate your protocol documents against regulatory standards, check consistency across documents, and generate detailed compliance reports.",
      "",
      "What would you like to do?",
    ].join("\n"),
    metadata: {
      follow_up_questions: [
        "Validate Protocol",
        "Check Protocol vs SAP Consistency",
        "Regulatory Compliance Check",
        "Endpoint Validation",
      ],
    },
  },
];

export default function KScribeValidatePage() {
  const { user } = useAuth();

  const routeParams = useParams();
  const trialId = parseInt(routeParams.trialId as string, 10);
  const moduleId = parseInt(routeParams.moduleId as string, 10);
  const deliverableId = parseInt(routeParams.deliverableId as string, 10);
  const sectionId = parseInt(routeParams.sectionId as string, 10);

  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(LEFT_SIDEBAR_COLLAPSED_KEY);
      return stored === "true";
    }
    return false;
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSidebarTarget, setMobileSidebarTarget] = useState<"left" | "right" | null>(null);

  // Modal states
  const [showDocViewerModal, setShowDocViewerModal] = useState(false);
  const [selectedDocForViewer, setSelectedDocForViewer] = useState<{ src: string; file_name?: string } | null>(null);
  const [showStartModal, setShowStartModal] = useState(false);
  const [showDeleteConversationModal, setShowDeleteConversationModal] = useState(false);
  const [conversationToDelete, setConversationToDelete] =
    useState<ConversationHistoryItem | null>(null);

  // Data states
  const [trialDetails, setTrialDetails] = useState<MyTrial | null>(null);
  const [currentDeliverable, setCurrentDeliverable] = useState<any>(null);

  // Validator orchestrator chat — same entry + history as rw/page.tsx
  const [conversationsLoading, setConversationsLoading] = useState(true);
  const [newChatCreating, setNewChatCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [chatEnterError, setChatEnterError] = useState<string | null>(null);
  const [history, setHistory] = useState<ConversationHistoryItem[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<any[]>([]);

  const manuallySelectedConversationIdRef = useRef<number | null>(null);
  const currentConversationIdRef = useRef<number | null>(null);

  const normalizeConversationResponse = useCallback((response: unknown) => {
    if (!response || typeof response !== "object") return null;
    const r = response as { conversation?: Conversation };
    return r.conversation ?? (response as Conversation);
  }, []);

  // Resources
  const [datahubResources, setDatahubResources] = useState<ResourceItem[]>([]);
  const [kbResources, setKbResources] = useState<ResourceItem[]>([]);
  const [datahubPage, setDatahubPage] = useState(0);
  const [kbPage, setKbPage] = useState(0);
  const [hasMoreDatahub, setHasMoreDatahub] = useState(false);
  const [hasMoreKb, setHasMoreKb] = useState(false);
  const [resourcesLoading, setResourcesLoading] = useState(false);
  const datahubLoadingMoreRef = useRef(false);
  const kbLoadingMoreRef = useRef(false);

  const [attachedResources, setAttachedResources] = useState<ResourceItem[]>([]);

  // Persist sidebar collapsed state
  useEffect(() => {
    localStorage.setItem(LEFT_SIDEBAR_COLLAPSED_KEY, String(leftSidebarCollapsed));
  }, [leftSidebarCollapsed]);

  // ---------------------------------------------------------------------------
  // Resource fetching (identical to rw/page)
  // ---------------------------------------------------------------------------

  const datahubFilterRef = useRef<{ search?: string; category?: string; source?: string; file_type?: string }>({});
  const kbFilterRef = useRef<{ document_name?: string; source_type?: string }>({});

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

  const handleOpenDatahubItem = useCallback((item: ResourceItem) => {
    if (!item.s3_url) return;
    setSelectedDocForViewer({ src: item.s3_url, file_name: item.title });
    setShowDocViewerModal(true);
  }, []);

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

  useEffect(() => {
    setResourcesLoading(true);
    Promise.all([
      fetchDatahubResources(1, false),
      fetchKbResources(0, false),
    ]).finally(() => setResourcesLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [data, deliverablesResp] = await Promise.all([
          myTrialsDetail({ trial_id: String(trialId) }) as Promise<MyTrial>,
          getKScribeDeliverables({
            trial_id: trialId,
            module_id: moduleId,
          }),
        ]);
        if (cancelled) return;
        setTrialDetails(data);
        const deliverable =
          deliverablesResp?.deliverables.find(
            (d: any) => d.id === deliverableId
          ) || null;
        setCurrentDeliverable(deliverable);
      } catch (err: any) {
        if (!cancelled) console.error(err?.message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [trialId, moduleId, deliverableId]);

  const fetchConversation = useCallback(async (conversationId: number) => {
    try {
      const conversation = await getProtocolConversation(deliverableId, conversationId);
      setCurrentConversation(conversation);
      currentConversationIdRef.current = conversation?.conversation_id ?? null;
      setMessages(conversation?.messages ?? []);
    } catch (err: any) {
      console.error(err?.message || "Failed to load conversation.");
      showErrorToast(err?.message || "Failed to load conversation.");
    }
  }, [deliverableId]);

  const fetchAllConversations = useCallback(async () => {
    setConversationsLoading(true);
    setChatEnterError(null);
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
        manuallySelectedConversationIdRef.current =
          normalizedConversation.conversation_id;
      }
      setMessages(normalizedConversation?.messages ?? []);
      if (!normalizedConversation?.conversation_id) {
        setChatEnterError("Invalid conversation response from server.");
        setCurrentConversation(null);
        setMessages([]);
      }
    } catch (error: any) {
      setChatEnterError(error?.message || "Failed to load conversations.");
      console.error(error?.message || "Failed to load conversations.");
    } finally {
      setConversationsLoading(false);
    }
  }, [deliverableId, sectionId, normalizeConversationResponse]);

  useEffect(() => {
    void fetchAllConversations();
  }, [fetchAllConversations]);

  const handleHistoryClick = useCallback(
    (conversation: ConversationHistoryItem) => {
      if (
        !currentConversation ||
        currentConversation.conversation_id !== conversation.conversation_id
      ) {
        manuallySelectedConversationIdRef.current = conversation.conversation_id;
        void fetchConversation(conversation.conversation_id);
      }
    },
    [currentConversation, fetchConversation],
  );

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
      setHistory((prev) => [
        {
          conversation_id: conversation.conversation_id,
          title: conversation.title,
          message_count: conversation.message_count,
          last_updated: new Date().toISOString(),
        },
        ...prev,
      ]);
      setCurrentConversation(conversation);
      currentConversationIdRef.current = conversation?.conversation_id ?? null;
      setMessages(conversation.messages || []);
      manuallySelectedConversationIdRef.current = conversation.conversation_id;
      setShowStartModal(false);
    } catch (err: any) {
      console.error(err?.message || "Failed to start new chat.");
      showErrorToast(err?.message || "Failed to start new chat.");
    } finally {
      setNewChatCreating(false);
    }
  };

  const handleDeleteConversation = async () => {
    if (!conversationToDelete) return;

    setSaving(true);
    try {
      await deleteConversation(
        deliverableId,
        conversationToDelete.conversation_id,
      );

      setHistory((prev) =>
        prev.filter(
          (conv) =>
            conv.conversation_id !== conversationToDelete.conversation_id,
        ),
      );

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
      console.error(err?.message || "Failed to delete conversation.");
      showErrorToast(err?.message || "Failed to delete conversation.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConversationClick = (
    conversation: ConversationHistoryItem,
  ) => {
    setConversationToDelete(conversation);
    setShowDeleteConversationModal(true);
  };

  const onGenerationAnswerSubmit = useCallback(
    async (
      answers: Record<string, string>,
      mode: "free_text" | "confirm_reject",
      jobId?: number | null,
    ) => {
      if (!currentConversation?.conversation_id) {
        console.error("Missing conversation ID for answer submission.");
        return;
      }

      const lines = Object.entries(answers).map(([question, answer], idx) => {
        const normalized =
          mode === "confirm_reject"
            ? answer === "reject"
              ? "reject"
              : "confirm"
            : answer;
        return `${idx + 1}. ${question}\nAnswer: ${normalized}`;
      });

      const jobTag = jobId ? `\nJob ID: ${jobId}` : "";
      const answerMessage = [
        mode === "confirm_reject"
          ? "Submitting replacement decisions:"
          : "Submitting answers to continue validation:",
        ...lines,
        jobTag,
      ]
        .filter(Boolean)
        .join("\n\n");

      websocketService.send({
        action: CHAT_ACTION,
        conversation_id: currentConversation.conversation_id,
        message: answerMessage,
        deliverable_id: deliverableId,
        section_id: sectionId,
        metadata: {
          validation_answers: answers,
          validation_mode: mode,
          validation_job_id: jobId ?? undefined,
        },
      });
    },
    [currentConversation?.conversation_id, deliverableId, sectionId],
  );

  const initialMessagesForPanel = useMemo((): InitialMessage[] => {
    const mapped = (messages as any[]).map(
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
      }),
    );
    return mapped.length > 0 ? mapped : VALIDATOR_WELCOME_FALLBACK;
  }, [messages]);

  // ---------------------------------------------------------------------------
  // Mobile menu handlers
  // ---------------------------------------------------------------------------

  const handleOpenMobileMenu = () => {
    setLeftSidebarCollapsed(false);
    setMobileSidebarTarget("left");
    setMobileMenuOpen(true);
  };

  const handleCloseMobileMenu = () => {
    setMobileMenuOpen(false);
    setMobileSidebarTarget(null);
    setLeftSidebarCollapsed(true);
  };

  // ---------------------------------------------------------------------------
  // Breadcrumbs
  // ---------------------------------------------------------------------------

  const trialLabel =
    trialDetails?.trial_display_id || trialDetails?.trial_id || String(trialId);

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    { title: `${trialLabel}`, to: `/kscribe/${trialId}/${moduleId}` },
    { title: currentDeliverable?.deliverable_name || currentDeliverable?.name || "", to: `/kscribe/${trialId}/${moduleId}/${deliverableId}` },
    { title: "Validate" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader
        label="Protocol Workspace"
        title="Protocol Validation"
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
      />
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >

        <MainCard className="flex relative p-0 border border-border rounded-lg h-[calc(100vh-213px)] min-h-[400px] overflow-hidden">
          {/* Mobile Overlay */}
          {mobileMenuOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
              onClick={handleCloseMobileMenu}
            />
          )}

          {/* Left Sidebar — resources & conversations (same as rw/page.tsx) */}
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
            showApprovalContent={() => { }}
            layoutMode="chatOnly"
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

          {/* Main Content */}
          <div className="flex-1 flex flex-col min-w-0">
            {conversationsLoading && (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground text-sm">
                <span className="inline-block h-8 w-8 border-2 border-border border-t-blue-500 rounded-full animate-spin" aria-hidden />
                <p>Connecting to validator…</p>
              </div>
            )}
            {!conversationsLoading && chatEnterError && (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center">
                <p className="text-sm text-red-600">{chatEnterError}</p>
                <Button
                  variant="primary"
                  title="Retry"
                  onClick={() => {
                    void fetchAllConversations();
                  }}
                  className="px-6 py-2"
                />
              </div>
            )}
            {!conversationsLoading && !chatEnterError && (
              <StreamChatPanel
                key={currentConversation?.conversation_id ?? "no-conv"}
                generateAction={VALIDATE_DOC_ACTION}
                pipelineEventPrefix="validation"
                conversationId={currentConversation?.conversation_id}
                sectionId={sectionId}
                deliverableId={deliverableId}
                initialIsProcessing={currentConversation?.chat_status === "in_progress"}
                initialHasMore={Boolean(currentConversation?.has_more)}
                initialOldestTimestamp={currentConversation?.oldest_timestamp ?? null}
                initialMessages={initialMessagesForPanel}
                user={user}
                title={currentConversation?.title || "KScribe Validator"}
                inputPlaceholder="Ask the validator anything..."
                className="h-full"
                attachedResources={attachedResources}
                datahubItemsForLookup={datahubResources}
                kbItemsForLookup={kbResources}
                onDropResource={handleDropResource}
                onRemoveResource={handleRemoveResource}
                onClearAttachments={() => setAttachedResources([])}
                onGenerationAnswerSubmit={onGenerationAnswerSubmit}
                mobileMenuButton={
                  <button
                    type="button"
                    onClick={handleOpenMobileMenu}
                    className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg"
                    aria-label="Open menu"
                  >
                    <MenuOutlined className="text-xl" />
                  </button>
                }
              />
            )}
          </div>
        </MainCard>
      </MainCard>

      <NewChatModal
        isOpen={showStartModal}
        loading={newChatCreating}
        onClose={() => setShowStartModal(false)}
        onCreate={handleNewChat}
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
    </div>
  );
}
