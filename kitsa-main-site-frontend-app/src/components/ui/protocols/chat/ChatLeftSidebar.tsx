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
import { Database, Globe, Trash2, SlidersHorizontal, X } from "lucide-react";

import { ConversationHistoryItem } from "@/types/protocol-agent";
import type { ResourceItem } from "@/types/chat-resources";
import { formatRelativeTime } from "@/utils";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import Autocomplete from "@/components/ui/Autocomplete";

type LayoutMode = "both" | "chatOnly" | "approvalOnly";

type AutocompleteOption = { label: string; value: string };

interface DhFormFilters {
  search: string;
  category: AutocompleteOption[];
  source: AutocompleteOption[];
  file_type: AutocompleteOption[];
}

interface KbFormFilters {
  search: string;
  source_type: AutocompleteOption[];
}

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
  trialId?: number;
  deliverableId?: number;
  datahubItems?: ResourceItem[];
  kbItems?: ResourceItem[];
  resourcesLoading?: boolean;
  hasMoreDatahub?: boolean;
  hasMoreKb?: boolean;
  onLoadMoreDatahub?: () => void;
  onLoadMoreKb?: () => void;
  onOpenDatahubItem?: (item: ResourceItem) => void;
  // Filter callbacks — parent re-fetches with these params
  onApplyDatahubFilters?: (params: { search?: string; category?: string; source?: string; file_type?: string }) => void;
  onApplyKbFilters?: (params: { document_name?: string; source_type?: string }) => void;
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
  trialId,
  deliverableId,
  datahubItems = [],
  kbItems = [],
  resourcesLoading = false,
  hasMoreDatahub = false,
  hasMoreKb = false,
  onLoadMoreDatahub,
  onLoadMoreKb,
  onOpenDatahubItem,
  onApplyDatahubFilters,
  onApplyKbFilters,
}: ConversationSidebarProps) {
  const [resourceTab, setResourceTab] = useState<"datahub" | "kb">("datahub");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // ── DataHub filter state ─────────────────────────────────────────────────
  const defaultDhForm: DhFormFilters = { search: "", category: [], source: [], file_type: [] };
  const [dhFormFilters, setDhFormFilters] = useState<DhFormFilters>(defaultDhForm);
  const [appliedDhFilters, setAppliedDhFilters] = useState<DhFormFilters>(defaultDhForm);

  // ── KB filter state ──────────────────────────────────────────────────────
  const defaultKbForm: KbFormFilters = { search: "", source_type: [] };
  const [kbFormFilters, setKbFormFilters] = useState<KbFormFilters>(defaultKbForm);
  const [appliedKbFilters, setAppliedKbFilters] = useState<KbFormFilters>(defaultKbForm);

  const resourcesScrollRef = useRef<HTMLDivElement>(null);
  const observerTargetRef = useRef<HTMLDivElement>(null);

  const handleDelete = (e: React.MouseEvent, conversation: ConversationHistoryItem) => {
    e.stopPropagation();
    onDeleteConversation(conversation);
  };

  const showOnMobile =
    mobileMenuOpen && (mobileSidebarTarget === "left" || mobileSidebarTarget === null);

  // ── Filter options (fetched from API) ────────────────────────────────────
  type SelectOption = { label: string; value: string };
  const [dhCategoryOptions, setDhCategoryOptions] = useState<SelectOption[]>([]);
  const [dhSourceOptions, setDhSourceOptions] = useState<SelectOption[]>([]);
  const [dhFileTypeOptions, setDhFileTypeOptions] = useState<SelectOption[]>([]);
  const [kbSourceTypeOptions, setKbSourceTypeOptions] = useState<SelectOption[]>([]);

  useEffect(() => {
    if (!trialId) return;
    agenticPlatformGeneralFilterValues({ module: "data_hub_dashboard", trial_id: trialId } as any)
      .then((resp: any) => {
        const toOpts = (arr: string[]) => arr.map((v) => ({ label: v, value: v }));
        setDhCategoryOptions(toOpts(resp?.categories || []));
        setDhSourceOptions(toOpts(resp?.sources || []));
        setDhFileTypeOptions(toOpts(resp?.file_types || []));
      })
      .catch(() => { });
  }, [trialId]);

  useEffect(() => {
    if (!deliverableId) return;
    agenticPlatformGeneralFilterValues({ module: "knowledge_base_dashboard", deliverable_id: deliverableId } as any)
      .then((resp: any) => {
        const toOpts = (arr: string[]) => arr.map((v) => ({ label: v, value: v }));
        setKbSourceTypeOptions(toOpts(resp?.sources || []));
      })
      .catch(() => { });
  }, [deliverableId]);

  // Items come pre-filtered from the parent (which re-fetches on Apply).
  const rawItems = resourceTab === "datahub" ? datahubItems : kbItems;
  const displayItems = rawItems;

  // ── Active filter chips ───────────────────────────────────────────────────
  // Chips reflect the FORM state so they appear immediately when a value is selected.
  // Apply commits form → applied (triggering actual item filtering).
  const activeChips = useMemo(() => {
    const chips: { key: string; label: string }[] = [];
    if (resourceTab === "datahub") {
      const s = dhFormFilters;
      if (s.search) chips.push({ key: "search", label: `Search: ${s.search}` });
      if (s.category.length) chips.push({ key: "category", label: `Category: ${s.category.map((o) => o.label).join(", ")}` });
      if (s.source.length) chips.push({ key: "source", label: `Source: ${s.source.map((o) => o.label).join(", ")}` });
      if (s.file_type.length) chips.push({ key: "file_type", label: `File Type: ${s.file_type.map((o) => o.label).join(", ")}` });
    } else {
      const s = kbFormFilters;
      if (s.search) chips.push({ key: "search", label: `Search: ${s.search}` });
      if (s.source_type.length) chips.push({ key: "source_type", label: `Source: ${s.source_type.map((o) => o.label).join(", ")}` });
    }
    return chips;
  }, [resourceTab, dhFormFilters, kbFormFilters]);

  // ── Helpers to build API params from form state ───────────────────────────
  const buildDhApiParams = (f: DhFormFilters) => ({
    search: f.search || undefined,
    category: f.category[0]?.value || undefined,
    source: f.source[0]?.value || undefined,
    file_type: f.file_type[0]?.value || undefined,
  });

  const buildKbApiParams = (f: KbFormFilters) => ({
    document_name: f.search || undefined,
    source_type: f.source_type[0]?.value || undefined,
  });

  // ── Filter handlers ───────────────────────────────────────────────────────
  const handleApplyFilters = () => {
    if (resourceTab === "datahub") {
      setAppliedDhFilters({ ...dhFormFilters });
      onApplyDatahubFilters?.(buildDhApiParams(dhFormFilters));
    } else {
      setAppliedKbFilters({ ...kbFormFilters });
      onApplyKbFilters?.(buildKbApiParams(kbFormFilters));
    }
    setFiltersOpen(false);
  };

  const handleResetFilters = () => {
    if (resourceTab === "datahub") {
      setDhFormFilters(defaultDhForm);
      setAppliedDhFilters(defaultDhForm);
      onApplyDatahubFilters?.(buildDhApiParams(defaultDhForm));
    } else {
      setKbFormFilters(defaultKbForm);
      setAppliedKbFilters(defaultKbForm);
      onApplyKbFilters?.(buildKbApiParams(defaultKbForm));
    }
    setFiltersOpen(false);
  };

  const handleRemoveFilter = (key: string) => {
    const dhArrayKeys = ["category", "source", "file_type"];
    const kbArrayKeys = ["source_type"];
    if (resourceTab === "datahub") {
      const empty = dhArrayKeys.includes(key) ? [] : "";
      const newForm = { ...dhFormFilters, [key]: empty } as DhFormFilters;
      setDhFormFilters(newForm);
      setAppliedDhFilters(newForm);
      onApplyDatahubFilters?.(buildDhApiParams(newForm));
    } else {
      const empty = kbArrayKeys.includes(key) ? [] : "";
      const newForm = { ...kbFormFilters, [key]: empty } as KbFormFilters;
      setKbFormFilters(newForm);
      setAppliedKbFilters(newForm);
      onApplyKbFilters?.(buildKbApiParams(newForm));
    }
  };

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

              {/* Sticky: tabs + filter controls — never scrolls away */}
              <div className="flex-shrink-0 p-3 pb-1 space-y-2">
                {/* Tab buttons */}
                <div className="flex gap-1">
                  <button
                    onClick={() => { setResourceTab("datahub"); setFiltersOpen(false); }}
                    className={`flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-md text-xs font-medium transition-colors ${resourceTab === "datahub"
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "text-muted-foreground hover:bg-muted"
                      }`}
                  >
                    <Database className="h-3 w-3" /> Data Hub
                  </button>
                  <button
                    onClick={() => { setResourceTab("kb"); setFiltersOpen(false); }}
                    className={`flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-md text-xs font-medium transition-colors ${resourceTab === "kb"
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "text-muted-foreground hover:bg-muted"
                      }`}
                  >
                    <Globe className="h-3 w-3" /> Knowledge Base
                  </button>
                </div>

                {/* Filter toggle button + active chips + Apply/Reset */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFiltersOpen((o) => !o)}
                    className={`inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${filtersOpen
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-border bg-background text-foreground shadow-sm hover:border-primary/40 hover:bg-muted"
                      }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Filters
                  </button>

                  {/* Active filter chips — always visible, closeable */}
                  {activeChips.map((chip) => (
                    <span
                      key={chip.key}
                      className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary ring-1 ring-primary/20"
                    >
                      {chip.label}
                      <button
                        type="button"
                        onClick={() => handleRemoveFilter(chip.key)}
                        className="opacity-60 hover:opacity-100 transition-opacity focus:outline-none"
                        aria-label="Remove filter"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}

                  {/* Apply + Reset — always visible */}
                  <button
                    type="button"
                    onClick={handleApplyFilters}
                    className="ml-1 text-xs font-medium text-primary transition-colors hover:text-primary/80 hover:underline"
                  >
                    Apply
                  </button>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs font-medium text-muted-foreground hover:text-foreground hover:underline transition-colors"
                  >
                    Reset
                  </button>
                </div>

                {/* Collapsible filter panel */}
                {filtersOpen && (
                  <div className="rounded-lg border border-border bg-background p-3 shadow-sm">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Filters</p>
                      <span className="text-[11px] text-muted-foreground">{activeChips.length} active</span>
                    </div>

                    {resourceTab === "datahub" ? (
                      <div className="space-y-3">
                        {/* Search */}
                        <div>
                          <p className="mb-1.5 text-xs font-semibold text-muted-foreground">Search</p>
                          <div className="relative">
                            <SearchOutlined className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground text-xs pointer-events-none z-10" />
                            <input
                              type="text"
                              value={dhFormFilters.search}
                              onChange={(e) => setDhFormFilters((p) => ({ ...p, search: e.target.value }))}
                              placeholder="Search by title..."
                              className="w-full pl-8 pr-3 h-8 text-xs border border-border rounded-md bg-card focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring placeholder-muted-foreground"
                            />
                          </div>
                        </div>
                        {/* Category */}
                        <div>
                          <p className="mb-1.5 text-xs font-semibold text-muted-foreground">Category</p>
                          <Autocomplete
                            isMulti
                            options={dhCategoryOptions}
                            value={dhFormFilters.category}
                            onChange={(v) => setDhFormFilters((p) => ({ ...p, category: v || [] }))}
                            placeholder="Select category..."
                            placeholderFontSize={12}
                          />
                        </div>
                        {/* Source */}
                        <div>
                          <p className="mb-1.5 text-xs font-semibold text-muted-foreground">Source</p>
                          <Autocomplete
                            isMulti
                            options={dhSourceOptions}
                            value={dhFormFilters.source}
                            onChange={(v) => setDhFormFilters((p) => ({ ...p, source: v || [] }))}
                            placeholder="Select source..."
                            placeholderFontSize={12}
                          />
                        </div>
                        {/* File Type */}
                        <div>
                          <p className="mb-1.5 text-xs font-semibold text-muted-foreground">File Type</p>
                          <Autocomplete
                            isMulti
                            options={dhFileTypeOptions}
                            value={dhFormFilters.file_type}
                            onChange={(v) => setDhFormFilters((p) => ({ ...p, file_type: v || [] }))}
                            placeholder="Select file type..."
                            placeholderFontSize={12}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {/* Title/Search */}
                        <div>
                          <p className="mb-1.5 text-xs font-semibold text-muted-foreground">Title</p>
                          <div className="relative">
                            <SearchOutlined className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground text-xs pointer-events-none z-10" />
                            <input
                              type="text"
                              value={kbFormFilters.search}
                              onChange={(e) => setKbFormFilters((p) => ({ ...p, search: e.target.value }))}
                              placeholder="Search by title..."
                              className="w-full pl-8 pr-3 h-8 text-xs border border-border rounded-md bg-card focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring placeholder-muted-foreground"
                            />
                          </div>
                        </div>
                        {/* Source Type */}
                        <div>
                          <p className="mb-1.5 text-xs font-semibold text-muted-foreground">Source Type</p>
                          <Autocomplete
                            isMulti
                            options={kbSourceTypeOptions}
                            value={kbFormFilters.source_type}
                            onChange={(v) => setKbFormFilters((p) => ({ ...p, source_type: v || [] }))}
                            placeholder="Select source type..."
                            placeholderFontSize={12}
                          />
                        </div>
                      </div>
                    )}

                    {/* Match count + Apply/Reset inside panel */}
                    <div className="mt-3 border-t border-border/60 pt-2.5 flex items-center justify-between">
                      <span className="text-[11px] text-muted-foreground">{displayItems.length} matches</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={handleApplyFilters}
                          className="text-xs font-medium text-primary transition-colors hover:text-primary/80 hover:underline"
                        >
                          Apply
                        </button>
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          className="text-xs font-medium text-muted-foreground hover:text-foreground hover:underline transition-colors"
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Scrollable resource items */}
              <div ref={resourcesScrollRef} className="flex-1 overflow-y-auto min-h-0 px-3 pb-2">
                {resourcesLoading && rawItems.length === 0 ? (
                  <div className="text-center py-6">
                    <LoadingOutlined className="text-lg text-muted-foreground mb-2 animate-spin" />
                    <p className="text-xs text-muted-foreground">Loading resources...</p>
                  </div>
                ) : displayItems.length === 0 ? (
                  <div className="text-center py-6">
                    <FileOutlined className="text-2xl text-border mb-2" />
                    <p className="text-xs text-muted-foreground">
                      {activeChips.length > 0 ? "No results found" : "No items yet"}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-0.5">
                      {displayItems.map((item) => {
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

                    {resourcesLoading && rawItems.length > 0 && (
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
                          className={`rounded-md px-2 py-2 mb-0.5 cursor-pointer transition-colors flex items-center gap-2 border border-transparent ${isActive
                            ? "bg-primary/10 border-primary/25 text-primary"
                            : "hover:bg-secondary/70"
                            }`}
                        >
                          <span
                            className={`flex-1 text-xs font-medium truncate ${isActive ? "text-kitsa-navy" : "text-foreground"}`}
                          >
                            {conv.title || `Chat #${index + 1}`}
                          </span>
                          <span className={`text-[10px] flex-shrink-0 ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                            {formatRelativeTime(conv.last_updated)}
                          </span>
                          <button
                            onClick={(e) => handleDelete(e, conv)}
                            className="flex-shrink-0 p-0.5 rounded hover:bg-red-100 text-muted-foreground hover:text-red-600 transition-colors"
                            title="Delete conversation"
                          >
                            <Trash2 className="h-4 w-4 rounded-lg text-red-400 transition-colors hover:bg-red-50 hover:text-red-600" />
                          </button>
                          {/* {isActive && (
                              <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0" />
                            )} */}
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
