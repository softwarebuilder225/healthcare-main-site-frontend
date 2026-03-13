"use client";

import React, { useState, useEffect, useCallback } from "react";

// project imports
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MainCard from "@/components/ui/MainCard";

import {
  filterResearchAgentChatHistory,
  enterResearchAgentChat,
  getResearchAgentResults,
  filterKnowledgeBase,
  deleteKnowledgeBase,
  addResearchAgentoToKB,
} from "@/app/api/my-protocols/kb";
import {
  startNewChat,
  getProtocolConverstion,
  myTrialsDetail,
} from "@/app/api/my-protocols";
import { FilterField } from "@/types";
import ResearchAgent from "@/components/ui/protocols/knowledge-base/ResearchAgent";
import { AutocompleteOption } from "@/types/pipelines";
import { showSuccessToast } from "@/components/ui/Toast";
import {
  Conversation,
  ConversationHistoryItem,
  KnowledgeBase,
} from "@/types/protocol-agent";
import { useAuth } from "@/components/contexts/AuthContext";
import { OAuthUser } from "@/types/auth";
import NewChatModal from "@/components/ui/protocols/chat/NewChatModal";

// ===========================|| MY TRIAL - DELIVERABLE - SECTION - KNOWLEDGE BASE - ADD (RESEARCH AGENT ONLY) ||=========================== //

const MyTrialDeliverableSectionKnowledgeBaseAddResearchAgent = ({
  params,
}: {
  params: {
    trialId: number;
    moduleId: number;
    deliverableId: number;
    sectionId: number;
  };
}) => {
  const { trialId, moduleId, deliverableId, sectionId } = params;
  const FILTERS_STORAGE_KEY = "knowledge-base-table-filters";
  const defaultKBFilters: FilterField[] = [
    {
      key: "document_name",
      label: "Title",
      chipLabel: "doc",
      type: "text" as const,
      value: "",
    },
    {
      key: "source_type",
      label: "Source Type",
      chipLabel: "source",
      type: "autocomplete" as const,
      value: ["research_agent"],
      options: [
        { label: "Research Agent", value: "research_agent" },
        { label: "Clinicaltrials.gov", value: "clinicaltrials.gov" },
      ],
    },
    {
      key: "tags",
      label: "Tags",
      chipLabel: "Tags",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "notes",
      label: "Search Notes",
      chipLabel: "Notes",
      type: "text" as const,
      value: "",
    },
  ];

  const [loadingAgent, setLoadingAgent] = useState(false); // full view loading
  const [kbTableLoading, setKBTableLoading] = useState(false); // table-only loading
  const [saving, setSaving] = useState(false);
  const [showStartModal, setShowStartModal] = useState(false);

  const [kbFilterTags, setKBFilterTags] = useState<AutocompleteOption[]>([]);
  const [kbItemsPagination, setKBItemPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) =>
      setKBItemPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setKBItemPagination((p) => ({ ...p, pageSize })),
  });
  const [kbFilters, setKBFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          // ignore parse errors and fall back to defaults
        }
      }
    }
    return defaultKBFilters;
  });

  const [trialDetails, setTrialDetails] = useState<any>(null);

  const [knowledgeBaseItems, setKnowledgeBaseItems] = useState<KnowledgeBase[]>(
    [],
  );
  const [history, setHistory] = useState<ConversationHistoryItem[]>([]);
  const [currentConversation, setCurrentConversation] =
    useState<Conversation | null>(null);

  const { user, isAuthenticated, logout } = useAuth();

  const refreshConversationData = useCallback(async () => {
    try {
      const [conversation, historyData] = await Promise.all([
        enterResearchAgentChat(deliverableId, sectionId),
        filterResearchAgentChatHistory(deliverableId, sectionId),
      ]);
      setCurrentConversation(conversation);
      setHistory(historyData ?? []);
    } catch (error: any) {
      console.error("Failed to refresh conversation", error);
    }
  }, [deliverableId, sectionId]);

  useEffect(() => {
    (async () => {
      setLoadingAgent(true);

      try {
        const [conversation, historyData] = await Promise.all([
          enterResearchAgentChat(deliverableId, sectionId),
          filterResearchAgentChatHistory(deliverableId, sectionId),
          fetchKnowledgeBaseDashboard(false),
          fetchMyTrialsDetail(),
        ]);

        setCurrentConversation(conversation);
        setHistory(historyData);
      } catch (error: any) {
        console.error("Initialization error:", error);
        console.error(error?.message || "Failed to load protocol data.");
      } finally {
        setLoadingAgent(false);
      }
    })();
  }, [deliverableId]);

  const fetchAgentResearchResult = async (conversationId: number) => {
    try {
      return await getResearchAgentResults({
        section_id: sectionId,
        deliverable_id: deliverableId,
        conversation_id: conversationId,
      });
    } catch (error: any) {
      console.error(error?.message || "Failed to get agent results");
      throw error;
    }
  };

  const fetchKnowledgeBaseDashboard = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
          document_name: "",
          source_type: "",
          tags: [],
          notes: "",
        }
        : {
          document_name:
            kbFilters
              .filter((f) => f.key === "document_name")
              .map((f) => f.value)[0] || "",
          source_type:
            kbFilters
              .filter((f) => f.key === "source_type")
              .map((f) => f.value)[0] || "",
          tags:
            kbFilters
              .filter((f) => f.key === "tags")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || [],
          notes:
            kbFilters
              .filter((f) => f.key === "notes")
              .map((f) => f.value)[0] || "",
        };

      const { knowledge_base_items = [], pagination: paginationResponse = {} } =
        await filterKnowledgeBase({
          page: kbItemsPagination.page - 1,
          limit: kbItemsPagination.pageSize,
          deliverable_id: deliverableId,
          trial_id: trialId,
          ...payload,
        });

      setKnowledgeBaseItems(knowledge_base_items);
      setKBItemPagination((p) => ({
        ...p,
        total: paginationResponse.total_items || 0,
      }));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch knowledge base items");
    }
  };

  const fetchMyTrialsDetail = async () => {
    try {
      const responseData = await myTrialsDetail({
        trial_id: trialId,
      });
      setTrialDetails(responseData);
    } catch (err: any) {
      console.error(
        err?.message || "Failed to fetch protocol sponsor trial detail",
      );
    }
  };

  const handleKBFilterChange = (newFilters: FilterField[]) => {
    setKBFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleKBApplyFilters = async () => {
    setKBTableLoading(true);
    await fetchKnowledgeBaseDashboard(false);
    setKBTableLoading(false);
  };

  const handleKBResetFilters = async () => {
    setKBFilters(
      defaultKBFilters.map((f) => ({
        ...f,
        options: f.key === "tags" ? kbFilterTags : f.options,
      })),
    );
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setKBTableLoading(true);
    await fetchKnowledgeBaseDashboard(true);
    setKBTableLoading(false);
  };

  const handleKBRemoveFilter = (key: string) => {
    setKBFilters((prev) =>
      prev.map((f: any) =>
        f.key === key
          ? {
            ...f,
            value:
              f.type === "checkbox" ||
                f.type === "select" ||
                f.type === "autocomplete"
                ? []
                : "",
          }
          : f,
      ),
    );
  };

  const handleNewChat = async () => {
    setSaving(true);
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
      setShowStartModal(false);
    } catch (err: any) {
      console.error(err);
      console.error(err?.message || "Failed to start new chat.");
    } finally {
      setSaving(false);
    }
  };

  const handleSelectConversation = async (item: ConversationHistoryItem) => {
    if (currentConversation?.conversation_id === item.conversation_id) return;

    setLoadingAgent(true);
    getProtocolConverstion(deliverableId, item.conversation_id)
      .then((conversation) => {
        setCurrentConversation(conversation);
      })
      .catch((error) => {
        console.error(error?.message || "Failed to load conversation");
      })
      .finally(() => {
        setLoadingAgent(false);
      });
  };

  const handleAddResearchAgentoToKB = async (agentResultIds: number[]) => {
    try {
      await addResearchAgentoToKB({
        result_ids: agentResultIds,
        trial_id: Number(trialId),
        module_id: Number(moduleId),
        deliverable_id: deliverableId ? Number(deliverableId) : undefined,
        section_id: sectionId ? Number(sectionId) : undefined,
      });

      fetchKnowledgeBaseDashboard(false);
    } catch (error: any) {
      console.error(error?.message || "Failed to add.");
    }
  };

  const handleDeleteKnowledgBase = async (knowledgeBaseId: number) => {
    try {
      await deleteKnowledgeBase({
        trial_id: Number(trialId),
        kb_id: knowledgeBaseId,
        module_id: moduleId ? Number(moduleId) : undefined,
        deliverable_id: deliverableId ? Number(deliverableId) : undefined,
        section_id: sectionId ? Number(sectionId) : undefined,
      });
      setKnowledgeBaseItems((prev) =>
        prev.filter((item: KnowledgeBase) => item.id !== knowledgeBaseId),
      );
      setKBItemPagination({
        ...kbItemsPagination,
        total: kbItemsPagination.total - 1,
      });
      showSuccessToast("Successfully deleted the Knowledge Base.");
    } catch (error: any) {
      console.error(error?.message || "Failed to delete knowledge base.");
    }
  };

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    {
      title:
        trialDetails?.trial_id ||
        trialDetails?.trial_display_id ||
        trialId + " (Deliverables)",
      to: `/kscribe/${trialId}/${moduleId}`,
    },
    {
      title: "Sections",
      to: `/kscribe/${trialId}/${moduleId}/${deliverableId}`,
    },
    {
      title: "Knowledge Base",
      to: `/kscribe/${trialId}/${moduleId}/${deliverableId}/${sectionId}/kb`,
    },
    {
      title: "Research Agent",
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        <div className="space-y-6 mt-4">
          <ResearchAgent
            deliverableId={deliverableId}
            sectionId={sectionId}
            conversations={history}
            setConversations={setHistory}
            currentConversation={currentConversation as any}
            setCurrentConversation={setCurrentConversation}
            kbItems={knowledgeBaseItems}
            kbFilters={kbFilters}
            kbPagination={kbItemsPagination}
            loading={loadingAgent || !currentConversation || !user}
            kbTableLoading={kbTableLoading}
            user={user as OAuthUser}
            isAuthenticated={isAuthenticated}
            logout={logout}
            setShowStartModal={setShowStartModal}
            onAddToKB={handleAddResearchAgentoToKB}
            onDeleteKB={handleDeleteKnowledgBase}
            onSelectConversation={handleSelectConversation}
            fetchAgentResults={fetchAgentResearchResult}
            handleApplyFilters={handleKBApplyFilters}
            handleFilterChange={handleKBFilterChange}
            handleRemoveFilter={handleKBRemoveFilter}
            handleResetFilters={handleKBResetFilters}
            onRefreshConversation={refreshConversationData}
          />
        </div>
      </MainCard>
      <NewChatModal
        isOpen={showStartModal}
        loading={saving}
        onClose={() => setShowStartModal(false)}
        onCreate={handleNewChat}
      />
    </div>
  );
};

export default MyTrialDeliverableSectionKnowledgeBaseAddResearchAgent;

