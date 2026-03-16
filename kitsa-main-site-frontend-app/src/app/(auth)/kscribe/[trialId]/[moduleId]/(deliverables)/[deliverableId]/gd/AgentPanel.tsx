"use client";

import React, { useEffect, useRef, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";

import {
  TOOL_ICON_MAP,
  type ActivityItem,
  type GenerationStage,
  type GenerationStatus,
  type HistoryEntry,
  type HistorySectionEntry,
} from "./_types";

// ─── Helpers ──────────────────────────────────────────────────────────────────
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

// ─── HistoryRow ───────────────────────────────────────────────────────────────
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

    const textColor = isRunning
      ? "text-blue-700"
      : entry.stageStatus === "completed"
      ? "text-gray-700"
      : entry.stageStatus === "warning"
      ? "text-amber-700"
      : "text-red-700";
    const iconBg = isRunning
      ? "bg-blue-100"
      : entry.stageStatus === "completed"
      ? "bg-green-100"
      : entry.stageStatus === "warning"
      ? "bg-amber-100"
      : "bg-red-100";
    const cardStyle = isRunning
      ? "bg-blue-50 border-blue-100"
      : entry.stageStatus === "completed"
      ? "bg-gray-50 border-gray-200"
      : entry.stageStatus === "warning"
      ? "bg-amber-50 border-amber-200"
      : "bg-red-50 border-red-200";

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
          className={`flex items-center gap-2 w-full text-left px-3 py-2 ${
            canExpand ? "cursor-pointer hover:bg-black/5" : "cursor-default"
          }`}
          onClick={() => canExpand && setExpanded((v) => !v)}
          disabled={!canExpand}
        >
          <span
            className={`flex-shrink-0 w-5 h-5 rounded-full ${iconBg} flex items-center justify-center`}
          >
            {statusIcon}
          </span>
          <span className={`text-xs font-medium flex-1 ${textColor}`}>{summaryLabel}</span>
          {typeof entry.confidence === "number" && !isRunning && (
            <span className="text-[10px] text-gray-400 mr-1">
              {Math.round(entry.confidence * 100)}% conf.
            </span>
          )}
          {elapsed ? (
            <span className="text-[10px] text-gray-400 tabular-nums">{elapsed}</span>
          ) : (
            <span className="text-[10px] text-gray-400 tabular-nums">{entry.timestamp}</span>
          )}
          {canExpand && (
            <Icon
              icon={expanded ? "mdi:chevron-up" : "mdi:chevron-down"}
              color="#9ca3af"
              width="12"
              height="12"
              className="flex-shrink-0 ml-0.5"
            />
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
                {entry.issuesCount} consistency issue
                {entry.issuesCount !== 1 ? "s were" : " was"} detected. The agent will attempt to
                resolve them automatically.
              </p>
            )}
            {sections.length > 0 && (
              <div className="space-y-0.5">
                {sections.map((section: HistorySectionEntry) => (
                  <div key={section.name} className="flex items-center gap-2 py-0.5">
                    <span className="flex-shrink-0 w-4 h-4 flex items-center justify-center">
                      {section.status === "in_progress" ? (
                        <span className="animate-spin inline-flex">
                          <Icon icon="mdi:loading" color="#3b82f6" width="11" height="11" />
                        </span>
                      ) : section.status === "completed" ? (
                        <Icon icon="mdi:check" color="#16a34a" width="11" height="11" />
                      ) : section.status === "warning" ? (
                        <Icon icon="mdi:alert" color="#d97706" width="11" height="11" />
                      ) : (
                        <Icon icon="mdi:close" color="#ef4444" width="11" height="11" />
                      )}
                    </span>
                    <span
                      className={`text-xs flex-1 truncate ${
                        section.status === "in_progress" ? "text-blue-600" : "text-gray-600"
                      }`}
                      title={section.name}
                    >
                      {section.name}
                    </span>
                    {typeof section.confidence === "number" && (
                      <span className="text-[10px] text-gray-400">
                        {Math.round(section.confidence * 100)}%
                      </span>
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
          <Icon icon={TOOL_ICON_MAP[entry.toolName ?? ""] ?? "mdi:wrench-outline"} color="#6b7280" width="11" height="11" />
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

// ─── Collapsible section ───────────────────────────────────────────────────────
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

// ─── Stage row ────────────────────────────────────────────────────────────────
function StageRow({ stage }: { stage: GenerationStage }) {
  return (
    <div className="flex items-center gap-2 py-1">
      {stage.status === "completed" && <Icon icon="mdi:check-circle" color="#22c55e" width="14" height="14" className="flex-shrink-0" />}
      {stage.status === "warning" && <Icon icon="mdi:alert-circle" color="#f59e0b" width="14" height="14" className="flex-shrink-0" />}
      {stage.status === "failed" && <Icon icon="mdi:close-circle" color="#ef4444" width="14" height="14" className="flex-shrink-0" />}
      {stage.status === "in_progress" && (
        <span className="animate-spin inline-flex flex-shrink-0">
          <Icon icon="mdi:loading" color="#3b82f6" width="14" height="14" />
        </span>
      )}
      {stage.status === "pending" && <Icon icon="mdi:circle-outline" color="#d1d5db" width="14" height="14" className="flex-shrink-0" />}
      <span className={`text-xs flex-1 ${stage.status === "pending" ? "text-gray-400" : "text-gray-700"}`}>{stage.label}</span>
      {stage.status !== "pending" && typeof stage.confidence === "number" && (
        <span className="text-[10px] text-gray-400">{Math.round(stage.confidence * 100)}%</span>
      )}
      {stage.key === "consistency_review" && (stage.issuesCount ?? 0) > 0 && (
        <span className="text-[10px] text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded-full">
          {stage.issuesCount} issue{stage.issuesCount !== 1 ? "s" : ""}
        </span>
      )}
      {stage.key === "planning" && (stage.issuesCount ?? 0) > 0 && (
        <span className="text-[10px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">
          {stage.issuesCount} Q{stage.issuesCount !== 1 ? "s" : ""}
        </span>
      )}
    </div>
  );
}

// ─── Section sub-row ──────────────────────────────────────────────────────────
function SectionRow({ section }: { section: GenerationStage }) {
  return (
    <div className="flex items-center gap-2 py-0.5">
      {section.status === "completed" && <Icon icon="mdi:check-circle" color="#22c55e" width="12" height="12" className="flex-shrink-0" />}
      {section.status === "warning" && <Icon icon="mdi:alert-circle" color="#f59e0b" width="12" height="12" className="flex-shrink-0" />}
      {section.status === "failed" && <Icon icon="mdi:close-circle" color="#ef4444" width="12" height="12" className="flex-shrink-0" />}
      {section.status === "in_progress" && (
        <span className="animate-spin inline-flex flex-shrink-0">
          <Icon icon="mdi:loading" color="#3b82f6" width="12" height="12" />
        </span>
      )}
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

// ─── AgentPanel props ─────────────────────────────────────────────────────────
export interface AgentPanelProps {
  generationStatus: GenerationStatus;
  jobId: number | null;
  progressPct: number;
  progressLabel: string;
  stages: GenerationStage[];
  sectionStages: GenerationStage[];
  activityFeed: ActivityItem[];
  messageHistory: HistoryEntry[];
  s3Key: string | null;
  generationError: string | null;
  agentTimer: number;
  chatInput: string;
  isDownloading: boolean;
  onClose: () => void;
  onDownload: () => void;
  onTryAgain: () => void;
  onChatChange: (value: string) => void;
  onChatSend: () => void;
  onOpenQuestions?: () => void;
}

// ─── AgentPanel ───────────────────────────────────────────────────────────────
export function AgentPanel({
  generationStatus,
  jobId,
  progressPct,
  progressLabel,
  stages,
  sectionStages,
  activityFeed,
  messageHistory,
  s3Key,
  generationError,
  agentTimer,
  chatInput,
  isDownloading,
  onClose,
  onDownload,
  onTryAgain,
  onChatChange,
  onChatSend,
  onOpenQuestions,
}: AgentPanelProps) {
  const historyEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    historyEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messageHistory.length]);

  const showStages =
    generationStatus === "running" ||
    generationStatus === "awaiting_user" ||
    generationStatus === "complete" ||
    generationStatus === "error";

  const activeSectionStages = sectionStages.filter((s) => s.status !== "pending");

  return (
    <>
      {/* Backdrop — mobile/tablet only */}
      <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={onClose} />

      <div className="fixed left-2 right-2 top-16 bottom-2 z-50 lg:sticky lg:top-4 lg:left-auto lg:right-auto lg:bottom-auto lg:z-auto lg:w-[380px] lg:shrink-0 lg:max-h-[calc(100vh-100px)] bg-white border border-gray-200 rounded-xl flex flex-col shadow-lg overflow-hidden">

        {/* Progress bar */}
        <div className="h-0.5 bg-blue-500 transition-all duration-700 flex-shrink-0" style={{ width: `${progressPct}%` }} />

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Icon icon="ph:robot-light" color="#1677ff" width="18" height="18" />
            <span className="font-semibold text-gray-900 text-sm">KScribe Agent</span>
            {generationStatus === "complete" && (
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-600">Done</span>
            )}
            {generationStatus === "error" && (
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-red-100 text-red-600">Failed</span>
            )}
            {generationStatus === "awaiting_user" && (
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-600 animate-pulse">Input needed</span>
            )}
            {(generationStatus === "starting" || generationStatus === "running") && (
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-600">Working…</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-xs font-mono tabular-nums">{formatAgentTime(agentTimer)}</span>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
              <CloseOutlined style={{ fontSize: 12 }} />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 min-h-0">

          {generationStatus === "starting" && (
            <div className="flex items-center gap-2 text-blue-600">
              <span className="animate-spin inline-flex">
                <Icon icon="mdi:loading" width="16" height="16" />
              </span>
              <span className="text-xs">Starting generation…</span>
            </div>
          )}

          {/* Message history */}
          {messageHistory.length > 0 && (
            <div className="space-y-0.5">
              {messageHistory.map((entry) => (
                <HistoryRow key={entry.id} entry={entry} onOpenQuestions={onOpenQuestions} />
              ))}
              <div ref={historyEndRef} />
            </div>
          )}

          {/* Progress label fallback */}
          {progressLabel && generationStatus !== "complete" && generationStatus !== "error" && messageHistory.length === 0 && (
            <p className="text-xs text-gray-500 italic">{progressLabel}</p>
          )}

          {/* Stage overview */}
          {showStages && (
            <CollapsibleSection
              label={`Stages${activeSectionStages.length > 0 ? ` · ${activeSectionStages.length} sections` : ""}`}
              defaultOpen={generationStatus !== "complete"}
            >
              <div className="space-y-0.5">
                {stages.map((stage) => <StageRow key={stage.key} stage={stage} />)}
                {activeSectionStages.length > 0 && (
                  <div className="ml-5 mt-1 space-y-0.5 border-l-2 border-gray-100 pl-3">
                    {activeSectionStages.map((s) => <SectionRow key={s.key} section={s} />)}
                  </div>
                )}
              </div>
            </CollapsibleSection>
          )}

          {/* Success card */}
          {generationStatus === "complete" && (
            <div className="border border-green-200 bg-green-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Icon icon="mdi:file-document-check-outline" color="#16a34a" width="18" height="18" />
                <span className="font-semibold text-green-800 text-sm">Document Ready</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-4">
                <Icon icon="mdi:clock-outline" color="#6b7280" width="13" height="13" />
                Completed in {formatAgentTime(agentTimer)}
              </div>
              {s3Key ? (
                <div className="flex flex-col gap-2">
                  <button
                    className="flex items-center justify-center gap-1.5 w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3 py-2 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={onDownload}
                    disabled={isDownloading}
                  >
                    {isDownloading ? (
                      <><span className="animate-spin inline-flex"><Icon icon="mdi:loading" width="13" height="13" /></span> Downloading…</>
                    ) : (
                      <><Icon icon="mdi:download" width="13" height="13" /> Download Document</>
                    )}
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

          {/* Error card */}
          {generationStatus === "error" && (
            <div className="border border-red-200 bg-red-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Icon icon="mdi:close-circle-outline" color="#ef4444" width="18" height="18" />
                <span className="font-semibold text-red-800 text-sm">Generation Failed</span>
              </div>
              {generationError && <p className="text-xs text-red-700 mb-2">{generationError}</p>}
              {jobId && <p className="text-xs text-gray-500 mb-3">Job #{jobId}</p>}
              <div className="flex items-center gap-2">
                <button
                  className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3 py-1.5 rounded-full transition-colors"
                  onClick={onTryAgain}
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

          {/* Awaiting user fallback CTA */}
          {generationStatus === "awaiting_user" &&
            messageHistory.every((e) => e.kind !== "questions") &&
            onOpenQuestions && (
              <div className="border border-amber-200 bg-amber-50 rounded-lg p-3 flex items-center gap-3">
                <Icon icon="mdi:comment-question-outline" color="#d97706" width="18" height="18" className="flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-amber-800">Waiting for your input</p>
                  <p className="text-xs text-amber-600">The agent has questions before proceeding.</p>
                </div>
                <button
                  onClick={onOpenQuestions}
                  className="flex-shrink-0 flex items-center gap-1 text-xs font-medium text-white bg-amber-500 hover:bg-amber-600 px-2.5 py-1.5 rounded-full transition-colors"
                >
                  Answer
                </button>
              </div>
            )}
        </div>

        {/* Chat input footer */}
        <div className="border-t border-gray-100 px-3 py-3 flex-shrink-0">
          <div className="flex items-center gap-2 bg-gray-50 rounded-full px-3 py-1.5 border border-gray-200 focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-200 transition-all">
            <input
              type="text"
              className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
              placeholder="Ask the agent a question..."
              value={chatInput}
              onChange={(e) => onChatChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  onChatSend();
                }
              }}
            />
            <button
              onClick={onChatSend}
              disabled={!chatInput.trim() || jobId === null}
              className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-full bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Icon icon="mdi:send" width="13" height="13" />
            </button>
          </div>        </div>
      </div>
    </>
  );
}