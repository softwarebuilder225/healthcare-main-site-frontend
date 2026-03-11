"use client";

import React from "react";
import { CloseOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";

import {
  TOOL_ICON_MAP,
  type ActivityItem,
  type GenerationStage,
  type GenerationStatus,
} from "./_types";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatAgentTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

// ─── Stage row ────────────────────────────────────────────────────────────────
function StageRow({ stage }: { stage: GenerationStage }) {
  return (
    <div className="flex items-center gap-2 py-1">
      {stage.status === "completed" && (
        <Icon icon="mdi:check-circle" color="#22c55e" width="16" height="16" className="flex-shrink-0" />
      )}
      {stage.status === "warning" && (
        <Icon icon="mdi:alert-circle" color="#f59e0b" width="16" height="16" className="flex-shrink-0" />
      )}
      {stage.status === "failed" && (
        <Icon icon="mdi:close-circle" color="#ef4444" width="16" height="16" className="flex-shrink-0" />
      )}
      {stage.status === "in_progress" && (
        <span className="animate-spin inline-flex flex-shrink-0">
          <Icon icon="mdi:loading" color="#3b82f6" width="16" height="16" />
        </span>
      )}
      {stage.status === "pending" && (
        <Icon icon="mdi:circle-outline" color="#d1d5db" width="16" height="16" className="flex-shrink-0" />
      )}
      <span className={`text-sm flex-1 ${stage.status === "pending" ? "text-gray-400" : "text-gray-800"}`}>
        {stage.label}
      </span>
      {stage.status !== "pending" && typeof stage.confidence === "number" && (
        <span className="text-xs text-gray-400">{Math.round(stage.confidence * 100)}% conf.</span>
      )}
      {stage.issuesCount != null && stage.issuesCount > 0 && (
        <span className="text-xs text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">
          ⚠ {stage.issuesCount} question{stage.issuesCount !== 1 ? "s" : ""}
        </span>
      )}
    </div>
  );
}

// ─── Section sub-row ──────────────────────────────────────────────────────────
function SectionRow({ section }: { section: GenerationStage }) {
  return (
    <div className="flex items-center gap-2 py-0.5">
      {section.status === "completed" && (
        <Icon icon="mdi:check-circle" color="#22c55e" width="14" height="14" className="mt-0.5 flex-shrink-0" />
      )}
      {section.status === "warning" && (
        <Icon icon="mdi:alert-circle" color="#f59e0b" width="14" height="14" className="mt-0.5 flex-shrink-0" />
      )}
      {section.status === "failed" && (
        <Icon icon="mdi:close-circle" color="#ef4444" width="14" height="14" className="mt-0.5 flex-shrink-0" />
      )}
      {section.status === "in_progress" && (
        <span className="animate-spin inline-flex flex-shrink-0 mt-0.5">
          <Icon icon="mdi:loading" color="#3b82f6" width="14" height="14" />
        </span>
      )}
      {section.status === "pending" && (
        <Icon icon="mdi:circle-outline" color="#d1d5db" width="14" height="14" className="mt-0.5 flex-shrink-0" />
      )}
      <div className="flex-1 min-w-0">
        <span className={`text-xs ${section.status === "pending" ? "text-gray-400" : "text-gray-700"}`}>
          {section.label}
        </span>
        {section.uncertainFields && section.uncertainFields.length > 0 && (
          <span
            className="ml-1.5 text-xs text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full cursor-help"
            title={section.uncertainFields.join(", ")}
          >
            ⚠ {section.uncertainFields.length} uncertain
          </span>
        )}
        {section.errorMsg && (
          <span className="ml-1.5 text-xs text-red-500">[failed]</span>
        )}
      </div>
    </div>
  );
}

// ─── Activity feed ────────────────────────────────────────────────────────────
function ActivityFeed({ items }: { items: ActivityItem[] }) {
  if (!items.length) return null;
  return (
    <div>
      <span className="text-xs font-bold text-gray-500 tracking-widest uppercase">Live Activity</span>
      <div className="mt-2 space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex gap-2 text-xs text-gray-600">
            <Icon
              icon={TOOL_ICON_MAP[item.toolName] || "mdi:wrench-outline"}
              color="#6b7280"
              width="13"
              height="13"
              className="mt-0.5 flex-shrink-0"
            />
            <div className="min-w-0">
              <span className="font-medium text-gray-700">{item.toolName}</span>
              {item.inputSummary && (
                <span className="text-gray-500"> — &ldquo;{item.inputSummary}&rdquo;</span>
              )}
              {item.outputSummary && (
                <span className="text-green-600"> → {item.outputSummary}</span>
              )}
              <span className="ml-1 text-gray-400">{item.time}</span>
            </div>
          </div>
        ))}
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
}: AgentPanelProps) {
  const showStages =
    generationStatus === "running" ||
    generationStatus === "awaiting_user" ||
    generationStatus === "complete" ||
    generationStatus === "error";

  return (
    <div
      className="w-[380px] shrink-0 bg-white border border-gray-200 rounded-xl flex flex-col shadow-lg overflow-hidden"
      style={{ position: "sticky", top: "16px", maxHeight: "calc(100vh - 100px)" }}
    >
      {/* Progress bar */}
      <div
        className="h-1 bg-blue-500 transition-all duration-700"
        style={{ width: `${progressPct}%` }}
      />

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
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
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-600">Input needed</span>
          )}
          {(generationStatus === "starting" || generationStatus === "running") && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-600">Working</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-xs font-mono tabular-nums">
            {formatAgentTime(agentTimer)}
          </span>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <CloseOutlined style={{ fontSize: 12 }} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Status label */}
        {progressLabel && generationStatus !== "complete" && generationStatus !== "error" && (
          <p className="text-xs text-gray-500 italic">{progressLabel}</p>
        )}

        {/* Starting spinner */}
        {generationStatus === "starting" && (
          <div className="flex items-center gap-2 text-blue-600 text-sm">
            <span className="animate-spin inline-flex">
              <Icon icon="mdi:loading" width="16" height="16" />
            </span>
            <span>Starting generation…</span>
          </div>
        )}

        {/* Stages */}
        {showStages && (
          <div>
            <span className="text-xs font-bold text-gray-500 tracking-widest uppercase">Stages</span>
            <div className="mt-2 space-y-1">
              {stages.map((stage) => (
                <StageRow key={stage.key} stage={stage} />
              ))}

              {/* Section sub-rows — indented under the stages list */}
              {sectionStages.length > 0 && (
                <div className="ml-5 mt-1 space-y-1 border-l-2 border-gray-100 pl-3">
                  {sectionStages.map((s) => (
                    <SectionRow key={s.key} section={s} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Live activity feed */}
        <ActivityFeed items={activityFeed} />

        {/* Success card */}
        {generationStatus === "complete" && (
          <div className="border border-green-200 bg-green-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Icon icon="mdi:file-document-check-outline" color="#16a34a" width="20" height="20" />
              <span className="font-semibold text-green-800 text-sm">Document Generated Successfully</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-600 mb-4">
              <Icon icon="mdi:clock-outline" color="#6b7280" width="14" height="14" />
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
                    <>
                      <span className="animate-spin inline-flex">
                        <Icon icon="mdi:loading" width="13" height="13" />
                      </span>
                      Downloading…
                    </>
                  ) : (
                    <>
                      <Icon icon="mdi:download" width="13" height="13" />
                      Download Document
                    </>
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
              <p className="text-xs text-gray-500 italic">
                ℹ No changes were applied — original document was kept unchanged.
              </p>
            )}
          </div>
        )}

        {/* Error card */}
        {generationStatus === "error" && (
          <div className="border border-red-200 bg-red-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Icon icon="mdi:close-circle-outline" color="#ef4444" width="20" height="20" />
              <span className="font-semibold text-red-800 text-sm">Generation Failed</span>
            </div>
            {generationError && (
              <p className="text-xs text-red-700 mb-2">{generationError}</p>
            )}
            {jobId && (
              <p className="text-xs text-gray-500 mb-3">Job ID: {jobId}</p>
            )}
            <div className="flex items-center gap-2">
              <button
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3 py-1.5 rounded-full transition-colors"
                onClick={onTryAgain}
              >
                <Icon icon="mdi:refresh" width="13" height="13" />
                Try Again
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
      </div>

      {/* Chat input footer */}
      <div className="border-t border-gray-100 px-3 py-3">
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
        </div>
      </div>
    </div>
  );
}
