"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  CheckOutlined,
  DeleteOutlined,
  PlusOutlined,
  MenuOutlined,
  ExpandOutlined,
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
import { deleteConversation } from "@/app/api/my-protocols";
import MainCard from "@/components/ui/MainCard";
import ConversationSidebar from "../chat/ChatLeftSidebar";
import Table from "@/components/ui/table/Table";
import ActionCell from "../../table/cell/ActionCell";
import NoteCell from "../../table/cell/NoteCell";
import ConfirmModal from "../../ConfirmModal";
import TagCell from "../../table/cell/TagCell";
import { OAuthUser } from "@/types/auth";
import { FilterField } from "@/types";
import Button from "../../Button";
import { useProtocolChat } from "@/hooks/chatSocketProvider";
import { showSuccessToast } from "../../Toast";
import ChatBoxSkeleton from "../chat/ChatBoxSkeleton";
import ResearchResultsSkeleton from "../knowledge-base/ResearchResultsSkeleton";
import ChatBox from "../chat/ChatBox";

import { safeParseJSON, normalizeMetadata, mergeMetadata, buildProgressLine } from "@/utils";

interface SiteAgentProps {
  protocolId: number;
  conversations: ConversationHistoryItem[];
  setConversations: (conversations: ConversationHistoryItem[]) => void;
  currentConversation: Conversation | null;
  setCurrentConversation: (conversation: Conversation | null) => void;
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

const SiteAgentContent = ({
  protocolId,
  conversations,
  setConversations,
  currentConversation,
  setCurrentConversation,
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
}: SiteAgentProps) => {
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

  const [selectedConversationId, setSelectedConversationId] = useState<
    number | undefined
  >(currentConversation?.conversation_id);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [conversationToDelete, setConversationToDelete] =
    useState<ConversationHistoryItem | null>(null);
  const [showDeleteConversationModal, setShowDeleteConversationModal] =
    useState(false);
  const [selectedKnowledgeBase, setSelectedKnowledgeBase] =
    useState<KnowledgeBase | null>(null);
  const [activeTab, setActiveTab] = useState("shortlisted-sites");
  const [deleting, setDeleting] = useState(false);
  const [deletingIds, setDeletingIDs] = useState<number[]>([]);

  // Layout mode state
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("both");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Keep local selectedConversationId in sync when parent updates currentConversation
  useEffect(() => {
    if (currentConversation?.conversation_id) {
      setSelectedConversationId(currentConversation.conversation_id);
    }
  }, [currentConversation]);

  const refreshAgentResults = useCallback(() => {
    if (!currentConversation?.conversation_id) return;
    setLoadingAgentResults(true);
    fetchAgentResults(currentConversation.conversation_id)
      .then((data: any) => {
        if (Array.isArray(data)) setAgentResults(data);
      })
      .finally(() => setLoadingAgentResults(false));
  }, [currentConversation, fetchAgentResults]);

  useEffect(() => {
    setMessages(currentConversation?.messages || []);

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
          href={row.url || undefined}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:text-kitsa-navy hover:underline no-underline"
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

  const webSocket = useProtocolChat(protocolId, 0, {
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
    onConversationStatus: (status) => {
      // Update status from WebSocket response
      // If conversation is active and not stuck, refresh results
      if (status.status === "active" && !status.is_stuck) {
        refreshAgentResults();
      }
    },
  });

  // Check conversation status via WebSocket when page loads and conversation is available
  useEffect(() => {
    if (!currentConversation || !webSocket.isConnected) return;

    // Wait for WebSocket to be ready, then check status
    const checkStatus = () => {
      if (webSocket.isConnected && currentConversation?.conversation_id) {
        webSocket.checkConversationStatus(currentConversation.conversation_id);
      }
    };

    // If already connected, check immediately
    if (webSocket.isConnected) {
      checkStatus();
    } else {
      // Wait for connection
      const timeout = setTimeout(() => {
        if (webSocket.isConnected) {
          checkStatus();
        }
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [
    currentConversation,
    webSocket.isConnected,
    webSocket.checkConversationStatus,
  ]);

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
      currentConversation?.conversation_id,
      query
    );

    if (!success) {
      console.error("Failed to send message. Please try again.");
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

      const conversationId = currentConversation?.conversation_id;
      if (typeof conversationId !== "number") {
        return;
      }

      fetchAgentResults(conversationId).then((data: any) => {
        setAgentResults(data);
        setSelectedAgentResults([]);
      });
    } catch (error: any) {
      console.error(error);
    } finally {
      setSaving(false);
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
    setRightSidebarCollapsed(false);
  };

  const handleShowResultsFromSidebar = () => {
    setLayoutMode("both");
    setRightSidebarCollapsed(false);
  };

  const handleCollapseResults = () => {
    setRightSidebarCollapsed(true);
  };

  const handleExpandResults = () => {
    // expand to full width like Approval expand
    setLayoutMode("resultsOnly");
    setRightSidebarCollapsed(false);
  };

  // Auto-collapse sidebars based on layout mode
  useEffect(() => {
    if (layoutMode === "chatOnly") {
      setRightSidebarCollapsed(true);
    }
  }, [layoutMode]);

  const handleSidebarConversationSelect = async (
    item: ConversationHistoryItem
  ) => {
    if (sending) return; // avoid switching mid-stream
    if (item.conversation_id === selectedConversationId) {
      setMobileMenuOpen(false);
      return;
    }
    setSelectedConversationId(item.conversation_id);
    // Optimistic reset
    setMessages([]);
    setLoadingAgentResults(true);
    try {
      await onSelectConversation(item);
    } catch (e) {
      console.error("Failed to select conversation", e);
    } finally {
      // Allow parent to push new currentConversation prop
      setTimeout(() => {
        setMessages(currentConversation?.messages || []);
        refreshAgentResults();
        setLoadingAgentResults(false);
        setMobileMenuOpen(false);
      }, 0);
    }
  };

  const handleDeleteConversation = async () => {
    if (!conversationToDelete) return;

    setSaving(true);
    try {
      await deleteConversation(
        protocolId,
        conversationToDelete.conversation_id
      );

      // Remove from history
      setConversations(
        conversations.filter(
          (conv) =>
            conv.conversation_id !== conversationToDelete.conversation_id
        )
      );

      // If deleted conversation is current, clear it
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
      console.error(err);
      console.error(err?.message || "Failed to delete conversation.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConversationClick = (
    conversation: ConversationHistoryItem
  ) => {
    setConversationToDelete(conversation);
    setShowDeleteConversationModal(true);
  };

  return (
    <div className="flex-1 font-roboto">
      <MainCard className="flex relative p-0 border border-border rounded-lg h-[calc(100vh-213px)] min-h-[400px] overflow-hidden">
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
          onSelectConversation={handleSidebarConversationSelect}
          onDeleteConversation={handleDeleteConversationClick}
          setLeftSidebarCollapsed={setLeftSidebarCollapsed}
          setMobileMenuOpen={setMobileMenuOpen}
          setShowStartModal={setShowStartModal}
          currentConversationId={selectedConversationId}
          layoutMode={
            layoutMode === "resultsOnly"
              ? "approvalOnly"
              : layoutMode === "chatOnly"
                ? "chatOnly"
                : "both"
          }
          loading={loading}
          disableNewChat={sending || loading}
          showApprovalContent={handleShowResultsFromSidebar}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex">
          {/* Chat Container - Left Side */}
          {(layoutMode === "both" || layoutMode === "chatOnly") && (
            <div
              className={`flex-1 flex flex-col ${layoutMode === "both" && !rightSidebarCollapsed
                ? "w-1/2 border-r border-border"
                : "w-full"
                }`}
            >
              {loading || !currentConversation ? (
                <ChatBoxSkeleton
                  setMobileMenuOpen={setMobileMenuOpen}
                  onExpand={handleExpandChat}
                  onShowBoth={handleShowBoth}
                  layoutMode={layoutMode === "chatOnly" ? "chatOnly" : "both"}
                />
              ) : (
                <ChatBox
                  setMobileMenuOpen={setMobileMenuOpen}
                  messages={messages}
                  title={currentConversation?.title || "Conversation"}
                  isAuthenticated={isAuthenticated}
                  user={user}
                  sending={sending}
                  loading={loading}
                  query={query}
                  setQuery={setQuery}
                  onSendMessage={handlerSendMessage}
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmit(e);
                  }}
                  showApprovalContent={handleShowResultsFromSidebar}
                  onExpand={handleExpandChat}
                  onShowBoth={handleShowBoth}
                  layoutMode={layoutMode === "chatOnly" ? "chatOnly" : "both"}
                  inputDisabled={sending || loading}
                  inputPlaceholder={
                    loading
                      ? "Loading..."
                      : sending
                        ? "Waiting for reply..."
                        : "Ask anything..."
                  }
                />
              )}
            </div>
          )}

          {/* Research Results - Right Side (supports both and resultsOnly) */}
          {((layoutMode === "both" && !rightSidebarCollapsed) ||
            layoutMode === "resultsOnly") && (
              <div
                className={`flex-1 flex flex-col ${layoutMode === "both" ? "w-1/2" : "w-full"
                  }`}
              >
                {loading ? (
                  <ResearchResultsSkeleton />
                ) : (
                  <>
                    {/* Mobile Header */}
                    <div className="lg:hidden flex items-center justify-between p-4 bg-card border-b flex-shrink-0">
                      <button
                        onClick={() => setMobileMenuOpen(true)}
                        className="text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg"
                      >
                        <MenuOutlined className="text-xl" />
                      </button>
                      <div className="w-10" />
                    </div>

                    {/* Results Header */}
                    <div className="h-[65px] p-3 false border-b bg-card flex-shrink-0 flex items-center">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          {/* Toggle controls */}
                          <div className="hidden lg:flex items-center gap-2">
                            {layoutMode === "both" && !rightSidebarCollapsed && (
                              <>
                                {/* Expand to full width */}
                                <button
                                  onClick={handleExpandResults}
                                  className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg"
                                  title="Expand results"
                                >
                                  <ExpandOutlined className="text-sm" />
                                </button>
                              </>
                            )}
                            {layoutMode === "resultsOnly" && (
                              <button
                                onClick={handleShowBoth}
                                className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md"
                                title="Restore split view"
                              >
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 20 20"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth={1.5}
                                >
                                  <path d="M7 4l6 6-6 6" />
                                </svg>
                              </button>
                            )}
                          </div>

                          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                            <span>Research Results</span>
                          </h3>
                        </div>

                        {/* RIGHT SIDE: keep space if needed */}
                        <div className="flex items-center" />
                      </div>
                    </div>

                    {/* Tabs + actions */}
                    <div className="border-b border-border p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-6 text-sm text-muted-foreground">
                          <button
                            onClick={() => setActiveTab("shortlisted-sites")}
                            className={`flex items-center gap-2 pb-2 border-b-2 ${activeTab === "shortlisted-sites"
                              ? "border-primary text-primary"
                              : "border-transparent hover:text-foreground"
                              }`}
                          >
                            <span>Shortlisted Sites</span>
                          </button>

                          <button
                            onClick={() =>
                              setActiveTab("existing-selected-sites")
                            }
                            className={`flex items-center gap-2 pb-2 border-b-2 ${activeTab === "existing-selected-sites"
                              ? "border-primary text-primary"
                              : "border-transparent hover:text-foreground"
                              }`}
                          >
                            <span>Existing Selected Sites</span>
                          </button>
                        </div>

                        <Button
                          variant="tertiary"
                          disabled={selectedAgentResults.length === 0 || saving}
                          onClick={handleAddToKnowledgeBase}
                          title="Save Changes"
                          startIcon={saving ? <LoadingOutlined /> : null}
                        />
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-6 overflow-y-auto bg-background min-h-0">
                      {activeTab === "shortlisted-sites" ? (
                        loadingAgentResults ? (
                          <div className="border border-border rounded-lg bg-card p-4">
                            {Array.from({ length: 6 }).map((_, i) => (
                              <div
                                key={i}
                                className="flex justify-between items-center py-3 border-b last:border-b-0"
                              >
                                <div className="h-4 w-2/3 bg-muted rounded animate-pulse" />
                                <div className="h-4 w-16 bg-muted rounded animate-pulse" />
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="h-full overflow-auto">
                            <table className="min-w-full border border-border rounded-lg">
                              <thead className="bg-background sticky top-0 z-10">
                                <tr>
                                  <th className="px-4 py-3 text-left text-xs font-medium text-foreground border-b border-border">
                                    Document Name
                                  </th>
                                  <th className="px-4 py-3 text-xs font-medium text-foreground border-b border-border w-40 text-center">
                                    In Knowledge Base
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {agentResults?.length === 0 ? (
                                  <tr>
                                    <td colSpan={5} className="text-center p-3">
                                      No results
                                    </td>
                                  </tr>
                                ) : (
                                  agentResults?.map((row, index) => (
                                    <tr key={index} className="hover:bg-background">
                                      <td className="px-4 py-3 text-sm text-foreground border-b border-border">
                                        <a
                                          href={row.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-primary hover:text-kitsa-navy hover:underline no-underline"
                                        >
                                          {row.title}
                                        </a>
                                      </td>
                                      <td className="px-4 py-3 text-sm text-foreground border-b border-border text-center">
                                        <div className="flex justify-center items-center">
                                          {row.in_kb ? (
                                            <CheckOutlined />
                                          ) : (
                                            <button
                                              disabled={saving}
                                              onClick={() => {
                                                if (
                                                  selectedAgentResults?.includes(
                                                    row.id
                                                  )
                                                ) {
                                                  setSelectedAgentResults(
                                                    selectedAgentResults?.filter(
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
                                              className={`p-1 rounded-full ${selectedAgentResults?.includes(
                                                row.id
                                              )
                                                ? "text-red-500 hover:text-red-700 hover:bg-red-100"
                                                : "text-primary hover:text-primary hover:bg-primary/10"
                                                }`}
                                            >
                                              {selectedAgentResults.includes(
                                                row.id
                                              ) ? (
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
                        )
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
                  </>
                )}
              </div>
            )}

          {/* Results Collapsed Rail (visible when chatOnly OR when both+collapsed) */}
          {(layoutMode === "chatOnly" ||
            (layoutMode === "both" && rightSidebarCollapsed)) && (
              <div className="hidden lg:block bg-card border-l border-border transition-all duration-300 ease-in-out w-16">
                <div className="flex flex-col h-full">
                  <div className="h-[65px] flex flex-col items-center p-4 border-b border-border">
                    <div className="w-8 h-8 bg-[#F0F7FF] rounded-lg flex items-center justify-center">
                      <button
                        onClick={
                          layoutMode === "chatOnly"
                            ? handleShowResultsFromSidebar
                            : handleExpandResults
                        }
                        className="py-3 px-[18px] rounded-lg transition-colors duration-200 text-primary hover:text-primary hover:bg-primary/5"
                        title={
                          layoutMode === "chatOnly"
                            ? "Show research results"
                            : "Expand results"
                        }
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
    </div>
  );
};
