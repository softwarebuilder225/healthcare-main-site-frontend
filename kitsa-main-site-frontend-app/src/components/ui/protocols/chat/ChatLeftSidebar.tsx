import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  CloseOutlined,
  PlusOutlined,
  RobotOutlined,
  DeleteOutlined,
  LoadingOutlined,
  DatabaseOutlined,
  SearchOutlined,
  FileOutlined,
  FileTextOutlined,
  BookOutlined,
  LinkOutlined,
  ExperimentOutlined,
} from "@ant-design/icons";

import { ConversationHistoryItem } from "@/types/protocol-agent";
import type { ResourceItem } from "@/types/chat-resources";
import { formatRelativeTime } from "@/utils";

type LayoutMode = "both" | "chatOnly" | "approvalOnly";

function ResourceIcon({ subtype }: { subtype: string }) {
  const lower = subtype.toLowerCase();
  if (lower.includes("protocol")) return <ExperimentOutlined className="text-primary text-sm flex-shrink-0" />;
  if (lower.includes("literature")) return <BookOutlined className="text-amber-600 text-sm flex-shrink-0" />;
  if (lower.includes("clinical") || lower === "ctgov") return <LinkOutlined className="text-violet-500 text-sm flex-shrink-0" />;
  if (lower.includes("research")) return <SearchOutlined className="text-green-600 text-sm flex-shrink-0" />;
  if (lower.includes("data hub") || lower === "data_hub") return <DatabaseOutlined className="text-indigo-500 text-sm flex-shrink-0" />;
  if (lower.includes("document") || lower.includes("synopsis")) return <FileTextOutlined className="text-muted-foreground text-sm flex-shrink-0" />;
  return <FileOutlined className="text-muted-foreground text-sm flex-shrink-0" />;
}

interface ConversationSidebarProps {
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (value: boolean) => void;
  mobileSidebarTarget?: "left" | "right" | null;
  leftSidebarCollapsed: boolean;
  setLeftSidebarCollapsed: (value: boolean) => void;
  setShowStartModal?: (value: boolean) => void;
  conversations: ConversationHistoryItem[];
  onSelectConversation: (item: ConversationHistoryItem) => void | Promise<void>;
  onDeleteConversation: (item: ConversationHistoryItem) => void | Promise<void>;
  currentConversationId?: number;
  showApprovalContent: () => void;
  layoutMode: LayoutMode;
  loading?: boolean;
  disableNewChat?: boolean;
  // Resources
  datahubItems?: ResourceItem[];
  kbItems?: ResourceItem[];
  resourcesLoading?: boolean;
  hasMoreDatahub?: boolean;
  hasMoreKb?: boolean;
  onLoadMoreDatahub?: () => void;
  onLoadMoreKb?: () => void;
  onOpenDatahubItem?: (item: ResourceItem) => void;
}

export default function ConversationSidebar({
  mobileMenuOpen,
  setMobileMenuOpen,
  mobileSidebarTarget = null,
  leftSidebarCollapsed,
  setLeftSidebarCollapsed,
  setShowStartModal,
  conversations,
  onSelectConversation,
  onDeleteConversation,
  currentConversationId,
  showApprovalContent,
  layoutMode,
  loading = false,
  disableNewChat = false,
  datahubItems = [],
  kbItems = [],
  resourcesLoading = false,
  hasMoreDatahub = false,
  hasMoreKb = false,
  onLoadMoreDatahub,
  onLoadMoreKb,
  onOpenDatahubItem,
}: ConversationSidebarProps) {
  const [resourceTab, setResourceTab] = useState<"datahub" | "kb">("datahub");
  const [searchQuery, setSearchQuery] = useState("");
  const resourcesScrollRef = useRef<HTMLDivElement>(null);
  const observerTargetRef = useRef<HTMLDivElement>(null);

  const handleDelete = (e: React.MouseEvent, conversation: ConversationHistoryItem) => {
    e.stopPropagation();
    onDeleteConversation(conversation);
  };

  const showOnMobile =
    mobileMenuOpen && (mobileSidebarTarget === "left" || mobileSidebarTarget === null);

  // Filtered resource items (frontend search)
  const activeItems = resourceTab === "datahub" ? datahubItems : kbItems;
  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return activeItems;
    const q = searchQuery.toLowerCase();
    return activeItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtype.toLowerCase().includes(q)
    );
  }, [activeItems, searchQuery]);

  // Infinite scroll observer scoped to the resources scroll container
  const hasMore = resourceTab === "datahub" ? hasMoreDatahub : hasMoreKb;
  const onLoadMore = resourceTab === "datahub" ? onLoadMoreDatahub : onLoadMoreKb;

  useEffect(() => {
    const target = observerTargetRef.current;
    const container = resourcesScrollRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !resourcesLoading) {
          onLoadMore?.();
        }
      },
      { root: container, threshold: 0.1 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, resourcesLoading, onLoadMore]);

  const handleDragStart = useCallback(
    (e: React.DragEvent, item: ResourceItem) => {
      e.dataTransfer.setData("application/resource-item", JSON.stringify(item));
      e.dataTransfer.effectAllowed = "copy";
    },
    []
  );

  return (
    <div
      className={`fixed lg:relative inset-y-0 left-0 z-50 lg:z-auto bg-card border-r border-border transform transition-all duration-300 ease-in-out ${showOnMobile ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${leftSidebarCollapsed ? "lg:w-16" : "lg:w-80"} w-80 h-full`}
    >
      <div className="flex flex-col h-full overflow-hidden">
        {/* Sidebar Header */}
        <div className="h-[65px] flex items-center justify-between px-4 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <button
                onClick={() => setLeftSidebarCollapsed(!leftSidebarCollapsed)}
                className="p-3 rounded-lg transition-colors duration-200 text-primary hover:text-primary hover:bg-primary/5"
                title="Toggle Sidebar"
              >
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
              </button>
            </div>
            {!leftSidebarCollapsed && (
              <h3 className="text-sm font-semibold text-foreground">Resources</h3>
            )}
          </div>

          <div className="flex items-center gap-1 flex-shrink-0">
            {!leftSidebarCollapsed && (
              <button
                onClick={() => setLeftSidebarCollapsed(true)}
                className="hidden lg:flex p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors duration-200"
                title="Hide sidebar"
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
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors duration-200"
            >
              <CloseOutlined className="text-sm" />
            </button>
          </div>
        </div>

        {/* Collapsed State */}
        {leftSidebarCollapsed ? (
          <div
            className="hidden lg:flex flex-col items-center py-6 space-y-4 flex-1 overflow-y-auto cursor-pointer"
            onClick={() => setLeftSidebarCollapsed(false)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setLeftSidebarCollapsed(false);
            }}
          >
            {resourcesLoading ? (
              <div className="flex flex-col items-center text-center">
                <LoadingOutlined className="text-primary animate-spin mb-1" />
                <div className="text-[10px] text-muted-foreground">Loading...</div>
              </div>
            ) : datahubItems.length + kbItems.length > 0 ? (
              <div className="text-center">
                <DatabaseOutlined className="text-primary mb-1" />
                <div className="text-xs text-muted-foreground font-medium">
                  {datahubItems.length + kbItems.length}
                </div>
              </div>
            ) : null}

            <>
              <div className="w-6 border-t border-border" />
              {loading ? (
                <LoadingOutlined className="text-primary animate-spin" />
              ) : conversations.length > 0 ? (
                <div className="text-center">
                  <div className="w-2 h-2 bg-primary rounded-full mb-1 mx-auto" />
                  <div className="text-xs text-muted-foreground font-medium">
                    {conversations.length}
                  </div>
                </div>
              ) : null}
            </>
          </div>
        ) : (
          /* Expanded state — two independent panes inside a flex column */
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">

            {/* ── Resources Pane (flex-1, scrollable items) ── */}
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">

              {/* Sticky: tabs + search — never scrolls away */}
              <div className="flex-shrink-0 p-3 pb-1">
                <div className="flex gap-1 mb-2">
                  <button
                    onClick={() => { setResourceTab("datahub"); setSearchQuery(""); }}
                    className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium transition-colors ${resourceTab === "datahub"
                        ? "bg-primary/10 text-primary border border-primary/20"
                        : "text-muted-foreground hover:bg-muted"
                      }`}
                  >
                    Data Hub
                  </button>
                  <button
                    onClick={() => { setResourceTab("kb"); setSearchQuery(""); }}
                    className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium transition-colors ${resourceTab === "kb"
                        ? "bg-primary/10 text-primary border border-primary/20"
                        : "text-muted-foreground hover:bg-muted"
                      }`}
                  >
                    Knowledge Base
                  </button>
                </div>

                <div className="relative">
                  <SearchOutlined className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground text-xs pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search resources..."
                    className="w-full pl-7 pr-3 py-1.5 text-xs border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring placeholder-muted-foreground"
                  />
                </div>
              </div>

              {/* Scrollable resource items */}
              <div ref={resourcesScrollRef} className="flex-1 overflow-y-auto min-h-0 px-3 pb-2">
                {resourcesLoading && activeItems.length === 0 ? (
                  <div className="text-center py-6">
                    <LoadingOutlined className="text-lg text-muted-foreground mb-2 animate-spin" />
                    <p className="text-xs text-muted-foreground">Loading resources...</p>
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div className="text-center py-6">
                    <FileOutlined className="text-2xl text-border mb-2" />
                    <p className="text-xs text-muted-foreground">
                      {searchQuery ? "No results found" : "No items yet"}
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1 px-1 pt-1">
                      {resourceTab === "datahub" ? "Internal Resources" : "External Resources"}
                    </p>
                    <div className="space-y-0.5">
                      {filteredItems.map((item) => {
                        const kbHref = item.resourceType === "kb"
                          ? (item.url || (item.nct_id ? `https://clinicaltrials.gov/study/${item.nct_id}` : null))
                          : null;
                        const isClickable = item.resourceType === "kb" ? !!kbHref : !!item.s3_url;

                        return (
                          <div
                            key={`${item.resourceType}-${item.id}`}
                            draggable
                            onDragStart={(e) => handleDragStart(e, item)}
                            onClick={() => {
                              if (item.resourceType === "kb" && kbHref) {
                                window.open(kbHref, "_blank", "noopener,noreferrer");
                              } else if (item.resourceType === "datahub" && item.s3_url) {
                                onOpenDatahubItem?.(item);
                              }
                            }}
                            className={`flex items-start gap-2.5 px-2 py-2 rounded-lg hover:bg-background group transition-colors ${isClickable ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}`}
                            title={isClickable ? `Click to open: ${item.title}` : `Drag to attach: ${item.title}`}
                          >
                            <div className="mt-0.5">
                              <ResourceIcon subtype={item.subtype} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-xs font-medium truncate leading-tight ${isClickable ? "text-primary group-hover:text-kitsa-navy group-hover:underline" : "text-foreground group-hover:text-primary"}`}>
                                {item.title}
                              </p>
                              <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                                {item.subtype}
                                {item.nct_id && <span className="ml-1">· {item.nct_id}</span>}
                                {item.date && <span className="ml-1">· {item.date}</span>}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Infinite scroll sentinel */}
                    <div ref={observerTargetRef} className="h-2" />

                    {resourcesLoading && activeItems.length > 0 && (
                      <div className="flex justify-center py-2">
                        <LoadingOutlined className="text-muted-foreground animate-spin text-sm" />
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* ── Conversations Pane (fixed 30% height at bottom) ── */}
            <div className="h-[30%] flex flex-col border-t border-border min-h-0">

              {/* Sticky conversations header */}
              <div className="flex-shrink-0 flex items-center justify-between px-4 py-2.5 bg-card">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Conversations
                </p>
                {setShowStartModal && (
                  <button
                    onClick={() => setShowStartModal(true)}
                    disabled={loading || disableNewChat}
                    className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    title="New chat"
                  >
                    <PlusOutlined className="text-xs" />
                  </button>
                )}
              </div>

              {/* Scrollable conversations list */}
              <div className="flex-1 overflow-y-auto min-h-0">
                {loading ? (
                  <div className="text-center py-4 px-4">
                    <LoadingOutlined className="text-lg text-muted-foreground mb-1 animate-spin" />
                    <p className="text-xs text-muted-foreground">Initializing Agent...</p>
                  </div>
                ) : conversations.length === 0 ? (
                  <div className="text-center py-4 px-4">
                    <RobotOutlined className="text-xl text-border mb-1" />
                    <p className="text-xs text-muted-foreground">No conversations yet</p>
                  </div>
                ) : (
                  <div className="px-2 pb-2 space-y-0.5">
                    {conversations.map((conv, index) => {
                      const isActive = currentConversationId === conv.conversation_id;
                      return (
                        <div
                          key={conv.conversation_id}
                          onClick={() => onSelectConversation(conv)}
                          className={`w-full text-left px-3 py-2 rounded-lg transition-colors group relative cursor-pointer ${isActive
                              ? "bg-primary/5 border border-primary/20"
                              : "hover:bg-background"
                            }`}
                        >
                          <div className="flex items-center justify-between mb-0.5">
                            <span
                              className={`text-xs font-medium truncate pr-7 ${isActive ? "text-kitsa-navy" : "text-foreground"
                                }`}
                            >
                              {conv.title || `Chat #${index + 1}`}
                            </span>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <button
                                onClick={(e) => handleDelete(e, conv)}
                                className="p-0.5 rounded hover:bg-red-100 text-muted-foreground hover:text-red-600 transition-colors"
                                title="Delete conversation"
                              >
                                <DeleteOutlined className="text-[10px]" />
                              </button>
                              {isActive && (
                                <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0" />
                              )}
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={`text-[10px] ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                              {conv.message_count} messages
                            </span>
                            <span className={`text-[10px] ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                              {formatRelativeTime(conv.last_updated)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
