"use client";

import React, { useState, useEffect, useCallback } from "react";

// project imports
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MainCard from "@/components/ui/MainCard";
import { TabPanel, a11yProps } from "@/components/ui/TabPanel";

import {
  filterResearchAgentChatHistory,
  enterResearchAgentChat,
  getResearchAgentResults,
  filterKnowledgeBase,
  deleteKnowledgeBase,
  addResearchAgentoToKB,
  sendMessageToResearchAgent,
} from "@/app/api/my-protocols/kb";
import {
  startNewChat,
  getProtocolConverstion,
  myTrialsDetail,
} from "@/app/api/my-protocols";
import { FilterField } from "@/types";
import ResearchAgent from "@/components/ui/protocols/knowledge-base/ResearchAgent";
// import DataSources from "@/components/ui/protocols/knowledge-base/DataSources";
import Ctgov from "@/components/ui/protocols/knowledge-base/Ctgov";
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

// ===========================|| MY TRIAL - DELIVERABLE - SECTION - KNOWLEDGE BASE - ADD ||=========================== //

const MyTrialDeliverableSectionKnowledgeBaseAdd = ({
  params,
}: {
  params: { trialId: number; moduleId: number; deliverableId: number; sectionId: number };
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
  const [kbTableLoading, setKBTableLoading] = useState(false); // NEW: table-only loading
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
        } catch { }
      }
    }
    return defaultKBFilters;
  });

  const [trialDetails, setTrialDetails] = useState<any>(null);

  const [knowledgeBaseItems, setKnowledgeBaseItems] = useState<KnowledgeBase[]>(
    []
  );
  const [history, setHistory] = useState<ConversationHistoryItem[]>([]);
  const [currentConversation, setCurrentConversation] =
    useState<Conversation | null>(null);

  const [value, setValue] = useState(0);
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
        const [conversation, historyData, knowledgeBaseItems] =
          await Promise.all([
            enterResearchAgentChat(deliverableId, sectionId),
            filterResearchAgentChatHistory(deliverableId, sectionId),
            fetchKnowledgeBaseDashboard(false),
            fetchMyTrialsDetail(),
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
      // Re-throw the error so the promise chain in refreshAgentResults can handle it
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
      console.error(err?.message || "Failed to fetch my protocols");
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
        err?.message || "Failed to fetch protocol sponsor trial detail"
      );
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  const handleKBFilterChange = (newFilters: FilterField[]) => {
    setKBFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleKBApplyFilters = async () => {
    setKBTableLoading(true); // NEW
    await fetchKnowledgeBaseDashboard(false);
    setKBTableLoading(false); // NEW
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
    setKBTableLoading(true); // NEW
    await fetchKnowledgeBaseDashboard(true);
    setKBTableLoading(false); // NEW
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

  const handleSendMessage = async (message: string) => {
    if (!currentConversation) return;

    try {
      const response = await sendMessageToResearchAgent({
        deliverable_id: deliverableId,
        conversation_id: currentConversation.conversation_id,
        message,
      });
      console.log("reply response:", response);

      const conversation = await getProtocolConverstion(
        deliverableId,
        currentConversation.conversation_id
      );
      setCurrentConversation(conversation);
    } catch (error: any) {
      console.error(error?.message || "Failed to send message");
    }
  };

  const handleAddResearchAgentoToKB = async (agentResultIds: number[]) => {
    if (!currentConversation) return;

    try {
      await addResearchAgentoToKB({
        deliverable_id: deliverableId,
        conversation_id: currentConversation.conversation_id,
        agent_result_ids: agentResultIds,
      });

      fetchKnowledgeBaseDashboard(false);
    } catch (error: any) {
      console.error(error?.message || "Failed to add.");
    }
  };

  const handleDeleteKnowledgBase = async (knowledgeBaseId: number) => {
    return deleteKnowledgeBase(deliverableId, knowledgeBaseId)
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
    { title: "KScribe", to: "/kscribe" },
    {
      title: trialDetails?.trial_id || trialDetails?.trial_display_id || trialId + " (Deliverables)",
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
      title: "Add",
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        <h2 className="text-lg font-medium text-[#212121]">
          Add to Knowledge Base
        </h2>

        <div className="space-y-6">
          <div className="border-gray-200 mb-4">
            <nav className="flex space-x-8 overflow-x-auto">
              {[
                { label: "Research Agent", index: 0 },
                // { label: "Data Sources", index: 1 },
                { label: "Clinicaltrials.gov", index: 2 },
              ].map((tab) => (
                <button
                  key={tab.index}
                  onClick={(e) => handleTabChange(e, tab.index)}
                  className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors duration-200 ${value === tab.index
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-[#212121] hover:text-gray-700 hover:border-gray-300"
                    }`}
                  {...a11yProps(tab.index)}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <TabPanel value={value} index={0}>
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
              loading={loadingAgent || !currentConversation || !user} // unchanged (global)
              kbTableLoading={kbTableLoading} // NEW prop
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
          </TabPanel>
          {/* <TabPanel value={value} index={1}>
            <DataSources />
          </TabPanel> */}
          <TabPanel value={value} index={2}>
            <Ctgov
              trial_id={trialId}
              module_id={moduleId}
              deliverable_id={deliverableId}
              section_id={sectionId}
            />
          </TabPanel>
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

export default MyTrialDeliverableSectionKnowledgeBaseAdd;
