"use client";

// This page should go into some place in the site-selection, but temporary putting here
// We will refactor later while integrating the backend apis for this page.

import React, { useState, useEffect } from "react";

// project imports
import MainCard from "@/components/ui/MainCard";
import ChatHeader from "@/components/ui/protocols/chat/ChatHeader";

import {
  filterResearchAgentChatHistory,
  enterResearchAgentChat,
  getKnowledgeBaseAgentResults,
  filterKnowledgeBase,
  deleteKnowledgeBase,
  addAgentResultsToKnowledgeBase,
} from "@/app/api/my-protocols/kb";
import { startNewChat, getProtocolConverstion } from "@/app/api/my-protocols";
import { FilterField } from "@/types";
import SiteAgentContent from "@/components/ui/protocols/site-agent/SiteAgent";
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

// ===========================|| MY PROTOCOL - SECTION DASHBOARD - SITE AGENT ||=========================== //

const KnowledgeBaseAdd = ({
  params,
}: {
  params: { protocolId: number; sectionId: number };
}) => {
  const { protocolId, sectionId } = params;
  const FILTERS_STORAGE_KEY = "knowledge-base-table-filters";
  const defaultKBFilters: FilterField[] = [
    {
      key: "document_name",
      label: "Document Name",
      chipLabel: "doc",
      type: "text" as const,
      value: "",
    },
    {
      key: "source_type",
      label: "Source Type",
      chipLabel: "source",
      type: "text" as const,
      value: "",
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

  const [loadingAgent, setLoadingAgent] = useState(false);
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
        } catch {}
      }
    }
    return defaultKBFilters;
  });
  const [knowledgeBaseItems, setKnowledgeBaseItems] = useState<KnowledgeBase[]>(
    []
  );
  const [history, setHistory] = useState<ConversationHistoryItem[]>([]);
  const [currentConversation, setCurrentConversation] =
    useState<Conversation | null>(null);

  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    (async () => {
      setLoadingAgent(true);

      try {
        const [conversation, historyData, knowledgeBaseItems] =
          await Promise.all([
            enterResearchAgentChat(protocolId, sectionId),
            filterResearchAgentChatHistory(protocolId, sectionId),
            fetchKnowledgeBaseDashboard(false),
          ]);

        console.log("conversation.........", conversation);
        console.log("historyData....", historyData);

        setCurrentConversation(conversation);
        setHistory(historyData);
      } catch (error: any) {
        console.error("Initialization error:", error);
        console.error(error?.message || "Failed to load protocol data.");
      } finally {
        setLoadingAgent(false);
      }
    })();
  }, [protocolId]);

  const fetchAgentResearchResult = async (conversationId: number) => {
    return getKnowledgeBaseAgentResults(protocolId, conversationId).catch(
      (error) => {
        console.error(error?.message || "Failed to get agent results");
      }
    );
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
          protocol_id: protocolId,
          ...payload,
        });

      setKnowledgeBaseItems(knowledge_base_items);
      setKBItemPagination((p) => ({
        ...p,
        total: paginationResponse.total_items || 0,
      }));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch my protocols");
    }
  };

  const handleKBFilterChange = (newFilters: FilterField[]) => {
    setKBFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleKBApplyFilters = async () => {
    setLoadingAgent(true);
    await fetchKnowledgeBaseDashboard(false);
    setLoadingAgent(false);
  };

  const handleKBResetFilters = async () => {
    setKBFilters(
      defaultKBFilters.map((f) => ({
        ...f,
        options: f.key === "tags" ? kbFilterTags : f.options,
      }))
    );
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoadingAgent(true);
    await fetchKnowledgeBaseDashboard(true);
    setLoadingAgent(false);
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
          : f
      )
    );
  };

  const handleNewChat = async () => {
    setSaving(true);
    try {
      const conversation = await startNewChat({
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
    getProtocolConverstion(protocolId, item.conversation_id)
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

  const handleAddToKnowledgeBase = async (agentResultIds: number[]) => {
    if (!currentConversation) return;

    try {
      await addAgentResultsToKnowledgeBase({
        protocol_id: protocolId,
        conversation_id: currentConversation.conversation_id,
        agent_result_ids: agentResultIds,
      });

      fetchKnowledgeBaseDashboard(false);
    } catch (error: any) {
      console.error(error?.message || "Failed to add.");
    }
  };

  const handleDeleteKnowledgBase = async (knowledgeBaseId: number) => {
    return deleteKnowledgeBase(protocolId, knowledgeBaseId)
      .then(({ knowledge_base_id: knowledgeBaseId, title: kbTitle }) => {
        setKnowledgeBaseItems((prev) =>
          prev.filter((item: KnowledgeBase) => item.id !== knowledgeBaseId)
        );
        setKBItemPagination({
          ...kbItemsPagination,
          total: kbItemsPagination.total - 1,
        });
        showSuccessToast(
          `Successfully deleted the Knowldge Base (${kbTitle}).`
        );
      })
      .catch((error) => {
        console.error(error?.message || "Failed to delete knowledge base.");
      });
  };

  const breadcrumbLinks = [
    { title: "My Protocols", to: "/my-protocols" },
    {
      title: "Section Dashboard",
      to: `/my-protocols/${protocolId}/section`,
    },
    {
      title: "Site Agent",
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <ChatHeader links={breadcrumbLinks} title={"Site Agent"} />

        <SiteAgentContent
          protocolId={protocolId}
          conversations={history}
          setConversations={setHistory}
          currentConversation={currentConversation as any}
          setCurrentConversation={setCurrentConversation}
          kbItems={knowledgeBaseItems}
          kbFilters={kbFilters}
          kbPagination={kbItemsPagination}
          loading={loadingAgent || !currentConversation || !user}
          user={user as OAuthUser}
          isAuthenticated={isAuthenticated}
          logout={logout}
          setShowStartModal={setShowStartModal}
          onAddToKB={handleAddToKnowledgeBase}
          onDeleteKB={handleDeleteKnowledgBase}
          onSelectConversation={handleSelectConversation}
          fetchAgentResults={fetchAgentResearchResult}
          handleApplyFilters={handleKBApplyFilters}
          handleFilterChange={handleKBFilterChange}
          handleRemoveFilter={handleKBRemoveFilter}
          handleResetFilters={handleKBResetFilters}
        />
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

export default KnowledgeBaseAdd;
