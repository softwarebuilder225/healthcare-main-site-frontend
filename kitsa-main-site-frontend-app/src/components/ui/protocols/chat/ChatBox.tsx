import React, { useEffect, useRef, useCallback, useState } from "react";

import {
  MenuOutlined,
  RobotOutlined,
  SendOutlined,
  ExpandOutlined,
  PaperClipOutlined,
  CloseOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import { Icon } from "@iconify/react";

import { Message } from "@/types/protocol-agent";
import type { ResourceItem } from "@/types/chat-resources";
import MessageItem from "./MessageItem";

// ─── Generation-mode types (inlined so ChatBox is self-contained) ─────────────
// These mirror gd/_types.ts — keep in sync if you extend either.

type GenerationStatus =
  | "idle"
  | "starting"
  | "running"
  | "awaiting_user"
  | "complete"
  | "error"
  | "cancelled";

type StageStatus = "pending" | "in_progress" | "completed" | "warning" | "failed";
type HistoryStageStatus = "in_progress" | "completed" | "warning" | "failed";

interface GenerationStage {
  key: string;
  label: string;
  status: StageStatus;
  confidence?: number;
  issuesCount?: number;
  uncertainFields?: string[];
  errorMsg?: string;
}

interface HistorySectionEntry {
  name: string;
  status: HistoryStageStatus;
  confidence?: number;
  hasErrors?: boolean;
  timestamp: string;
}

interface HistoryEntry {
  id: string;
  kind: "started" | "stage" | "questions" | "tool_call" | "error" | "complete";
  timestamp: string;
  startedMs: number;
  completedMs?: number;
  stage?: string;
  stageLabel?: string;
  stageStatus?: HistoryStageStatus;
  confidence?: number;
  questionsCount?: number;
  issuesCount?: number;
  hasErrors?: boolean;
  sections?: HistorySectionEntry[];
  questions?: string[];
  toolName?: string;
  inputSummary?: string;
  outputSummary?: string;
  message?: string;
}

/**
 * Configuration for generation-agent capabilities.
 * Pass alongside normal chat props to enable planning & execution tracking
 * in the same chat thread.
 */
export interface GenerationModeConfig {
  status: GenerationStatus;
  stages: GenerationStage[];
  sectionStages: GenerationStage[];
  messageHistory: HistoryEntry[];
  agentTimer: number;
  s3Key: string | null;
  generationError: string | null;
  progressPct?: number;
  progressLabel?: string;
  isStartingGeneration?: boolean;
  isDownloading?: boolean;
  /** jobId — disables send when null/undefined */
  jobId?: number | null;
  onOpenQuestions?: () => void;
  onDownload?: () => void;
  onTryAgain?: () => void;
}

// ─── Generation sub-components ────────────────────────────────────────────────

function formatAgentTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

const STAGE_ICONS: Record<string, string> = {
  planning: "mdi:lightbulb-outline",
  building: "mdi:file-document-edit-outline",
  section_generation: "mdi:text-box-outline",
  consistency_review: "mdi:shield-check-outline",
  template_patching: "mdi:pencil-ruler",
  template_patch: "mdi:pencil-ruler",
};

const TOOL_ICON_MAP_GEN: Record<string, string> = {
  search_knowledge_base: "mdi:magnify",
  validate_section_quality: "mdi:shield-check-outline",
};

function HistoryRow({
  entry,
  onOpenQuestions,
}: {
  entry: HistoryEntry;
  onOpenQuestions?: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  if (entry.kind === "started") {
    return (
      <div className="flex items-center gap-2 py-1.5">
        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center">
          <Icon icon="mdi:play-circle-outline" color="#3b82f6" width="12" height="12" />
        </span>
        <span className="text-xs text-gray-600">Generation started</span>
        <span className="ml-auto text-[10px] text-gray-400 tabular-nums">{entry.timestamp}</span>
      </div>
    );
  }

  if (entry.kind === "stage") {
    const isRunning = entry.stageStatus === "in_progress";
    const elapsed =
      !isRunning && entry.completedMs
        ? (() => {
            const ms = entry.completedMs - entry.startedMs;
            const s = Math.round(ms / 1000);
            return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;
          })()
        : null;

    const sections = entry.sections ?? [];
    const completedSections = sections.filter((s) => s.status !== "in_progress");
    const needsInput = entry.stage === "planning" && (entry.questionsCount ?? 0) > 0 && !isRunning;
    const hasIssues = entry.stage === "consistency_review" && (entry.issuesCount ?? 0) > 0 && !isRunning;
    const canExpand = needsInput || hasIssues || sections.length > 0;

    const statusIcon = isRunning ? (
      <span className="animate-spin inline-flex">
        <Icon icon={STAGE_ICONS[entry.stage ?? ""] ?? "mdi:cog-outline"} color="#3b82f6" width="12" height="12" />
      </span>
    ) : entry.stageStatus === "completed" ? (
      <Icon icon="mdi:check" color="#16a34a" width="12" height="12" />
    ) : entry.stageStatus === "warning" ? (
      <Icon icon="mdi:alert" color="#d97706" width="12" height="12" />
    ) : (
      <Icon icon="mdi:close" color="#ef4444" width="12" height="12" />
    );

    const textColor = isRunning ? "text-blue-700" : entry.stageStatus === "completed" ? "text-gray-700" : entry.stageStatus === "warning" ? "text-amber-700" : "text-red-700";
    const iconBg = isRunning ? "bg-blue-100" : entry.stageStatus === "completed" ? "bg-green-100" : entry.stageStatus === "warning" ? "bg-amber-100" : "bg-red-100";
    const cardStyle = isRunning ? "bg-blue-50 border-blue-100" : entry.stageStatus === "completed" ? "bg-gray-50 border-gray-200" : entry.stageStatus === "warning" ? "bg-amber-50 border-amber-200" : "bg-red-50 border-red-200";

    const summaryLabel = isRunning
      ? `${entry.stageLabel ?? entry.stage}\u2026`
      : needsInput
      ? `${entry.stageLabel} \u2014 ${entry.questionsCount} question${entry.questionsCount !== 1 ? "s" : ""} need input`
      : hasIssues
      ? `${entry.stageLabel} \u2014 ${entry.issuesCount} issue${entry.issuesCount !== 1 ? "s" : ""} found`
      : sections.length > 0
      ? `${entry.stageLabel} \u2014 ${completedSections.length}/${sections.length} sections`
      : `${entry.stageLabel ?? entry.stage}`;

    return (
      <div className={`rounded-lg border ${cardStyle} overflow-hidden`}>
        <button
          className={`flex items-center gap-2 w-full text-left px-3 py-2 ${canExpand ? "cursor-pointer hover:bg-black/5" : "cursor-default"}`}
          onClick={() => canExpand && setExpanded((v) => !v)}
          disabled={!canExpand}
        >
          <span className={`flex-shrink-0 w-5 h-5 rounded-full ${iconBg} flex items-center justify-center`}>
            {statusIcon}
          </span>
          <span className={`text-xs font-medium flex-1 ${textColor}`}>{summaryLabel}</span>
          {typeof entry.confidence === "number" && !isRunning && (
            <span className="text-[10px] text-gray-400 mr-1">{Math.round(entry.confidence * 100)}% conf.</span>
          )}
          {elapsed ? (
            <span className="text-[10px] text-gray-400 tabular-nums">{elapsed}</span>
          ) : (
            <span className="text-[10px] text-gray-400 tabular-nums">{entry.timestamp}</span>
          )}
          {canExpand && (
            <Icon icon={expanded ? "mdi:chevron-up" : "mdi:chevron-down"} color="#9ca3af" width="12" height="12" className="flex-shrink-0 ml-0.5" />
          )}
        </button>
        {expanded && (
          <div className="border-t border-inherit px-3 py-2 space-y-1.5">
            {needsInput && (
              <div className="space-y-1">
                <p className="text-xs text-amber-700">The AI needs clarification before continuing.</p>
                {onOpenQuestions && (
                  <button
                    onClick={onOpenQuestions}
                    className="flex items-center gap-1.5 text-xs font-medium text-white bg-amber-500 hover:bg-amber-600 px-3 py-1.5 rounded-full transition-colors"
                  >
                    <Icon icon="mdi:comment-question-outline" width="12" height="12" />
                    Answer {entry.questionsCount} question{entry.questionsCount !== 1 ? "s" : ""}
                  </button>
                )}
              </div>
            )}
            {hasIssues && (
              <p className="text-xs text-orange-700">
                {entry.issuesCount} consistency issue{entry.issuesCount !== 1 ? "s were" : " was"} detected.
                The agent will attempt to resolve them automatically.
              </p>
            )}
            {sections.length > 0 && (
              <div className="space-y-0.5">
                {sections.map((section: HistorySectionEntry) => (
                  <div key={section.name} className="flex items-center gap-2 py-0.5">
                    <span className="flex-shrink-0 w-4 h-4 flex items-center justify-center">
                      {section.status === "in_progress" ? (
                        <span className="animate-spin inline-flex"><Icon icon="mdi:loading" color="#3b82f6" width="11" height="11" /></span>
                      ) : section.status === "completed" ? (
                        <Icon icon="mdi:check" color="#16a34a" width="11" height="11" />
                      ) : section.status === "warning" ? (
                        <Icon icon="mdi:alert" color="#d97706" width="11" height="11" />
                      ) : (
                        <Icon icon="mdi:close" color="#ef4444" width="11" height="11" />
                      )}
                    </span>
                    <span className={`text-xs flex-1 truncate ${section.status === "in_progress" ? "text-blue-600" : "text-gray-600"}`} title={section.name}>
                      {section.name}
                    </span>
                    {typeof section.confidence === "number" && (
                      <span className="text-[10px] text-gray-400">{Math.round(section.confidence * 100)}%</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  if (entry.kind === "questions") {
    const count = entry.questions?.length ?? 0;
    return (
      <div className="py-1.5">
        <button className="flex items-center gap-2 w-full text-left" onClick={() => setExpanded((v) => !v)}>
          <span className="flex-shrink-0 w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center">
            <Icon icon="mdi:comment-question-outline" color="#d97706" width="12" height="12" />
          </span>
          <span className="text-xs text-amber-700 font-medium flex-1">
            Agent needs your input ({count} question{count !== 1 ? "s" : ""})
          </span>
          <span className="text-[10px] text-gray-400 tabular-nums">{entry.timestamp}</span>
          <Icon icon={expanded ? "mdi:chevron-up" : "mdi:chevron-down"} color="#9ca3af" width="12" height="12" className="flex-shrink-0 ml-0.5" />
        </button>
        {expanded && (
          <div className="mt-1.5 ml-7 space-y-1.5">
            {entry.questions?.map((q, i) => (
              <div key={i} className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-2">
                <span className="text-xs text-gray-400 font-mono mr-1">Q{i + 1}.</span>
                <span className="text-xs text-gray-700">{q}</span>
              </div>
            ))}
            {onOpenQuestions && (
              <button onClick={onOpenQuestions} className="flex items-center gap-1.5 text-xs font-medium text-white bg-amber-500 hover:bg-amber-600 px-3 py-1.5 rounded-full transition-colors mt-1">
                <Icon icon="mdi:pencil-outline" width="12" height="12" />
                Answer questions
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  if (entry.kind === "tool_call") {
    return (
      <div className="flex items-start gap-2 py-1">
        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center mt-0.5">
          <Icon icon={TOOL_ICON_MAP_GEN[entry.toolName ?? ""] ?? "mdi:wrench-outline"} color="#6b7280" width="11" height="11" />
        </span>
        <div className="flex-1 min-w-0">
          <span className="text-xs font-medium text-gray-700">{entry.toolName}</span>
          {entry.inputSummary && <span className="text-xs text-gray-500"> — &ldquo;{entry.inputSummary}&rdquo;</span>}
          {entry.outputSummary && <span className="text-xs text-green-600"> → {entry.outputSummary}</span>}
        </div>
        <span className="text-[10px] text-gray-400 tabular-nums flex-shrink-0 mt-0.5">{entry.timestamp}</span>
      </div>
    );
  }

  if (entry.kind === "error") {
    return (
      <div className="flex items-start gap-2 py-1.5">
        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-red-100 flex items-center justify-center mt-0.5">
          <Icon icon="mdi:close-circle-outline" color="#ef4444" width="12" height="12" />
        </span>
        <span className="text-xs text-red-600 flex-1">{entry.message}</span>
        <span className="text-[10px] text-gray-400 tabular-nums flex-shrink-0 mt-0.5">{entry.timestamp}</span>
      </div>
    );
  }

  if (entry.kind === "complete") {
    return (
      <div className="flex items-center gap-2 py-1.5">
        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
          <Icon icon="mdi:check-all" color="#16a34a" width="12" height="12" />
        </span>
        <span className="text-xs text-green-700 font-medium flex-1">{entry.message ?? "Generation complete"}</span>
        <span className="text-[10px] text-gray-400 tabular-nums">{entry.timestamp}</span>
      </div>
    );
  }

  return null;
}

function CollapsibleSection({
  label,
  defaultOpen = false,
  children,
}: {
  label: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button className="flex items-center gap-1 w-full text-left py-0.5" onClick={() => setOpen((v) => !v)}>
        <span className="text-[10px] font-bold text-gray-400 tracking-widest uppercase flex-1">{label}</span>
        <Icon icon={open ? "mdi:chevron-up" : "mdi:chevron-down"} color="#9ca3af" width="12" height="12" className="flex-shrink-0" />
      </button>
      {open && <div className="mt-1">{children}</div>}
    </div>
  );
}

function StageRow({ stage }: { stage: GenerationStage }) {
  return (
    <div className="flex items-center gap-2 py-1">
      {stage.status === "completed" && <Icon icon="mdi:check-circle" color="#22c55e" width="14" height="14" className="flex-shrink-0" />}
      {stage.status === "warning" && <Icon icon="mdi:alert-circle" color="#f59e0b" width="14" height="14" className="flex-shrink-0" />}
      {stage.status === "failed" && <Icon icon="mdi:close-circle" color="#ef4444" width="14" height="14" className="flex-shrink-0" />}
      {stage.status === "in_progress" && <span className="animate-spin inline-flex flex-shrink-0"><Icon icon="mdi:loading" color="#3b82f6" width="14" height="14" /></span>}
      {stage.status === "pending" && <Icon icon="mdi:circle-outline" color="#d1d5db" width="14" height="14" className="flex-shrink-0" />}
      <span className={`text-xs flex-1 ${stage.status === "pending" ? "text-gray-400" : "text-gray-700"}`}>{stage.label}</span>
      {stage.status !== "pending" && typeof stage.confidence === "number" && (
        <span className="text-[10px] text-gray-400">{Math.round(stage.confidence * 100)}%</span>
      )}
      {stage.key === "consistency_review" && (stage.issuesCount ?? 0) > 0 && (
        <span className="text-[10px] text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded-full">{stage.issuesCount} issue{stage.issuesCount !== 1 ? "s" : ""}</span>
      )}
      {stage.key === "planning" && (stage.issuesCount ?? 0) > 0 && (
        <span className="text-[10px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">{stage.issuesCount} Q{stage.issuesCount !== 1 ? "s" : ""}</span>
      )}
    </div>
  );
}

function SectionRow({ section }: { section: GenerationStage }) {
  return (
    <div className="flex items-center gap-2 py-0.5">
      {section.status === "completed" && <Icon icon="mdi:check-circle" color="#22c55e" width="12" height="12" className="flex-shrink-0" />}
      {section.status === "warning" && <Icon icon="mdi:alert-circle" color="#f59e0b" width="12" height="12" className="flex-shrink-0" />}
      {section.status === "failed" && <Icon icon="mdi:close-circle" color="#ef4444" width="12" height="12" className="flex-shrink-0" />}
      {section.status === "in_progress" && <span className="animate-spin inline-flex flex-shrink-0"><Icon icon="mdi:loading" color="#3b82f6" width="12" height="12" /></span>}
      {section.status === "pending" && <Icon icon="mdi:circle-outline" color="#d1d5db" width="12" height="12" className="flex-shrink-0" />}
      <div className="flex-1 min-w-0">
        <span className={`text-xs truncate ${section.status === "pending" ? "text-gray-400" : "text-gray-600"}`}>{section.label}</span>
        {section.uncertainFields && section.uncertainFields.length > 0 && (
          <span className="ml-1.5 text-[10px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full cursor-help" title={section.uncertainFields.join(", ")}>
            ⚠ {section.uncertainFields.length}
          </span>
        )}
      </div>
    </div>
  );
}

// ─── ChatBox ──────────────────────────────────────────────────────────────────

type LayoutMode = "both" | "chatOnly" | "approvalOnly" | "resultsOnly";

interface ChatBoxProps {
  // ── Normal chat props ──────────────────────────────────────────────────────
  messages: Message[];
  query: string;
  setQuery: (value: string) => void;
  onSendMessage: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  sending?: boolean;
  loading?: boolean;
  isAuthenticated?: boolean;
  user?: { name?: string; image?: string | null } | null;
  title?: string;
  inputDisabled?: boolean;
  inputPlaceholder?: string;
  // Layout / mobile (rw page specific — optional so gd page doesn't need them)
  setMobileMenuOpen?: (value: boolean) => void;
  onOpenMobileMenu?: () => void;
  isNarrowMobile?: boolean;
  mobileActiveSection?: "chat" | "approval";
  onSwitchToApproval?: () => void;
  showApprovalContent?: () => void;
  onExpand?: () => void;
  onShowBoth?: () => void;
  layoutMode?: LayoutMode;
  // Drag & drop resource attachments
  attachedResources?: ResourceItem[];
  onDropResource?: (item: ResourceItem) => void;
  onRemoveResource?: (id: number, resourceType: "datahub" | "kb") => void;

  // ── Generation-agent props (optional — enable planning & execution UI) ─────
  /**
   * When provided, generation progress events (stages, history, completion)
   * are rendered inline in the same thread as normal chat messages.
   * Normal chat still works simultaneously — both live in one unified view.
   */
  generationMode?: GenerationModeConfig;
  /** Close / collapse the panel (shows × in header when provided). */
  onClose?: () => void;
}

export default function ChatBox({
  messages,
  query,
  setQuery,
  onSendMessage,
  onSubmit,
  sending = false,
  loading = false,
  isAuthenticated,
  user,
  title = "",
  inputDisabled,
  inputPlaceholder,
  setMobileMenuOpen,
  onOpenMobileMenu,
  isNarrowMobile = false,
  mobileActiveSection = "chat",
  onSwitchToApproval,
  showApprovalContent,
  onExpand,
  onShowBoth,
  layoutMode = "both",
  attachedResources = [],
  onDropResource,
  onRemoveResource,
  generationMode,
  onClose,
}: ChatBoxProps) {
  const contentEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const dragCounterRef = useRef(0);

  const handleFollowUpClick = useCallback(
    (question: string) => { setQuery(question); },
    [setQuery]
  );

  // Scroll to bottom whenever either message list grows
  useEffect(() => {
    const id = setTimeout(() => {
      contentEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 100);
    return () => clearTimeout(id);
  }, [messages.length, generationMode?.messageHistory.length, sending]);

  // Initial scroll (instant)
  useEffect(() => {
    if (messages.length > 0 || (generationMode?.messageHistory.length ?? 0) > 0) {
      const id = setTimeout(() => {
        contentEndRef.current?.scrollIntoView({ behavior: "auto", block: "end" });
      }, 200);
      return () => clearTimeout(id);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Drag handlers (only meaningful in normal chat context)
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounterRef.current += 1;
    if (e.dataTransfer.types.includes("application/resource-item")) setIsDragOver(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounterRef.current -= 1;
    if (dragCounterRef.current === 0) setIsDragOver(false);
  };
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.types.includes("application/resource-item")) e.dataTransfer.dropEffect = "copy";
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounterRef.current = 0;
    setIsDragOver(false);
    const raw = e.dataTransfer.getData("application/resource-item");
    if (!raw) return;
    try { onDropResource?.(JSON.parse(raw) as ResourceItem); } catch { /* ignore */ }
  };

  // ── Derived values ─────────────────────────────────────────────────────────

  const gm = generationMode;
  const hasGenerationActivity = !!gm && (
    gm.status !== "idle" || gm.messageHistory.length > 0
  );

  const showStages = !!gm && (
    gm.status === "running" ||
    gm.status === "awaiting_user" ||
    gm.status === "complete" ||
    gm.status === "error"
  );

  const activeSectionStages = gm?.sectionStages.filter((s) => s.status !== "pending") ?? [];

  // Input send-disabled logic: in generation mode also block when no jobId
  const isInputDisabled =
    inputDisabled !== undefined
      ? inputDisabled
      : gm
      ? (!query.trim() || gm.jobId == null)
      : sending || loading;

  const derivedPlaceholder =
    inputPlaceholder ??
    (gm
      ? "Ask the agent a question..."
      : loading
      ? "Loading..."
      : sending
      ? "Waiting for reply..."
      : attachedResources.length > 0
      ? "Ask anything..."
      : "Ask anything... (drag files from Data Hub)");

  const isEmptyState =
    messages.length === 0 && !hasGenerationActivity;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div
      className={`relative flex-1 flex flex-col h-full transition-colors duration-150 ${isDragOver ? "ring-2 ring-inset ring-blue-400 bg-blue-50/30" : ""}`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* ── Progress bar (generation mode) ── */}
      {gm && (
        <div
          className="h-0.5 bg-blue-500 transition-all duration-700 flex-shrink-0"
          style={{ width: `${gm.progressPct ?? 0}%` }}
        />
      )}

      {/* ── Mobile header (rw-page layout only) ── */}
      {setMobileMenuOpen && (
        <div className="lg:hidden flex items-center justify-between gap-2 p-3 pb-4 bg-white border-b">
          <button
            onClick={() => (onOpenMobileMenu ? onOpenMobileMenu() : setMobileMenuOpen(true))}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            aria-label="Open menu"
          >
            <MenuOutlined className="text-xl" />
          </button>
          {isNarrowMobile && onSwitchToApproval ? (
            <button
              onClick={onSwitchToApproval}
              className="min-w-0 py-2 px-3 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg border border-gray-200"
            >
              Approval Workflow
            </button>
          ) : (
            <div className="w-10 flex-shrink-0" />
          )}
        </div>
      )}

      {/* ── Header ── */}
      <div
        className={`h-[65px] p-3 ${layoutMode === "chatOnly" ? "pt-[13px]" : ""} border-b bg-white flex-shrink-0`}
      >
        <div className="flex items-center justify-between h-full">
          {/* Left: title + status badge */}
          <div className="flex items-center gap-2 min-w-0">
            {gm && (
              <Icon icon="ph:robot-light" color="#1677ff" width="18" height="18" className="flex-shrink-0" />
            )}
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-gray-900 truncate">
                {gm ? "KScribe Agent" : "KScribe"}
              </h3>
              {title && !gm && (
                <p className="text-xs text-gray-500 truncate">{title}</p>
              )}
            </div>
            {/* Generation status badge */}
            {gm?.status === "complete" && (
              <span className="flex-shrink-0 text-xs font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-600">Done</span>
            )}
            {gm?.status === "error" && (
              <span className="flex-shrink-0 text-xs font-medium px-2 py-0.5 rounded-full bg-red-100 text-red-600">Failed</span>
            )}
            {gm?.status === "awaiting_user" && (
              <span className="flex-shrink-0 text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-600 animate-pulse">Input needed</span>
            )}
            {(gm?.status === "starting" || gm?.status === "running") && (
              <span className="flex-shrink-0 text-xs font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-600">Working…</span>
            )}
          </div>

          {/* Right: timer / layout controls / close */}
          <div className="flex items-center gap-1 flex-shrink-0">
            {gm && (
              <span className="text-gray-400 text-xs font-mono tabular-nums mr-1">
                {formatAgentTime(gm.agentTimer)}
              </span>
            )}
            {/* Normal-chat layout buttons (rw page) */}
            {!gm && layoutMode === "both" && (
              <button onClick={onExpand} className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg" title="Expand Chat">
                <ExpandOutlined className="text-sm" />
              </button>
            )}
            {!gm && layoutMode === "chatOnly" && (
              <button onClick={onShowBoth} className="hidden lg:flex p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors" title="Show other content">
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M13 4l-6 6 6 6" /></svg>
              </button>
            )}
            {!gm && (layoutMode === "approvalOnly" || layoutMode === "resultsOnly") && (
              <button onClick={onShowBoth} className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md" title="Restore split view">
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M7 4l6 6-6 6" /></svg>
              </button>
            )}
            {/* Close button (generation panel) */}
            {onClose && (
              <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors rounded-md hover:bg-gray-100">
                <CloseOutlined style={{ fontSize: 12 }} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Unified content area ── */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 space-y-3 bg-white min-w-0"
      >
        {/* Empty state */}
        {isEmptyState && (
          <div className="text-center py-8">
            <RobotOutlined className="text-3xl text-gray-300 mb-3" />
            <p className="text-sm text-gray-500 mb-1">No messages yet</p>
            <p className="text-xs text-gray-400">
              {gm ? "Generation will begin shortly…" : "Ask anything about the protocol"}
            </p>
          </div>
        )}

        {/* ── Generation: starting spinner ── */}
        {gm?.status === "starting" && (
          <div className="flex items-center gap-2 text-blue-600">
            <span className="animate-spin inline-flex">
              <Icon icon="mdi:loading" width="16" height="16" />
            </span>
            <span className="text-xs">Starting generation…</span>
          </div>
        )}

        {/* ── Generation: history entries (inline in the thread) ── */}
        {gm && gm.messageHistory.length > 0 && (
          <div className="space-y-0.5">
            {gm.messageHistory.map((entry) => (
              <HistoryRow key={entry.id} entry={entry} onOpenQuestions={gm.onOpenQuestions} />
            ))}
          </div>
        )}

        {/* ── Generation: progress label fallback ── */}
        {gm && gm.progressLabel && gm.status !== "complete" && gm.status !== "error" && gm.messageHistory.length === 0 && (
          <p className="text-xs text-gray-500 italic">{gm.progressLabel}</p>
        )}

        {/* ── Normal chat messages (always rendered when present) ── */}
        {messages.length > 0 && (
          <>
            {messages.map((msg: Message) => (
              <MessageItem
                key={msg.id}
                message={msg}
                isAuthenticated={isAuthenticated}
                user={user}
                compact={true}
                onFollowUpClick={handleFollowUpClick}
              />
            ))}
          </>
        )}

        {/* ── Generation: stage overview (collapsible, below messages) ── */}
        {showStages && (
          <CollapsibleSection
            label={`Stages${activeSectionStages.length > 0 ? ` · ${activeSectionStages.length} sections` : ""}`}
            defaultOpen={gm!.status !== "complete"}
          >
            <div className="space-y-0.5">
              {gm!.stages.map((stage) => <StageRow key={stage.key} stage={stage} />)}
              {activeSectionStages.length > 0 && (
                <div className="ml-5 mt-1 space-y-0.5 border-l-2 border-gray-100 pl-3">
                  {activeSectionStages.map((s) => <SectionRow key={s.key} section={s} />)}
                </div>
              )}
            </div>
          </CollapsibleSection>
        )}

        {/* ── Generation: success card ── */}
        {gm?.status === "complete" && (
          <div className="border border-green-200 bg-green-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Icon icon="mdi:file-document-check-outline" color="#16a34a" width="18" height="18" />
              <span className="font-semibold text-green-800 text-sm">Document Ready</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-4">
              <Icon icon="mdi:clock-outline" color="#6b7280" width="13" height="13" />
              Completed in {formatAgentTime(gm.agentTimer)}
            </div>
            {gm.s3Key ? (
              <div className="flex flex-col gap-2">
                <button
                  className="flex items-center justify-center gap-1.5 w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3 py-2 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={gm.onDownload}
                  disabled={gm.isDownloading}
                >
                  {gm.isDownloading
                    ? <><span className="animate-spin inline-flex"><Icon icon="mdi:loading" width="13" height="13" /></span> Downloading…</>
                    : <><Icon icon="mdi:download" width="13" height="13" /> Download Document</>}
                </button>
                <button
                  className="w-full text-xs font-medium text-gray-600 hover:text-gray-900 px-3 py-1.5 rounded-full border border-gray-300 hover:border-gray-400 transition-colors"
                  onClick={onClose}
                >
                  Close
                </button>
              </div>
            ) : (
              <p className="text-xs text-gray-500 italic">ℹ No changes were applied — original document was kept unchanged.</p>
            )}
          </div>
        )}

        {/* ── Generation: error card ── */}
        {gm?.status === "error" && (
          <div className="border border-red-200 bg-red-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Icon icon="mdi:close-circle-outline" color="#ef4444" width="18" height="18" />
              <span className="font-semibold text-red-800 text-sm">Generation Failed</span>
            </div>
            {gm.generationError && <p className="text-xs text-red-700 mb-2">{gm.generationError}</p>}
            {gm.jobId != null && <p className="text-xs text-gray-500 mb-3">Job #{gm.jobId}</p>}
            <div className="flex items-center gap-2">
              <button
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3 py-1.5 rounded-full transition-colors"
                onClick={gm.onTryAgain}
              >
                <Icon icon="mdi:refresh" width="13" height="13" /> Try Again
              </button>
              <button
                className="text-xs font-medium text-gray-600 hover:text-gray-900 px-3 py-1.5 rounded-full border border-gray-300 hover:border-gray-400 transition-colors"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* ── Generation: awaiting-user CTA ── */}
        {gm?.status === "awaiting_user" &&
          gm.messageHistory.every((e) => e.kind !== "questions") &&
          gm.onOpenQuestions && (
            <div className="border border-amber-200 bg-amber-50 rounded-lg p-3 flex items-center gap-3">
              <Icon icon="mdi:comment-question-outline" color="#d97706" width="18" height="18" className="flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-amber-800">Waiting for your input</p>
                <p className="text-xs text-amber-600">The agent has questions before proceeding.</p>
              </div>
              <button
                onClick={gm.onOpenQuestions}
                className="flex-shrink-0 flex items-center gap-1 text-xs font-medium text-white bg-amber-500 hover:bg-amber-600 px-2.5 py-1.5 rounded-full transition-colors"
              >
                Answer
              </button>
            </div>
          )}

        {/* Scroll anchor */}
        <div ref={contentEndRef} />
      </div>

      {/* ── Drag overlay (normal chat) ── */}
      {isDragOver && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10">
          <div className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 opacity-90">
            <PaperClipOutlined />
            Drop to attach resource
          </div>
        </div>
      )}

      {/* ── Input area ── */}
      <div className="p-4 border-t border-gray-200 bg-white flex-shrink-0">
        {/* Resource attachment chips (normal chat only) */}
        {!gm && attachedResources.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {attachedResources.map((resource) => (
              <span
                key={`${resource.resourceType}-${resource.id}`}
                className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 bg-blue-50 border border-blue-200 rounded-md text-xs text-blue-700 max-w-[160px] group"
              >
                <PaperClipOutlined className="flex-shrink-0 text-[10px]" />
                <span className="truncate">{resource.title}</span>
                <button
                  type="button"
                  onClick={() => onRemoveResource?.(resource.id, resource.resourceType)}
                  className="flex-shrink-0 ml-0.5 p-0.5 rounded hover:bg-blue-200 text-blue-500 hover:text-blue-700 transition-colors"
                  title="Remove attachment"
                >
                  <CloseOutlined className="text-[9px]" />
                </button>
              </span>
            ))}
          </div>
        )}

        <form onSubmit={onSubmit}>
          <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={inputDisabled !== undefined ? inputDisabled : (sending || loading)}
              placeholder={derivedPlaceholder}
              className="flex-1 bg-transparent border-none outline-none text-sm placeholder-gray-400 px-2 py-1"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (!isInputDisabled) onSendMessage();
                }
              }}
            />
            <button
              type="submit"
              disabled={isInputDisabled}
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
  );
}
