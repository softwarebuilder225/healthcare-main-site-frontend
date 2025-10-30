"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  SendOutlined,
  CheckOutlined,
  DeleteOutlined,
  PlusOutlined,
  MenuOutlined,
  FullscreenOutlined,
  RobotOutlined,
  LoadingOutlined,
} from "@ant-design/icons";

// project imports
import {
  Conversation,
  ConversationHistoryItem,
  KnowledgeBase,
  Message,
} from "@/types/protocol-agent";
import MainCard from "@/components/ui/MainCard";
import ConversationSidebar from "../chat/ChatLeftSidebar";
import MessageItem from "../chat/MessageItem";
import Table from "@/components/ui/table/Table";
import ActionCell from "../../table/cell/ActionCell";
import NoteCell from "../../table/cell/NoteCell";
import ConfirmModal from "../../ConfirmModal";
import TagCell from "../../table/cell/TagCell";
import WritingAnimation from "../chat/WritingAnimation";
import { OAuthUser } from "@/types/auth";
import { FilterField } from "@/types";
import Button from "../../Button";
import { useProtocolChat } from "@/hooks/socketProvider";
import { showErrorToast } from "../../Toast";

interface ResearchAgentProps {
  protocolId: number;
  conversations: ConversationHistoryItem[];
  currentConversation: Conversation;
  kbItems: KnowledgeBase[];
  kbFilters: FilterField[];
  kbPagination: any;
  loading: boolean;
  user: OAuthUser;
  isAuthenticated: boolean;
  logout: () => void;
  onAddToKB: (agentResultIds: number[]) => Promise<void>;
  onDeleteKB: (kbId: number) => Promise<void>;
  setShowStartModal: (value: boolean) => void;
  onSelectConversation: (item: ConversationHistoryItem) => Promise<void>;
  fetchAgentResults: (conversationId: number) => Promise<void>;
  handleFilterChange: (newFilters: FilterField[]) => void | Promise<void>;
  handleApplyFilters: () => void | Promise<void>;
  handleResetFilters: () => void | Promise<void>;
  handleRemoveFilter: (key: string) => void | Promise<void>;
}

const ResearchAgentTab = ({
  protocolId,
  conversations,
  currentConversation,
  kbFilters,
  kbItems,
  kbPagination,
  loading,
  user,
  isAuthenticated,
  setShowStartModal,
  logout,
  onAddToKB,
  onDeleteKB,
  onSelectConversation,
  fetchAgentResults,
  handleFilterChange,
  handleApplyFilters,
  handleResetFilters,
  handleRemoveFilter,
}: ResearchAgentProps) => {
  const [query, setQuery] = useState("");
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingAgentResults, setLoadingAgentResults] = useState(true);
  const [agentResults, setAgentResults] = useState<any[]>([]);
  const [keyword, setKeyword] = useState("");
  const [selectedAgentResults, setSelectedAgentResults] = useState<number[]>(
    []
  );

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedKnowledgeBase, setSelectedKnowledgeBase] =
    useState<KnowledgeBase | null>(null);
  const [activeTab, setActiveTab] = useState("agent-results");
  const [deleting, setDeleting] = useState(false);
  const [deletingIds, setDeletingIDs] = useState<number[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const refreshAgentResults = useCallback(() => {
    setLoadingAgentResults(true);
    fetchAgentResults(currentConversation.conversation_id)
      .then((data: any) => {
        setAgentResults(data);
      })
      .finally(() => {
        setLoadingAgentResults(false);
      });
  }, [currentConversation]);

  useEffect(() => {
    setMessages(currentConversation.messages);

    refreshAgentResults();
  }, [currentConversation]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "nearest",
    });
  };

  useEffect(() => {
    setTimeout(() => {
      scrollToBottom();
    }, 500);
  }, [messages]);

  const kbColumns = [
    {
      label: "Document Name",
      accessor: "document_name",
      sortable: true,
      renderCell: (row: KnowledgeBase) => (
        <a
          href={row.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:text-blue-800 hover:underline no-underline"
        >
          {row.document_name}
        </a>
      ),
    },
    {
      label: "Source",
      accessor: "source_type",
      sortable: true,
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (row: KnowledgeBase, value: any) => (
        <NoteCell row={row} value={value} readonly />
      ),
      sortable: true,
      width: "200px",
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (row: KnowledgeBase) => (
        <TagCell row={row} readonly value={row.tags || []} />
      ),
      width: "100px",
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: KnowledgeBase) => (
        <ActionCell
          buttons={[
            {
              icon:
                deleting && deletingIds.includes(row.id) ? (
                  <LoadingOutlined className="text-[#EF4444]" />
                ) : (
                  <DeleteOutlined className="text-[#EF4444]" />
                ),
              onClick: () => {
                setSelectedKnowledgeBase(row);
                setShowDeleteModal(true);
              },
              disabled: deleting && deletingIds.includes(row.id),
              ariaLabel: "delete-knowledge-base",
            },
          ]}
        />
      ),
    },
  ];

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
      },
      onProcessingComplete: () => {
        setSending(false);
        setLoadingAgentResults(true);
        refreshAgentResults();
      },
      onDataReceived: (message: string) => {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now(),
            role: "agent",
            content: message,
            timestamp: new Date().toISOString(),
          },
        ]);
        refreshAgentResults();
      },
    },
    `/ws/abp/protocol/knowledge-base/${protocolId}/ws`
  );

  const handlerSendMessage = () => {
    if (!currentConversation || !query.trim() || !webSocket.isConnected) {
      return;
    }

    // Add user message immediately
    const userMessage = {
      id: Date.now(),
      role: "user" as const,
      content: query,
      timestamp: new Date().toISOString(),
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
  };

  const handleSubmit = (
    e: React.FormEvent<HTMLFormElement | HTMLInputElement>
  ) => {
    e.preventDefault();
    if (!query.trim()) return;
    handlerSendMessage();
  };

  const handleAddToKnowledgeBase = async () => {
    setSaving(true);
    try {
      await onAddToKB(selectedAgentResults);

      fetchAgentResults(currentConversation.conversation_id)
        .then((data: any) => {
          setAgentResults(data);
          setSelectedAgentResults([]);
        })
        .finally(() => {
          setSaving(false);
        });
    } catch (error: any) {
      console.error(error);
    }
  };

  const handleDeleteKB = async () => {
    if (!selectedKnowledgeBase) return;

    try {
      setDeletingIDs([...deletingIds, selectedKnowledgeBase.id]);
      setDeleting(true);
      await onDeleteKB(selectedKnowledgeBase.id);
      setShowDeleteModal(false);
    } catch (error: any) {
      console.error(error);
    } finally {
      setDeleting(false);
      setDeletingIDs(
        deletingIds.filter((item) => item !== selectedKnowledgeBase.id)
      );
    }
  };

  return (
    <div className="flex relative border-t">
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar - Chat History */}
      {!leftSidebarCollapsed && (
        <ConversationSidebar
          conversations={conversations}
          leftSidebarCollapsed={leftSidebarCollapsed}
          mobileMenuOpen={mobileMenuOpen}
          onSelectConversation={onSelectConversation}
          onDeleteConversation={(item: ConversationHistoryItem) => {}}
          setLeftSidebarCollapsed={setLeftSidebarCollapsed}
          setMobileMenuOpen={setMobileMenuOpen}
          setShowStartModal={setShowStartModal}
          currentConversationId={currentConversation.conversation_id}
          /* Just added temporarily for fixing ts lint errors, Ming will take care of it */
          layoutMode="chatOnly"
          showApprovalContent={() => {}}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex">
        {/* Mobile Header */}
        <div className="lg:hidden fixed top-0 left-0 right-0 z-30 flex items-center justify-between p-3 bg-white border-b">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <MenuOutlined className="text-xl" />
          </button>
          <div className="w-10" />
        </div>

        {/* Chat Container - Left Side */}
        <div
          className={`flex-1 ${
            !leftSidebarCollapsed && "border-l"
          } border-r border-gray-200`}
        >
          <div
            className={`${
              leftSidebarCollapsed ? "p-2" : "p-3 pt-4"
            } border-b bg-white`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <button
                  onClick={() => setLeftSidebarCollapsed(!leftSidebarCollapsed)}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                  title={
                    leftSidebarCollapsed
                      ? "Show Conversations"
                      : "Hide Conversations"
                  }
                >
                  {leftSidebarCollapsed ? (
                    <svg
                      width="32"
                      height="32"
                      viewBox="0 0 32 32"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect width="32" height="32" rx="6.4" fill="#F0F7FF" />
                      <path
                        d="M15.9993 11.0003V7.66699H12.666M18.4993 15.167V16.8337M7.66602 16.0003H9.33268M22.666 16.0003H24.3327M13.4993 15.167V16.8337M22.666 19.3337C22.666 19.7757 22.4904 20.1996 22.1779 20.5122C21.8653 20.8247 21.4414 21.0003 20.9993 21.0003H13.356C12.914 21.0004 12.4902 21.1761 12.1777 21.4887L10.3427 23.3237C10.2599 23.4064 10.1545 23.4627 10.0398 23.4856C9.92499 23.5084 9.80604 23.4967 9.69794 23.4519C9.58983 23.4071 9.49743 23.3313 9.43242 23.234C9.36741 23.1367 9.3327 23.0223 9.33268 22.9053V12.667C9.33268 12.225 9.50828 11.801 9.82084 11.4885C10.1334 11.1759 10.5573 11.0003 10.9993 11.0003H20.9993C21.4414 11.0003 21.8653 11.1759 22.1779 11.4885C22.4904 11.801 22.666 12.225 22.666 12.667V19.3337Z"
                        stroke="#0057C2"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    <FullscreenOutlined />
                  )}
                </button>
                <span>Conversation with Agent</span>
              </div>
            </div>
          </div>
          <MainCard className="shadow-none border-0 rounded-none overflow-hidden p-4">
            <div className="overflow-hidden">
              {/* Chat Container */}
              <div className="flex flex-col h-[calc(100vh-380px)] min-h-[400px] overflow-hidden bg-white">
                {/* Messages Container */}
                <div className="flex-1 p-6 overflow-y-auto bg-gray-50">
                  {/* Chat Messages */}
                  <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 h-[calc(100vh-520px)]">
                    {messages.length === 0 ? (
                      <div className="text-center py-8">
                        <RobotOutlined className="text-3xl text-gray-300 mb-3" />
                        <p className="text-sm text-gray-500 mb-1">
                          No messages yet
                        </p>
                        <p className="text-xs text-gray-400">
                          Ask anything about the protocol
                        </p>
                      </div>
                    ) : (
                      <>
                        {messages.map((msg: Message, index) => (
                          <MessageItem
                            key={index}
                            message={msg}
                            isAuthenticated={isAuthenticated}
                            user={user}
                            compact={true}
                          />
                        ))}
                        {sending && (
                          <div className="flex items-start gap-3 mb-3">
                            <div className="w-6 h-6 rounded bg-[#BFBFBF] flex items-center justify-center text-white text-xs font-medium">
                              A
                            </div>
                            <div className="flex-1 max-w-[85%]">
                              <div className="bg-gray-100 text-gray-800 px-3 py-2 rounded-lg text-sm">
                                <WritingAnimation />
                              </div>
                            </div>
                          </div>
                        )}
                        <div ref={messagesEndRef} />
                      </>
                    )}
                  </div>

                  {/* Chat Input */}
                  <div className="p-4 border border-gray-200">
                    <form onSubmit={handleSubmit}>
                      <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-2">
                        <input
                          type="text"
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          disabled={sending || loading}
                          placeholder={
                            loading
                              ? "Loading..."
                              : sending
                              ? "Waiting for reply..."
                              : "Ask anything..."
                          }
                          className="flex-1 bg-transparent border-none outline-none text-sm placeholder-gray-500 px-2 py-1"
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              handleSubmit(e);
                            }
                          }}
                        />
                        <button
                          type="submit"
                          disabled={!query.trim() || sending || loading}
                          className="bg-black text-white w-7 h-7 rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors duration-200 disabled:bg-gray-300 disabled:cursor-not-allowed"
                        >
                          {sending ? (
                            <LoadingOutlined className="text-xs" />
                          ) : (
                            <SendOutlined className="text-xs" />
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </MainCard>
        </div>

        {/* Research Results Table - Right Side */}
        <div className="flex-1">
          <div className="border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between px-6">
              {/* Tabs */}
              <div className="flex items-center gap-6 text-sm text-gray-500">
                <button
                  onClick={() => setActiveTab("agent-results")}
                  className={`flex items-center gap-2 pb-2 border-b-2 ${
                    activeTab === "agent-results"
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent hover:text-gray-700"
                  }`}
                >
                  <span>Relevant Research Results</span>
                </button>

                <button
                  onClick={() => setActiveTab("kd-items")}
                  className={`flex items-center gap-2 pb-2 border-b-2 ${
                    activeTab === "kd-items"
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent hover:text-gray-700"
                  }`}
                >
                  <span>Existing Knowledge Base</span>
                </button>
              </div>

              {/* Button on the right */}
              <Button
                variant="quaternary"
                disabled={selectedAgentResults.length === 0 || saving}
                onClick={handleAddToKnowledgeBase}
                title="Save Changes"
                startIcon={saving ? <LoadingOutlined /> : null}
              />
            </div>
          </div>
          <MainCard border={false} className="p-6">
            <div className="overflow-hidden h-full">
              {activeTab === "agent-results" ? (
                <div className="h-[calc(100vh-400px)] min-h-[250px] overflow-auto">
                  <table className="min-w-full border border-gray-200 rounded-lg">
                    <thead className="bg-gray-50 sticky top-0 z-10">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-900 border-b border-gray-200">
                          Document Name
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-900 border-b border-gray-200 w-40 text-center">
                          In Knowledge Base
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {loadingAgentResults ? (
                        <tr>
                          <td colSpan={5} className="text-center p-3">
                            Loading...
                          </td>
                        </tr>
                      ) : agentResults.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="text-center p-3">
                            No results
                          </td>
                        </tr>
                      ) : (
                        agentResults.map((row, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-900 border-b border-gray-200">
                              <a
                                href={row.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-800 hover:underline no-underline"
                              >
                                {row.title}
                              </a>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900 border-b border-gray-200 text-center">
                              <div className="flex justify-center items-center">
                                {row.in_kb ? (
                                  <CheckOutlined />
                                ) : (
                                  <button
                                    disabled={saving}
                                    onClick={() => {
                                      if (
                                        selectedAgentResults.includes(row.id)
                                      ) {
                                        setSelectedAgentResults(
                                          selectedAgentResults.filter(
                                            (item) => item !== row.id
                                          )
                                        );
                                      } else {
                                        setSelectedAgentResults([
                                          ...selectedAgentResults,
                                          row.id,
                                        ]);
                                      }
                                    }}
                                    className={`p-1 rounded-full ${
                                      selectedAgentResults.includes(row.id)
                                        ? "text-red-500 hover:text-red-700 hover:bg-red-100"
                                        : "text-blue-500 hover:text-blue-700 hover:bg-blue-100"
                                    }`}
                                  >
                                    {selectedAgentResults.includes(row.id) ? (
                                      <CheckOutlined
                                        className="w-4 h-4"
                                        title="deselect"
                                      />
                                    ) : (
                                      <PlusOutlined
                                        className="w-4 h-4"
                                        title="add to knowledge base"
                                      />
                                    )}
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="h-[calc(100vh-400px)] min-h-[250px] overflow-auto">
                  <Table
                    id={"knowledge-base-table"}
                    columns={kbColumns}
                    data={kbItems}
                    loading={loading}
                    searchValue={keyword}
                    onSearch={setKeyword}
                    pagination={kbPagination}
                    filters={kbFilters}
                    buttons={[]}
                    onFilterChange={handleFilterChange}
                    onApplyFilters={handleApplyFilters}
                    onResetFilters={handleResetFilters}
                    onRemoveFilter={handleRemoveFilter}
                  />
                </div>
              )}
            </div>
          </MainCard>
        </div>
      </div>
      {selectedKnowledgeBase && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Confirm to delete"
          description={
            <>
              <h4>Are you sure to delete the Knowledge Base?</h4>
              <p>
                <strong>{selectedKnowledgeBase.document_name}</strong>
              </p>
            </>
          }
          loading={deleting}
          onConfirm={handleDeleteKB}
        />
      )}
    </div>
  );
};

export default ResearchAgentTab;
