"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  SendOutlined,
  MenuOutlined,
  FileTextOutlined,
  LoadingOutlined,
  NodeCollapseOutlined,
} from "@ant-design/icons";

import {
  enterProtocolSectionChat,
  filterProtocolSectionChatHistory,
  getProtocolSectionConverstion,
  myProtocolsDetail,
  retrieveProtocolSection,
  sendMessage,
  startNewChat,
} from "@/app/api/my-protocols";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import {
  Conversation,
  Message,
  ConversationHistoryItem,
} from "@/types/protocol-agent";
import { useAuth } from "@/components/contexts/AuthContext";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import NewChatModal from "@/components/ui/protocols/chat/NewChatModal";
import LatestApproveContent from "@/components/ui/protocols/chat/LatestApprovalContent";
import AuditTrails from "@/components/ui/protocols/chat/AuditTrails";
import ChatHistoryModal from "@/components/ui/protocols/chat/ChatHistoryModal";
import ChatLeftSideBar from "@/components/ui/protocols/chat/ChatLeftSidebar";
import Loading from "@/components/ui/protocols/chat/Loading";
import MessageItem from "@/components/ui/protocols/chat/MessageItem";
import WritingAnimation from "@/components/ui/protocols/chat/WritingAnimation";

export default function ProtocolFeasibilityAnalysisPage() {
  const { isAuthenticated, user } = useAuth();
  const params = useParams();

  const protocolId = params?.protocolId as string;
  const sectionId = params?.sectionId as string;

  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");

  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [showStartModal, setShowStartModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  // Sidebar states
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(true);
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [history, setHistory] = useState<ConversationHistoryItem[]>([]);
  const [currentConversation, setCurrentConversation] =
    useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [protocol, setProtocol] = useState<any | null>(null);
  const [section, setSection] = useState<any | null>(null);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      (messagesEndRef.current as HTMLElement).scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest",
      });
    }
  };

  useEffect(() => {
    if (!currentConversation) return;

    setMessages(currentConversation.messages);
    scrollToBottom();
  }, [currentConversation]);

  const fetchConversation = async (conversationId: number) => {
    setLoading(true);
    return getProtocolSectionConverstion(parseInt(protocolId), conversationId)
      .then((conversation) => {
        setCurrentConversation(conversation);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      const { conversation } = await enterProtocolSectionChat({
        protocol_id: protocolId,
        section_id: sectionId,
      });
      setCurrentConversation(conversation);
      setLoading(false);
    };

    filterProtocolSectionChatHistory({
      protocol_id: protocolId,
      section_id: sectionId,
    }).then((response) => {
      setHistory(response);
    });

    myProtocolsDetail({ protocol_id: protocolId }).then((response) => {
      setProtocol(response);
    });

    retrieveProtocolSection(parseInt(protocolId), parseInt(sectionId)).then(
      (response) => {
        setSection(response);
      }
    );

    initializeData();
  }, [protocolId, sectionId]);

  const handlerSendMessage = () => {
    if (!currentConversation) return;

    setSending(true);
    const sentMessages = [
      ...messages,
      {
        id: 0,
        role: "user",
        content: query,
        timestamp: new Date().toISOString(),
      },
    ];
    setMessages(sentMessages);
    setQuery("");
    sendMessage({
      protocol_id: protocolId,
      conversation_id: currentConversation.conversation_id,
      user_id: 0,
      message: query,
    })
      .then(({ message }) => {
        setMessages([
          ...sentMessages,
          {
            id: 0,
            role: "agent",
            content: message || "",
            timestamp: new Date().toISOString(),
          },
        ]);
      })
      .catch((err) => {
        showErrorToast(err?.message || "Failed to send message");
      })
      .finally(() => {
        setSending(false);
      });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim()) return;

    handlerSendMessage();
  };

  const handleHistoryClick = (conversation: ConversationHistoryItem) => {
    fetchConversation(conversation.conversation_id);
    setMobileMenuOpen(true);
    setShowHistoryModal(false);
    setLeftSidebarCollapsed(true);
  };

  const handleNewChat = () => {
    setSaving(true);
    startNewChat({
      protocol_id: parseInt(protocolId),
      section_id: parseInt(sectionId),
      force_new: true,
      message_limit: 50,
    })
      .then(({ conversation }) => {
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
        setShowStartModal(false);
      })
      .catch((err) => {
        console.log(err);
        showErrorToast(err?.message || "Failed to start new chat.");
      })
      .finally(() => {
        setSaving(false);
      });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const breadcrumbLinks = [
    { title: "My Protocols", to: "/my-protocols" },
    {
      title:
        protocol && protocol?.trial_id
          ? `Section Dashboard (${protocol.trial_id})`
          : `Section Dashboard`,
      to: `/my-protocols/${protocolId}/section`,
    },
    { title: section && section?.title ? section.title : "" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs
          links={breadcrumbLinks}
          heading={currentConversation ? currentConversation.title : undefined}
        />

        <div className="flex relative">
          {/* Mobile Overlay */}
          {mobileMenuOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
          )}

          {/* Left Sidebar - Chat History */}
          <ChatLeftSideBar
            leftSidebarCollapsed={leftSidebarCollapsed}
            mobileMenuOpen={mobileMenuOpen}
            setLeftSidebarCollapsed={setLeftSidebarCollapsed}
            setMobileMenuOpen={setMobileMenuOpen}
            setShowStartModal={setShowStartModal}
            setShowHistoryModal={setShowHistoryModal}
            conversations={history}
            onSelectConversation={handleHistoryClick}
          />

          {/* Main Content */}
          <div className="flex-1 flex flex-col">
            {/* Mobile Header */}
            <div className="lg:hidden flex items-center justify-between p-4 bg-white">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                <MenuOutlined className="text-xl" />
              </button>
              <h2 className="text-lg font-semibold text-gray-900">
                {section && section.title ? section.title : ""}
              </h2>
              <div className="w-10" />
            </div>

            {/* Chat Interface */}
            <div className="flex-1 p-4">
              <MainCard
                className="shadow-none overflow-hidden p-5 h-full"
                border={false}
              >
                <div className="flex flex-col h-[calc(100vh-300px)] min-h-[600px] overflow-hidden bg-white">
                  {/* Messages Container */}
                  <div className="flex-grow overflow-auto p-4 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded">
                    {messages.map((msg: Message, index) => (
                      <MessageItem
                        key={index}
                        message={msg}
                        isAuthenticated={isAuthenticated}
                        user={user}
                      />
                    ))}
                    {sending && (
                      <div
                        className={`flex items-start gap-3 mb-6 justify-start`}
                      >
                        <div className="w-8 h-8 rounded bg-[#BFBFBF] flex items-center justify-center text-white text-sm font-medium">
                          A
                        </div>
                        <div className="flex-1 max-w-[80%]">
                          <div className={`flex justify-start`}>
                            <div
                              className={`px-3 py-2 max-w-full w-fit rounded-2xl shadow-none border-none bg-gray-100 text-gray-800 rounded-bl-sm`}
                            >
                              <div className="whitespace-pre-line leading-relaxed text-sm">
                                <div className="mb-2">
                                  <WritingAnimation />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input Container */}
                  <div className="border border-gray-200 rounded-2xl bg-white px-4 py-2 pt-2">
                    <form onSubmit={handleSubmit}>
                      <div className="flex items-end gap-2">
                        <div className="flex-1">
                          <textarea
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            disabled={sending || loading}
                            placeholder={
                              loading
                                ? "Loading..."
                                : sending
                                ? "Waiting for reply..."
                                : "Type your message..."
                            }
                            className="w-full text-sm px-3.5 py-2 rounded-3xl bg-white border-none outline-none focus:ring-0 focus:border-none resize-none"
                            rows={1}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handlerSendMessage();
                              }
                            }}
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={!query.trim() || sending || loading}
                          className="bg-black text-white w-7 h-7 rounded flex items-center justify-center hover:bg-gray-800 transition-colors duration-200 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
                        >
                          {sending ? (
                            <LoadingOutlined className="text-sm" />
                          ) : (
                            <SendOutlined className="text-sm" />
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </MainCard>
            </div>
          </div>

          {/* Right Sidebar - Approval Workspace */}
          <div
            className={`hidden lg:block bg-white border-l border-gray-200 transition-all duration-300 ease-in-out ${
              rightSidebarCollapsed ? "w-16" : "w-96"
            }`}
          >
            <div className="flex flex-col h-full">
              {/* Sidebar Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                {!rightSidebarCollapsed && (
                  <h3 className="text-blue-600 font-semibold text-lg">
                    Approval Workspace
                  </h3>
                )}
                <button
                  onClick={() =>
                    setRightSidebarCollapsed(!rightSidebarCollapsed)
                  }
                  className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
                >
                  <NodeCollapseOutlined className="text-sm" />
                </button>
              </div>

              {/* Collapsed State */}
              {rightSidebarCollapsed ? (
                <div className="flex flex-col items-center p-4 space-y-4">
                  <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                    <FileTextOutlined className="text-lg" />
                  </div>
                  <div className="text-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mx-auto mb-1"></div>
                    <div className="text-xs text-gray-500">v2.1</div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto p-4">
                  {/* Add New Version Button */}
                  <div className="mb-4">
                    <Button
                      variant="secondary"
                      title="Add New Version"
                      className="w-full bg-transparent text-gray-500 border border-gray-200 rounded-2xl font-medium text-sm hover:bg-gray-50"
                    />
                  </div>

                  <LatestApproveContent />

                  <AuditTrails />
                </div>
              )}
            </div>
          </div>
        </div>
      </MainCard>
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
    </div>
  );
}
