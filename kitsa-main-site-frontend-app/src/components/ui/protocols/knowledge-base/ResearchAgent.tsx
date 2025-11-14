"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  SendOutlined,
  CheckOutlined,
  DeleteOutlined,
  PlusOutlined,
  MenuOutlined,
  ExpandOutlined,
  RobotOutlined,
  LoadingOutlined,
  FileSearchOutlined,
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

type LayoutMode = "both" | "chatOnly" | "resultsOnly";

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
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState(true);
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

  // Layout mode state
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("both");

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
      label: "Title",
      accessor: "title",
      sortable: true,
      renderCell: (row: KnowledgeBase) => (
        <a
          href={row.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:text-blue-800 hover:underline no-underline"
        >
          {row.title}
        </a>
      ),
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
        console.error(message);
        setSending(false);
      },
      onExpiredToken: () => {
        logout();
      },
      onProcessingStart: () => {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now(),
            role: "agent",
            content: "Analyzing...",
            created_at: new Date().toISOString(),
            metadata: { progress_updates: [] }, // prepare container
          } as any,
        ]);
        setSending(true);
      },
      onProcessingComplete: () => {
        setSending(false);
        setLoadingAgentResults(true);
        refreshAgentResults();
      },
      onDataReceived: (msg: string) => {
        // Final message received at once (non-stream)
        const parsed = safeParseJSON(msg);
        const content =
          parsed && typeof parsed.content === "string" ? parsed.content : msg;
        const metadata = normalizeMetadata(parsed?.metadata);

        setMessages((prev) => [
          ...prev,
          {
            id: Date.now(),
            role: "agent",
            content,
            created_at: new Date().toISOString(),
            ...(metadata ? ({ metadata } as any) : {}),
          },
        ]);
        refreshAgentResults();
      },
      onStreamingReceived: (msg: string) => {
        // Streamed chunks; msg can be plain text or JSON string with content/metadata
        const parsed = safeParseJSON(msg);
        const incomingText =
          parsed && typeof parsed.content === "string" ? parsed.content : msg;
        const incomingMeta = normalizeMetadata(parsed?.metadata);

        setMessages((prev) => {
          if (prev.length === 0) {
            // No placeholder yet; create one
            return [
              {
                id: Date.now(),
                role: "agent",
                content: incomingText,
                created_at: new Date().toISOString(),
                ...(incomingMeta ? ({ metadata: incomingMeta } as any) : {}),
              } as any,
            ];
          }

          const next = [...prev];
          const lastIdx = next.length - 1;
          const last = next[lastIdx];

          // Ensure we're updating the latest agent message (the placeholder)
          if (!last || last.role !== "agent") {
            next.push({
              id: Date.now(),
              role: "agent",
              content: incomingText,
              created_at: new Date().toISOString(),
              ...(incomingMeta ? ({ metadata: incomingMeta } as any) : {}),
            } as any);
            return next;
          }

          // Detect delta/append semantics if server indicates chunking
          const isDelta = !!(
            parsed &&
            (parsed.delta || parsed.append || parsed.type === "delta")
          );

          const mergedContent = isDelta
            ? (last.content === "Analyzing..."
                ? ""
                : String(last.content || "")) + incomingText
            : incomingText;

          const mergedMetadata = mergeMetadata(
            (last as any).metadata,
            incomingMeta
          );

          next[lastIdx] = {
            ...last,
            content: mergedContent,
            ...(mergedMetadata ? { metadata: mergedMetadata } : {}),
          };

          // If server signals an error shape
          if (parsed && parsed.error && typeof parsed.error === "string") {
            next[lastIdx] = {
              ...next[lastIdx],
              content: parsed.error,
              ...(incomingMeta
                ? { metadata: mergeMetadata(mergedMetadata, incomingMeta) }
                : {}),
            };
          }

          return next;
        });
      },
      // Collect progress/unknown messages and surface under the analyzing bubble
      onProgress: (payload) => {
        const progressLine = buildProgressLine(payload);
        if (!progressLine) return;

        setMessages((prev) => {
          const next = [...prev];
          if (next.length === 0 || next[next.length - 1].role !== "agent") {
            next.push({
              id: Date.now(),
              role: "agent",
              content: "Analyzing...",
              created_at: new Date().toISOString(),
              metadata: { progress_updates: [progressLine] },
            } as any);
            return next;
          }

          const lastIdx = next.length - 1;
          const last = next[lastIdx] as any;
          const meta = last.metadata ?? {};
          const existing: string[] = Array.isArray(meta.progress_updates)
            ? meta.progress_updates
            : [];

          if (existing[existing.length - 1] === progressLine) return next;

          next[lastIdx] = {
            ...last,
            metadata: {
              ...meta,
              progress_updates: [...existing, progressLine],
            },
          };
          return next;
        });
      },
    },
    `/ws/abp/protocol/${protocolId}/ws/tool`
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
      created_at: new Date().toISOString(),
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

  // Layout mode handlers
  const handleExpandChat = () => {
    setLayoutMode("chatOnly");
    setRightSidebarCollapsed(true);
  };

  const handleShowBoth = () => {
    setLayoutMode("both");
    setLeftSidebarCollapsed(true);
    setRightSidebarCollapsed(true);
  };

  const handleShowResultsFromSidebar = () => {
    // Always switch to "both" mode when clicking the sidebar
    setLayoutMode("both");
  };

  // Auto-collapse sidebars based on layout mode
  useEffect(() => {
    if (layoutMode === "chatOnly") {
      setRightSidebarCollapsed(true);
    }
  }, [layoutMode]);

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard className="flex relative p-0 border border-gray-300 rounded-lg h-[calc(100vh-213px)] min-h-[400px] overflow-hidden">
        {/* Mobile Overlay */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Left Sidebar - Chat History */}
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
          layoutMode={
            layoutMode === "resultsOnly"
              ? "approvalOnly"
              : layoutMode === "chatOnly"
              ? "chatOnly"
              : "both"
          }
          showApprovalContent={handleShowResultsFromSidebar}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex">
          {/* Chat Container - Left Side */}
          {(layoutMode === "both" || layoutMode === "chatOnly") && (
            <div
              className={`flex-1 flex flex-col ${
                layoutMode === "both"
                  ? "w-1/2 border-r border-gray-200"
                  : "w-full"
              }`}
            >
              {/* Mobile Header */}
              <div className="lg:hidden flex items-center justify-between p-3 pb-4 bg-white border-b">
                <button
                  onClick={() => setMobileMenuOpen(true)}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  <MenuOutlined className="text-xl" />
                </button>
                <div className="w-10" />
              </div>

              {/* Chat Header */}
              <div
                className={`h-[65px] p-3 ${
                  layoutMode === "chatOnly" && "pt-[13px]"
                } border-b bg-white flex-shrink-0`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">
                          KScribe
                        </h3>
                        <p className="text-xs text-gray-500 truncate">
                          Conversation with Agent
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Layout controls */}
                    <div className="hidden lg:flex items-center gap-1">
                      {layoutMode === "both" && (
                        <button
                          onClick={handleExpandChat}
                          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                          title="Expand Chat"
                        >
                          <ExpandOutlined className="text-sm" />
                        </button>
                      )}
                      {layoutMode === "chatOnly" && (
                        <button
                          onClick={handleShowBoth}
                          className="hidden lg:flex p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors duration-200"
                          title="Show research results"
                        >
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 20 20"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.5}
                          >
                            <path d="M13 4l-6 6 6 6" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Chat Container */}
              <div className="flex-1 flex flex-col h-full overflow-hidden">
                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-white">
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
                          // When a follow-up question is clicked, prefill the input
                          onFollowUpClick={(q) => setQuery(q)}
                        />
                      ))}
                      <div ref={messagesEndRef} />
                    </>
                  )}
                </div>

                {/* Chat Input */}
                <div className="p-4 border-t border-gray-200 bg-white flex-shrink-0">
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
          )}

          {/* Research Results Table - Right Side */}
          {layoutMode === "both" && (
            <div className="flex-1 flex flex-col w-1/2">
              {/* Mobile Header */}
              <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b flex-shrink-0">
                <button
                  onClick={() => setMobileMenuOpen(true)}
                  className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  <MenuOutlined className="text-xl" />
                </button>
                <div className="w-10" />
              </div>

              {/* Results Header */}
              <div
                className={`h-[65px] p-[13px] border-b bg-white flex-shrink-0`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                      <span>Research Results</span>
                    </h3>
                  </div>
                </div>
              </div>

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
              <div className="flex-1 p-6 overflow-y-auto bg-gray-50 min-h-0">
                {activeTab === "agent-results" ? (
                  <div className="h-full overflow-auto">
                    <table className="min-w-full border border-gray-200 rounded-lg">
                      <thead className="bg-gray-50 sticky top-0 z-10">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-900 border-b border-gray-200">
                            Document Name
                          </th>
                          <th className="px-4 py-3 text-xs font-medium text-gray-900 border-b border-gray-200 w-40 text-center">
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
                  <div className="h-full overflow-auto">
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
            </div>
          )}

          {/* Right Sidebar - Research Results (Collapsed) */}
          {layoutMode === "chatOnly" && (
            <div className="hidden lg:block bg-white border-l border-gray-200 transition-all duration-300 ease-in-out w-16">
              <div className="flex flex-col h-full">
                {/* Sidebar Header */}
                <div className="h-[65px] flex flex-col items-center p-4 border-b border-gray-200">
                  <div className="w-8 h-8 bg-[#F0F7FF] rounded-lg flex items-center justify-center">
                    <button
                      onClick={handleShowResultsFromSidebar}
                      className="py-3 px-[18px] rounded-lg transition-colors duration-200 text-blue-500 hover:text-blue-600 hover:bg-blue-50"
                      title="Show research results"
                    >
                      <FileSearchOutlined className="text-sm" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </MainCard>
      {selectedKnowledgeBase && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Confirm to delete"
          description={
            <>
              <h4>Are you sure to delete the Knowledge Base?</h4>
              <p>
                <strong>{selectedKnowledgeBase.title}</strong>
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

// Helper functions for message processing
function safeParseJSON(input: unknown): any | null {
  if (typeof input !== "string") return null;
  try {
    return JSON.parse(input);
  } catch {
    return null;
  }
}

function extractErrorMessage(err: unknown): string {
  if (!err) return "";
  const raw = typeof err === "string" ? err : JSON.stringify(err);

  // Try JSON first
  const json = safeParseJSON(raw);
  if (json && typeof json === "object") {
    const msg =
      (typeof json.message === "string" && json.message) ||
      (typeof json.error === "string" && json.error) ||
      (json.error &&
        typeof json.error.message === "string" &&
        json.error.message);
    if (msg) return msg;
  }

  // Fallback: regex for "message: '...'" or "message": "..."
  const m = raw.match(/message['"]?\s*[:=]\s*['"]([^'"]+)['"]/i);
  if (m && m[1]) return m[1];

  return raw;
}

function normalizeMetadata(meta: unknown): any | undefined {
  if (!meta) return undefined;

  let obj: any = meta;
  if (typeof meta === "string") {
    const parsed = safeParseJSON(meta);
    if (!parsed) return undefined;
    obj = parsed;
  }
  if (typeof obj !== "object") return undefined;

  // Accept common aliases from different backends
  const refs =
    obj.references_list ?? obj.references ?? obj.citations ?? obj.sources;

  const fus =
    obj.follow_up_questions ??
    obj.followups ??
    obj.followUps ??
    obj.suggested_questions ??
    obj.suggestedQuestions;

  const progress =
    obj.progress_updates ?? obj.progress ?? obj.steps ?? obj.logs;

  const toStringArray = (x: any) =>
    Array.isArray(x) ? x.map((v) => String(v)) : undefined;

  const normalized: any = { ...obj };

  const refsList = toStringArray(refs);
  const fuList = toStringArray(fus);
  const progList = toStringArray(progress);

  if (refsList) normalized.references_list = refsList;
  if (fuList) normalized.follow_up_questions = fuList;
  if (progList) normalized.progress_updates = progList;

  return normalized;
}

function mergeMetadata(a?: any, b?: any): any | undefined {
  if (!a) return b;
  if (!b) return a;

  const dedupe = (arr: string[]) => Array.from(new Set(arr));

  const merged: any = { ...a, ...b };

  if (a.references_list || b.references_list) {
    merged.references_list = dedupe([
      ...(Array.isArray(a.references_list) ? a.references_list : []),
      ...(Array.isArray(b.references_list) ? b.references_list : []),
    ]);
  }

  if (a.follow_up_questions || b.follow_up_questions) {
    merged.follow_up_questions = dedupe([
      ...(Array.isArray(a.follow_up_questions) ? a.follow_up_questions : []),
      ...(Array.isArray(b.follow_up_questions) ? b.follow_up_questions : []),
    ]);
  }

  if (a.progress_updates || b.progress_updates) {
    merged.progress_updates = [
      ...(Array.isArray(a.progress_updates) ? a.progress_updates : []),
      ...(Array.isArray(b.progress_updates) ? b.progress_updates : []),
    ];
  }

  return merged;
}

// Helper: format various payloads into a single line for UI
function buildProgressLine(payload: any): string | null {
  const type = payload?.type;
  const raw = payload?.message;
  if (typeof raw !== "string") return null;

  const parsed = safeParseJSON(raw) || {};
  const meta = parsed.metadata ?? {};

  const primary =
    (typeof parsed.content === "string" && parsed.content.trim()) ||
    (typeof parsed.message === "string" && parsed.message.trim()) ||
    (typeof parsed.status === "string" && parsed.status.trim()) ||
    (typeof parsed.step === "string" && parsed.step.trim()) ||
    (typeof parsed.stage === "string" && parsed.stage.trim()) ||
    (typeof parsed.info === "string" && parsed.info.trim()) ||
    "";

  if (primary) return primary;

  // If we have an error in metadata, surface it
  const errText = extractErrorMessage(meta?.error ?? parsed?.error);
  if (type === "error" || errText) {
    return `Error: ${errText || "An unexpected error occurred."}`;
  }

  // Friendly fallbacks by type when content is empty
  switch (type) {
    case "tool_call_start":
      return "Starting tool…";
    case "tool_call":
      return "Running tool…";
    case "output":
      return "Generating answer…";
    case "done":
      return "Finalizing…";
    case "status":
      return "Processing…";
    default:
      return "Processing…";
  }
}

export default ResearchAgentTab;
