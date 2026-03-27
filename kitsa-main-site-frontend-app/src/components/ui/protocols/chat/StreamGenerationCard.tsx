import React, { memo, useEffect, useRef, useState } from "react";
import type { GenerationSection, GenerationStage, GenerationState, StageStatus } from "@/components/ui/protocols/chat/StreamTypes";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatAgentTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

// ─── Stage status helpers ──────────────────────────────────────────────────────

function StatusIcon({ status }: { status: StageStatus }) {
  switch (status) {
    case "completed":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="text-green-500">
          <path d="M20 6L9 17l-5-5" />
        </svg>
      );
    case "in_progress":
      return (
        <span className="inline-block w-3.5 h-3.5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
      );
    case "warning":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="text-amber-500">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
    case "failed":
      return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="text-red-500">
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
      );
    default:
      return (
        <span className="inline-block w-3.5 h-3.5 rounded-full border-2 border-gray-300" />
      );
  }
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function SectionRow({ section }: { section: GenerationSection }) {
  return (
    <div className="flex items-center gap-2 py-0.5 pl-5">
      <StatusIcon status={section.status} />
      <span className="text-xs text-gray-600 flex-1 truncate">{section.name}</span>
      {section.confidence !== undefined && section.status === "completed" && (
        <span className="text-[10px] text-gray-400">{Math.round(section.confidence * 100)}%</span>
      )}
      {section.status === "warning" && section.uncertainFields && section.uncertainFields.length > 0 && (
        <span className="text-[10px] text-amber-600">{section.uncertainFields.length} uncertain</span>
      )}
    </div>
  );
}

function StageRow({ stage }: { stage: GenerationStage }) {
  // "Building Document" (section_generation) is always expanded by default;
  // other stages expand when they become in_progress or have visible sections.
  const [open, setOpen] = useState(
    stage.key === "section_generation" ||
    stage.status === "in_progress" ||
    stage.sections.some((s) => s.status !== "pending")
  );
  const hasSections = stage.sections.length > 0;

  // Expand automatically when a stage starts — catches the case where the
  // component was already mounted with the stage in "pending" state.
  useEffect(() => {
    if (stage.status === "in_progress") setOpen(true);
  }, [stage.status]);

  return (
    <div>
      <div
        className={`flex items-center gap-2 py-1 ${hasSections ? "cursor-pointer hover:bg-gray-50 rounded px-1 -mx-1" : ""}`}
        onClick={hasSections ? () => setOpen((v) => !v) : undefined}
      >
        <StatusIcon status={stage.status} />
        <span className="text-sm font-medium text-gray-700 flex-1">{stage.label}</span>
        {stage.confidence !== undefined && (
          <span className="text-xs text-gray-400">{Math.round(stage.confidence * 100)}% confidence</span>
        )}
        {stage.issuesCount !== undefined && stage.issuesCount > 0 && (
          <span className="text-xs text-amber-600">{stage.issuesCount} issue{stage.issuesCount !== 1 ? "s" : ""}</span>
        )}
        {hasSections && (
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className={`text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        )}
      </div>

      {hasSections && open && (
        <div className="mt-0.5 space-y-0.5">
          {stage.sections.map((sec) => (
            <SectionRow key={sec.name} section={sec} />
          ))}
        </div>
      )}
    </div>
  );
}

function ProgressBar({ pct }: { pct: number }) {
  return (
    <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
      <div
        className="h-full bg-blue-500 rounded-full transition-all duration-500"
        style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
      />
    </div>
  );
}

// ─── Main card ─────────────────────────────────────────────────────────────────

interface Props {
  state: GenerationState;
  onDownload?: (s3Key: string, url: string) => void;
  onRetry?: () => void;
  onAnswerSubmit?: (answers: Record<string, string>, mode: "free_text" | "confirm_reject") => void;
}

function StreamGenerationCard({ state, onDownload, onRetry }: Props) {
  const { status, stages, progressPct, progressLabel, error, documentUrl, s3Key } = state;

  // ── Agent timer ────────────────────────────────────────────────────────────
  const [elapsedSec, setElapsedSec] = useState(0);
  const elapsedRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prevStatusRef = useRef(status);

  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = status;

    // Reset timer when a new generation starts
    if (status === "running" && prev !== "running" && prev !== "awaiting_user") {
      elapsedRef.current = 0;
      setElapsedSec(0);
    }

    if (status === "running" || status === "awaiting_user") {
      if (!intervalRef.current) {
        intervalRef.current = setInterval(() => {
          elapsedRef.current += 1;
          setElapsedSec(elapsedRef.current);
        }, 1000);
      }
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [status]);

  // ── Derived header styles ─────────────────────────────────────────────────
  const headerColor =
    status === "complete"
      ? "text-green-700 bg-green-50 border-green-200"
      : status === "error"
        ? "text-red-700 bg-red-50 border-red-200"
        : status === "awaiting_user"
          ? "text-amber-700 bg-amber-50 border-amber-200"
          : "text-blue-700 bg-blue-50 border-blue-200";

  const headerLabel =
    status === "complete"
      ? "Document generated"
      : status === "error"
        ? "Generation failed"
        : status === "awaiting_user"
          ? "Input required"
          : progressLabel || "Generating document…";

  const statusBadge =
    status === "complete" ? (
      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-600">Done</span>
    ) : status === "error" ? (
      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-red-100 text-red-600">Failed</span>
    ) : status === "awaiting_user" ? (
      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-600 animate-pulse">Input needed</span>
    ) : status === "running" ? (
      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-600">Working…</span>
    ) : null;

  return (
    <div className="my-3 mx-0.5 rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden text-sm">
      {/* Progress bar strip (running / awaiting only) */}
      {status !== "complete" && status !== "error" && status !== "idle" && (
        <div className="h-0.5 bg-blue-500 transition-all duration-700" style={{ width: `${progressPct}%` }} />
      )}

      {/* Header */}
      <div className={`flex items-center gap-2 px-4 py-2.5 border-b ${headerColor}`}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        <span className="font-medium flex-1">{headerLabel}</span>
        {statusBadge}
        {/* Timer — shown while running/awaiting/complete/error */}
        {status !== "idle" && (
          <span className="text-xs opacity-70 font-mono tabular-nums">{formatAgentTime(elapsedSec)}</span>
        )}
      </div>

      {/* Progress bar (running only) */}
      {status !== "complete" && status !== "error" && status !== "idle" && (
        <div className="px-4 pt-3">
          <ProgressBar pct={progressPct} />
        </div>
      )}

      {/* Stages */}
      {stages.length > 0 && (
        <div className="px-4 py-3 space-y-2">
          {stages.map((stage) => (
            <StageRow key={stage.key} stage={stage} />
          ))}
        </div>
      )}

      {/* Error state */}
      {status === "error" && error && (
        <div className="px-4 pb-3">
          <p className="text-xs text-red-600 bg-red-50 rounded p-2">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 text-xs text-blue-600 hover:underline"
            >
              Retry generation →
            </button>
          )}
        </div>
      )}

      {/* Success state */}
      {status === "complete" && documentUrl && (
        <div className="px-4 pb-4 pt-1 space-y-2">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            Completed in {formatAgentTime(elapsedSec)}
          </div>
          <a
            href={documentUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => s3Key && onDownload?.(s3Key, documentUrl)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Download Document
          </a>
        </div>
      )}
    </div>
  );
}

export default memo(StreamGenerationCard);
