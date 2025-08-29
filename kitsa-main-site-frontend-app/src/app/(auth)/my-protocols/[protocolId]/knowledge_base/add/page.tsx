"use client";

import React, { useState, useEffect } from "react";

// project imports
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MainCard from "@/components/ui/MainCard";
import { TabPanel, a11yProps } from "@/components/ui/TabPanel";

// import { fetchKnowledgeBaseMockConversations } from "@/app/api/my-protocols/kb";
import {
  enterProtocolSectionChat,
  filterProtocolSectionChatHistory,
  getProtocolConverstion,
} from "@/app/api/my-protocols";

import { getKnowledgeBaseAgentResults } from "@/app/api/my-protocols/kb";

import ResearchAgent from "@/components/ui/protocols/knowledge-base/ResearchAgent";
import DataSources from "@/components/ui/protocols/knowledge-base/DataSources";
import Ctgov from "@/components/ui/protocols/knowledge-base/Ctgov";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { Conversation, ConversationHistoryItem } from "@/types/protocol-agent";
import { useAuth } from "@/components/contexts/AuthContext";
import { OAuthUser } from "@/types/auth";

// ===========================|| TRIALS - DETAIL ||=========================== //

const KnowledgeBaseAdd = ({ params }: { params: { protocolId: number } }) => {
  const { protocolId } = params;
  const sectionId = 17;

  const [loadingAgent, setLoadingAgent] = useState(false);
  const [loadingDataSources, setLoadingDataSources] = useState(false);
  const [loadingClinicalGov, setLoadingClinicalGov] = useState(false);

  const [history, setHistory] = useState<ConversationHistoryItem[]>([]);
  const [currentConversation, setCurrentConversation] =
    useState<Conversation | null>(null);

  const [value, setValue] = useState(0);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    (async () => {
      setLoadingAgent(true);

      try {
        const [{ conversation }, historyData] = await Promise.all([
          enterProtocolSectionChat({
            protocol_id: protocolId,
            section_id: sectionId,
          }),
          filterProtocolSectionChatHistory({
            protocol_id: protocolId,
            section_id: sectionId,
          }),
        ]);

        setCurrentConversation(conversation);
        setHistory(historyData);
      } catch (error: any) {
        console.error("Initialization error:", error);
        showErrorToast(error?.message || "Failed to load protocol data.");
      } finally {
        setLoadingAgent(false);
      }
    })();
  }, [protocolId]);

  const fetchAgentResearchResult = async (conversationId: number) => {
    return getKnowledgeBaseAgentResults(protocolId, conversationId).catch(
      (error) => {
        showErrorToast(error?.message || "Failed to get agent results");
      }
    );
  };
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  const handleSelectConversation = async (item: ConversationHistoryItem) => {
    if (currentConversation?.conversation_id === item.conversation_id) return;

    setLoadingAgent(true);
    getProtocolConverstion(protocolId, item.conversation_id)
      .then((conversation) => {
        setCurrentConversation(conversation);
      })
      .catch((error) => {
        showErrorToast(error?.message || "Failed to load conversation");
      })
      .finally(() => {
        setLoadingAgent(false);
      });
  };

  const breadcrumbLinks = [
    { title: "My Protocols", to: "/my-protocols" },
    {
      title: "Section Dashboard",
      to: `/my-protocols/${protocolId}/section`,
    },
    {
      title: "Knowledge Base",
      to: `/my-protocols/${protocolId}/knowledge_base`,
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
          Add background data to contextualize the model&#39;s response
        </h2>

        <div className="space-y-6">
          <div className="border-gray-200 mb-4">
            <nav className="flex space-x-8 overflow-x-auto">
              {[
                { label: "Research Agent", index: 0 },
                { label: "Data Sources", index: 1 },
                { label: "Clinicaltrials.gov", index: 2 },
              ].map((tab) => (
                <button
                  key={tab.index}
                  onClick={(e) => handleTabChange(e, tab.index)}
                  className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
                    value === tab.index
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
            {loadingAgent || !currentConversation || !user ? (
              <Spin size={"large"} />
            ) : (
              <ResearchAgent
                conversations={history}
                currentConversation={currentConversation}
                loading={loadingAgent}
                user={user as OAuthUser}
                isAuthenticated={isAuthenticated}
                onSendMessage={async () => {}}
                onSelectConversation={handleSelectConversation}
                fetchAgentResults={fetchAgentResearchResult}
              />
            )}
          </TabPanel>
          <TabPanel value={value} index={1}>
            <DataSources />
          </TabPanel>
          <TabPanel value={value} index={2}>
            <Ctgov />
          </TabPanel>
        </div>
      </MainCard>
    </div>
  );
};

export default KnowledgeBaseAdd;
