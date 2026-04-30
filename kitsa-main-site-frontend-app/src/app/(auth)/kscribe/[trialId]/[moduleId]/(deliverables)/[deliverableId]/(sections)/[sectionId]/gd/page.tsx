"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { MenuOutlined } from "@ant-design/icons";

import {
  enterProtocolSectionChat,
  filterProtocolSectionChatHistory,
  getProtocolConversation,
  myTrialsDetail,
  startNewChat,
  deleteConversation,
} from "@/app/api/my-protocols";
import {
  listDataHubItems,
  getKnowledgeBaseList,
} from "@/app/api/my-trials/apb";
import { getKScribeDeliverables } from "@/app/api/kscribe";
import { websocketService } from "@/services/websocket";

import type { ResourceItem } from "@/types/chat-resources";
import type { MyTrial } from "@/types/my-trials";
import type { Conversation, ConversationHistoryItem } from "@/types/protocol-agent";
import {
  CHAT_ACTION,
  GENERATE_DOC_ACTION,
  type InitialMessage,
} from "@/components/ui/protocols/chat/StreamTypes";

const KB_SOURCE_TYPE_LABELS: Record<string, string> = {
  research_agent: "Research",
  ctgov: "Clinical Trial",
  data_hub: "Data Hub",
};

const LEFT_SIDEBAR_COLLAPSED_KEY = "gd-left-sidebar-collapsed";

/** Shown only when `GET /my-trials/chat/enter/...` returns an empty `messages` array. */
const GENERATION_WELCOME_FALLBACK: InitialMessage[] = [
  {
    id: "gd-welcome-agent-final",
    role: "assistant",
    message_type: "agent_final",
    created_at: new Date().toISOString(),
    content: [
      "## Welcome to Document Generation",
      "",
      "I can help you generate new protocol documents or update existing ones.",
      "",
      "What would you like to do?",
    ].join("\n"),
    metadata: {
      follow_up_questions: [
        "Generate New Document",
        "Update Existing Document",
      ],
    },
  },
];

export default function KScribeGenerateDocumentPage({
  params,
}: {
  params: {
    trialId: string;
    moduleId: string;
    deliverableId: string;
    sectionId: string;
  };
}) {
  const { user } = useAuth();

  const trialId = parseInt(params.trialId);
  const moduleId = parseInt(params.moduleId);
  const deliverableId = parseInt(params.deliverableId);
  const sectionId = parseInt(params.sectionId);

  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(LEFT_SIDEBAR_COLLAPSED_KEY);
      return stored === "true";
    }
    return false;
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSidebarTarget, setMobileSidebarTarget] = useState<"left" | "right" | null>(null);
  const [showStartModal, setShowStartModal] = useState(false);
  const [newChatCreating, setNewChatCreating] = useState(false);
  const [showDeleteConversationModal, setShowDeleteConversationModal] = useState(false);
  const [conversationToDelete, setConversationToDelete] = useState<ConversationHistoryItem | null>(null);
  const [deleteConversationLoading, setDeleteConversationLoading] = useState(false);

  // Modal states
  const [showDocViewerModal, setShowDocViewerModal] = useState(false);
  const [selectedDocForViewer, setSelectedDocForViewer] = useState<{ src: string; file_name?: string } | null>(null);

  // Data states
  const [trialDetails, setTrialDetails] = useState<MyTrial | null>(null);
  const [currentDeliverable, setCurrentDeliverable] = useState<any>(null);

  // Generation orchestrator chat
  const [chatEnterLoading, setChatEnterLoading] = useState(true);
  const [chatEnterError, setChatEnterError] = useState<string | null>(null);
  const [conversationsLoading, setConversationsLoading] = useState(true);
  const [history, setHistory] = useState<ConversationHistoryItem[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<any[]>([]);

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

  const normalizeConversationResponse = useCallback((response: unknown) => {
    if (!response || typeof response !== "object") return null;
    const r = response as { conversation?: Conversation };
    return r.conversation ?? (response as Conversation);
  }, []);

  // ---------------------------------------------------------------------------
  // Resource fetching (same chat sidebar behavior as rw/va pages)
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

  const handleGenerationDownload = useCallback(
    async (s3Key: string, url: string) => {
      try {
        const fetchUrl = `/api/proxy/document-proxy?url=${encodeURIComponent(url)}`;
        const response = await fetch(fetchUrl, { credentials: "include" });
        if (!response.ok) {
          throw new Error(
            `Failed to fetch document: ${response.status} ${response.statusText}`,
          );
        }

        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const fileName =
          (s3Key || url || "document.docx").split("/").pop() || "document.docx";

        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
      } catch (err: any) {
        console.error("[GD] Download failed:", err);
      }
    },
    [],
  );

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
    setChatEnterLoading(true);
    setChatEnterError(null);
    try {
      const conversation = await getProtocolConversation(deliverableId, conversationId);
      setCurrentConversation(conversation ?? null);
      setMessages(Array.isArray(conversation?.messages) ? conversation.messages : []);
    } catch (err: any) {
      setChatEnterError(err?.message || "Failed to load conversation.");
    } finally {
      setChatEnterLoading(false);
    }
  }, [deliverableId]);

  const fetchGenerationConversation = useCallback(async () => {
    setChatEnterLoading(true);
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
      const normalized = normalizeConversationResponse(conversationResponse);
      if (!normalized?.conversation_id) {
        setChatEnterError("Invalid conversation response from server.");
        setCurrentConversation(null);
        setMessages([]);
        return;
      }
      if (Array.isArray(historyData) && historyData.length > 0) {
        setHistory(historyData);
      } else {
        setHistory([
          {
            conversation_id: normalized.conversation_id,
            title: normalized.title || "New Chat",
            last_updated: new Date().toISOString(),
            message_count: normalized.message_count ?? 0,
          },
        ]);
      }
      setCurrentConversation(normalized);
      setMessages(Array.isArray(normalized.messages) ? normalized.messages : []);
    } catch (err: any) {
      setChatEnterError(err?.message || "Failed to open generation chat.");
      setCurrentConversation(null);
      setMessages([]);
    } finally {
      setConversationsLoading(false);
      setChatEnterLoading(false);
    }
  }, [deliverableId, sectionId, normalizeConversationResponse]);

  useEffect(() => {
    void fetchGenerationConversation();
  }, [fetchGenerationConversation]);

  const handleHistoryClick = useCallback((conversation: ConversationHistoryItem) => {
    if (!currentConversation || currentConversation.conversation_id !== conversation.conversation_id) {
      void fetchConversation(conversation.conversation_id);
    }
  }, [currentConversation, fetchConversation]);

  const handleNewChat = useCallback(async () => {
    setNewChatCreating(true);
    try {
      const conversation = await startNewChat({
        deliverable_id: deliverableId,
        section_id: sectionId,
        force_new: true,
        message_limit: 50,
      });
      if (!conversation?.conversation_id) return;

      const newHistoryItem: ConversationHistoryItem = {
        conversation_id: conversation.conversation_id,
        title: conversation.title || "New Chat",
        message_count: conversation.message_count ?? 0,
        last_updated: new Date().toISOString(),
      };
      setHistory((prev) => [newHistoryItem, ...prev.filter((h) => h.conversation_id !== newHistoryItem.conversation_id)]);
      setCurrentConversation(conversation);
      setMessages(Array.isArray(conversation.messages) ? conversation.messages : []);
      setShowStartModal(false);
      setChatEnterError(null);
    } catch (err: any) {
      console.error(err?.message || "Failed to start new conversation.");
    } finally {
      setNewChatCreating(false);
    }
  }, [deliverableId, sectionId]);

  const handleDeleteConversationClick = useCallback((conversation: ConversationHistoryItem) => {
    setConversationToDelete(conversation);
    setShowDeleteConversationModal(true);
  }, []);

  const handleDeleteConversation = useCallback(async () => {
    if (!conversationToDelete) return;
    setDeleteConversationLoading(true);
    try {
      await deleteConversation(deliverableId, conversationToDelete.conversation_id);
      setHistory((prev) =>
        prev.filter((conv) => conv.conversation_id !== conversationToDelete.conversation_id),
      );
      if (currentConversation?.conversation_id === conversationToDelete.conversation_id) {
        setCurrentConversation(null);
        setMessages([]);
      }
      setShowDeleteConversationModal(false);
      setConversationToDelete(null);
    } catch (err: any) {
      console.error(err?.message || "Failed to delete conversation.");
    } finally {
      setDeleteConversationLoading(false);
    }
  }, [conversationToDelete, currentConversation?.conversation_id, deliverableId]);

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
          : "Submitting answers to continue generation:",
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
          generation_answers: answers,
          generation_mode: mode,
          generation_job_id: jobId ?? undefined,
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
    return mapped.length > 0 ? mapped : GENERATION_WELCOME_FALLBACK;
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
    { title: "Generate Document" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader
        label="Protocol Workspace"
        title="Document Generation"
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

          {/* Left Sidebar — resources + conversations */}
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
            {chatEnterLoading && (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground text-sm">
                <span className="inline-block h-8 w-8 border-2 border-border border-t-blue-500 rounded-full animate-spin" aria-hidden />
                <p>Connecting to generation agent...</p>
              </div>
            )}
            {!chatEnterLoading && chatEnterError && (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center">
                <p className="text-sm text-red-600">{chatEnterError}</p>
                <Button
                  variant="primary"
                  title="Retry"
                  onClick={() => {
                    void fetchGenerationConversation();
                  }}
                  className="px-6 py-2"
                />
              </div>
            )}
            {!chatEnterLoading && !chatEnterError && currentConversation && (
              <StreamChatPanel
                key={currentConversation.conversation_id}
                generateAction={GENERATE_DOC_ACTION}
                conversationId={currentConversation.conversation_id}
                sectionId={sectionId}
                deliverableId={deliverableId}
                initialIsProcessing={currentConversation.chat_status === "in_progress"}
                initialHasMore={Boolean(currentConversation.has_more)}
                initialOldestTimestamp={currentConversation.oldest_timestamp ?? null}
                initialMessages={initialMessagesForPanel}
                user={user}
                title={currentConversation.title || "Document Generation"}
                inputPlaceholder="Ask the generation agent anything..."
                className="h-full"
                attachedResources={attachedResources}
                datahubItemsForLookup={datahubResources}
                kbItemsForLookup={kbResources}
                onDropResource={handleDropResource}
                onRemoveResource={handleRemoveResource}
                onClearAttachments={() => setAttachedResources([])}
                onGenerationDownload={handleGenerationDownload}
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
        loading={deleteConversationLoading}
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
    </div>
  );
}
