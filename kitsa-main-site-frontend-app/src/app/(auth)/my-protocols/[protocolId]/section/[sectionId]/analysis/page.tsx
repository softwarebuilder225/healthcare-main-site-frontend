"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircleOutlined,
  MoreOutlined,
  PlusOutlined,
  SendOutlined,
  MenuOutlined,
  CloseOutlined,
  MessageOutlined,
  LeftOutlined,
  RightOutlined,
  FileTextOutlined,
  LoadingOutlined,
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
  ConversationDetailWrapper,
  Message,
  ConversationHistoryItem,
} from "@/types/protocol-agent";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import NewChatModal from "./NewChatModal";
import LatestApproveContent from "./LatestApprovalContent";
import AuditTrails from "./AuditTrails";

export default function ProtocolFeasibilityAnalysisPage() {
  const router = useRouter();
  const params = useParams();

  const protocolId = params?.protocolId as string;
  const sectionId = params?.sectionId as string;

  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");

  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [showStartModal, setShowStartModal] = useState(false);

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
    setLoaded(false);
    return getProtocolSectionConverstion(parseInt(protocolId), conversationId)
      .then((conversation) => {
        setCurrentConversation(conversation);
      })
      .finally(() => {
        setLoaded(true);
      });
  };

  useEffect(() => {
    const initializeData = async () => {
      setLoaded(false);
      const { conversation } = await enterProtocolSectionChat({
        protocol_id: protocolId,
        section_id: sectionId,
      });
      setCurrentConversation(conversation);
      setLoaded(true);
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
    sendMessage({
      protocol_id: protocolId,
      conversation_id: currentConversation.conversation_id,
      user_id: 0,
      message: query,
    })
      .then(({ message }) => {
        setMessages([
          ...messages,
          {
            id: 0,
            role: "user",
            content: query,
            timestamp: new Date().toISOString(),
          },
          {
            id: 0,
            role: "agent",
            content: message || "",
            timestamp: new Date().toISOString(),
          },
        ]);
        setQuery("");
        scrollToBottom();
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
    fetchConversation(conversation.conversation_id).then(() => {
      setMobileMenuOpen(false);
    });
  };

  const handleNewChat = (title: string) => {
    setSaving(true);
    startNewChat({
      protocol_id: parseInt(protocolId),
      section_id: parseInt(sectionId),
      force_new: true,
      title: title,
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

  const formatTimestamp = (date: Date) => {
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const breadcrumbLinks = [
    { title: "My Protocols", to: "/my-protocols" },
    {
      title:
        protocol && protocol?.id
          ? `Generate Protocol (${protocol.trial_id})`
          : `Generate Protocol (${protocolId})`,
      to: `/my-protocols/${protocolId}`,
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
          heading={
            protocol && protocol.trial_id && section && section.title
              ? `${protocol.trial_id}: ${section.title}`
              : ""
          }
          links={breadcrumbLinks}
        />

        {!loaded ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="flex relative">
            {/* Mobile Overlay */}
            {mobileMenuOpen && (
              <div
                className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                onClick={() => setMobileMenuOpen(false)}
              />
            )}

            {/* Left Sidebar - Chat History */}
            <div
              className={`fixed lg:relative inset-y-0 left-0 z-50 bg-white border-r border-gray-200 transform transition-all duration-300 ease-in-out lg:transform-none ${
                mobileMenuOpen
                  ? "translate-x-0"
                  : "-translate-x-full lg:translate-x-0"
              } ${leftSidebarCollapsed ? "lg:w-16" : "lg:w-80"} w-80`}
            >
              <div className="flex flex-col h-full">
                {/* Sidebar Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                  {!leftSidebarCollapsed && (
                    <h3 className="text-lg font-semibold text-gray-900">
                      Chat History
                    </h3>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        setLeftSidebarCollapsed(!leftSidebarCollapsed)
                      }
                      className="hidden lg:block p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
                    >
                      {leftSidebarCollapsed ? (
                        <RightOutlined className="text-sm" />
                      ) : (
                        <LeftOutlined className="text-sm" />
                      )}
                    </button>
                    <button
                      onClick={() => setMobileMenuOpen(false)}
                      className="lg:hidden p-1 text-gray-500 hover:text-gray-700"
                    >
                      <CloseOutlined className="text-xl" />
                    </button>
                  </div>
                </div>

                {/* Collapsed State */}
                {leftSidebarCollapsed ? (
                  <div className="hidden lg:flex flex-col items-center p-4 space-y-4">
                    <button
                      onClick={() => setShowStartModal(true)}
                      className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      title="New Chat"
                    >
                      <PlusOutlined className="text-lg" />
                    </button>
                    <div className="flex flex-col space-y-2">
                      {history.slice(0, 3).map((conversation, index) => {
                        const isActive =
                          currentConversation?.conversation_id ===
                          conversation.conversation_id;
                        return (
                          <button
                            key={conversation.conversation_id || index}
                            onClick={() => handleHistoryClick(conversation)}
                            className={`p-2 rounded transition-colors ${
                              isActive
                                ? "bg-blue-100 text-blue-600"
                                : "text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                            }`}
                            title={conversation.title || `Chat #${index + 1}`}
                          >
                            <MessageOutlined className="text-sm" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <>
                    {/* History List */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-2">
                      {history.length === 0 ? (
                        <div className="text-center text-gray-500 py-8">
                          <MessageOutlined className="text-3xl mb-2" />
                          <p className="text-sm">No chat history yet</p>
                        </div>
                      ) : (
                        history.map((conversation, index) => {
                          const isActive =
                            currentConversation?.conversation_id ===
                            conversation.conversation_id;

                          return (
                            <div
                              key={conversation.conversation_id || index}
                              onClick={() => handleHistoryClick(conversation)}
                              className={`p-3 rounded-lg cursor-pointer border transition-colors duration-200 ${
                                isActive
                                  ? "bg-blue-50 border-blue-200"
                                  : "bg-white border-gray-200 hover:bg-gray-50"
                              }`}
                            >
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex-1 min-w-0">
                                  <h4 className="text-sm font-medium text-gray-900 truncate">
                                    {conversation.title || `Chat #${index + 1}`}
                                  </h4>
                                </div>
                                {isActive && (
                                  <div className="w-2 h-2 bg-blue-500 rounded-full ml-2 mt-1 flex-shrink-0" />
                                )}
                              </div>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-xs text-gray-400">
                                  {conversation.message_count} messages
                                </span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* New Chat Button */}
                    <div className="p-4 border-t border-gray-200">
                      <Button
                        variant="primary"
                        title="New Chat"
                        size="small"
                        className="w-full bg-blue-600 text-white rounded-lg py-2 px-4 text-sm font-medium hover:bg-blue-700 flex items-center justify-center gap-2"
                        onClick={() => setShowStartModal(true)}
                      >
                        <PlusOutlined />
                        New Chat
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
              {/* Mobile Header */}
              <div className="lg:hidden flex items-center justify-between p-4 border-b border-gray-200 bg-white">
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
                  className="shadow-none border border-gray-200 rounded-2xl overflow-hidden p-5 h-full"
                  border={false}
                >
                  <div className="flex flex-col h-[calc(100vh-300px)] min-h-[600px] overflow-hidden bg-white">
                    {/* Messages Container */}
                    <div className="flex-grow overflow-auto p-4 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded">
                      {messages.map((msg: Message, index) => (
                        <div
                          key={index}
                          className={`flex items-start gap-3 mb-6 ${
                            msg.role === "user"
                              ? "justify-end"
                              : "justify-start"
                          }`}
                        >
                          {msg.role !== "user" && (
                            <div className="w-8 h-8 rounded bg-[#BFBFBF] flex items-center justify-center text-white text-sm font-medium">
                              A
                            </div>
                          )}
                          <div className="flex-1 max-w-[80%]">
                            <div
                              className={`flex ${
                                msg.role === "user"
                                  ? "justify-end"
                                  : "justify-start"
                              }`}
                            >
                              <div
                                className={`px-3 py-2 max-w-full w-fit rounded-2xl shadow-none border-none ${
                                  msg.role === "user"
                                    ? "bg-blue-500 text-white rounded-br-sm"
                                    : "bg-gray-100 text-gray-800 rounded-bl-sm"
                                }`}
                              >
                                <div className="whitespace-pre-line leading-relaxed text-sm">
                                  <div
                                    className={
                                      msg.role === "user" ? "" : "mb-2"
                                    }
                                  >
                                    {msg.content}
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div
                              className={`text-xs text-gray-500 mt-1 ${
                                msg.role === "user" ? "text-right" : "text-left"
                              }`}
                            >
                              {formatTimestamp(new Date(msg.timestamp))}
                            </div>
                          </div>
                          {msg.role === "user" && (
                            <div className="w-8 h-8 rounded rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
                              U
                            </div>
                          )}
                        </div>
                      ))}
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
                              disabled={sending}
                              placeholder="Type your message..."
                              className="w-full text-sm px-3.5 py-2 rounded-3xl bg-white border-none outline-none focus:ring-0 focus:border-none resize-none"
                              rows={1}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                  e.preventDefault();
                                  handlerSendMessage();
                                }
                              }}
                            />
                            <div className="flex items-center gap-1">
                              <button
                                className="p-1 text-gray-500 hover:bg-gray-100 rounded-full transition-colors duration-200"
                                type="button"
                              >
                                <PlusOutlined className="text-xl" />
                              </button>
                              <button
                                className="p-1 text-gray-500 hover:bg-gray-100 rounded-full transition-colors duration-200"
                                type="button"
                              >
                                <MoreOutlined className="text-xl" />
                              </button>
                            </div>
                          </div>
                          <button
                            type="submit"
                            disabled={!query.trim() || sending}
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
                    {rightSidebarCollapsed ? (
                      <LeftOutlined className="text-sm" />
                    ) : (
                      <RightOutlined className="text-sm" />
                    )}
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
        )}
      </MainCard>
      <NewChatModal
        isOpen={showStartModal}
        loading={saving}
        onClose={() => setShowStartModal(false)}
        onCreate={handleNewChat}
      />
    </div>
  );
}
