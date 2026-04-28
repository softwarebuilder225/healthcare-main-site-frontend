import React, { memo, useEffect, useMemo, useState } from "react";
import type { GenerationSection, GenerationStage, GenerationState, StageStatus } from "@/components/ui/protocols/chat/StreamTypes";
import { StreamToolCallPill } from "@/components/ui/protocols/chat/StreamToolCallPill";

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
        <span className="inline-block w-3.5 h-3.5 border-2 border-primary/50 border-t-transparent rounded-full animate-spin" />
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
        <span className="inline-block w-3.5 h-3.5 rounded-full border-2 border-border" />
      );
  }
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function SectionRow({ section }: { section: GenerationSection }) {
  const [showUncertainDetails, setShowUncertainDetails] = useState(false);
  const uncertainCount = section.uncertainFields?.length ?? 0;
  const hasUncertainDetails = uncertainCount > 0;

  return (
    <div className="py-0.5 pl-5">
      <div className="flex items-center gap-2">
        <StatusIcon status={section.status} />
        <span className="text-xs text-muted-foreground flex-1 truncate">{section.name}</span>
        {section.confidence !== undefined && section.status === "completed" && (
          <span className="text-[10px] text-muted-foreground">{Math.round(section.confidence * 100)}%</span>
        )}
        {section.status === "warning" && hasUncertainDetails && (
          <button
            type="button"
            onClick={() => setShowUncertainDetails((v) => !v)}
            className="inline-flex items-center gap-1 text-[10px] text-amber-600 hover:text-amber-700"
          >
            <span>{uncertainCount} uncertain</span>
            <svg
              width="10"
              height="10"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className={`transition-transform ${showUncertainDetails ? "rotate-90" : ""}`}
            >
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        )}
      </div>

      {showUncertainDetails && hasUncertainDetails && (
        <div className="mt-1 ml-5 pl-3 border-l border-amber-200">
          <ul className="space-y-1">
            {section.uncertainFields!.map((field, idx) => (
              <li key={`${section.name}-uncertain-${idx}`} className="text-[11px] text-amber-700 leading-snug">
                {field}
              </li>
            ))}
          </ul>
        </div>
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
        className={`flex items-center gap-2 py-1 ${hasSections ? "cursor-pointer hover:bg-background rounded px-1 -mx-1" : ""}`}
        onClick={hasSections ? () => setOpen((v) => !v) : undefined}
      >
        <StatusIcon status={stage.status} />
        <span className="text-sm font-medium text-foreground flex-1">{stage.label}</span>
        {stage.confidence !== undefined && (
          <span className="text-xs text-muted-foreground">{Math.round(stage.confidence * 100)}% confidence</span>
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
            className={`text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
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
    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
      <div
        className="h-full bg-primary rounded-full transition-all duration-500"
        style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
      />
    </div>
  );
}

// ─── Main card ─────────────────────────────────────────────────────────────────

interface Props {
  state?: GenerationState;
  onDownload?: (s3Key: string, url: string) => void;
  onRetry?: () => void;
  onAnswerSubmit?: (answers: Record<string, string>, mode: "free_text" | "confirm_reject") => void;
}

function StreamGenerationCard({ state, onDownload, onRetry, onAnswerSubmit }: Props) {
  if (!state) return null;
  const {
    status,
    stages,
    toolCalls,
    validationSummary,
    progressPct,
    progressLabel,
    error,
    documentUrl,
    s3Key,
    awaitingQuestions,
    questionMode,
  } = state;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmittingAnswers, setIsSubmittingAnswers] = useState(false);

  const groupedToolCalls = useMemo(() => {
    const grouped = new Map<string, { toolName: string; entries: Array<{ inputSummary: string; outputSummary: string }> }>();

    for (const call of toolCalls) {
      const key = call.toolName || "generation_tool_call";
      const current = grouped.get(key);
      if (current) {
        current.entries.push({
          inputSummary: call.inputSummary,
          outputSummary: call.outputSummary,
        });
      } else {
        grouped.set(key, {
          toolName: key,
          entries: [
            {
              inputSummary: call.inputSummary,
              outputSummary: call.outputSummary,
            },
          ],
        });
      }
    }

    return Array.from(grouped.values()).map((group) => ({
      id: `${state.jobId ?? "job"}-${group.toolName}`,
      name: group.toolName,
      displayName: group.toolName,
      query: "",
      isComplete: true,
      result: group.entries
        .map(
          (entry, idx) =>
            `#${idx + 1}\nInput: ${entry.inputSummary || "—"}\nOutput: ${entry.outputSummary || "—"}`,
        )
        .join("\n\n"),
    }));
  }, [toolCalls, state.jobId]);

  useEffect(() => {
    if (status !== "awaiting_user") return;
    setAnswers(
      Object.fromEntries(
        awaitingQuestions.map((q) => [
          q,
          questionMode === "confirm_reject" ? "confirm" : "",
        ]),
      ),
    );
    setIsSubmittingAnswers(false);
  }, [status, awaitingQuestions, questionMode]);

  const allAnswered =
    awaitingQuestions.length > 0 &&
    awaitingQuestions.every((q) => (answers[q] ?? "").trim() !== "");

  const handleAnswerSubmit = async () => {
    if (!onAnswerSubmit || !allAnswered || isSubmittingAnswers) return;
    try {
      setIsSubmittingAnswers(true);
      await Promise.resolve(onAnswerSubmit(answers, questionMode));
    } finally {
      // Keep disabled only until generation status updates on the next WS event.
      setIsSubmittingAnswers(false);
    }
  };

  // ── Derived header styles ─────────────────────────────────────────────────
  const headerColor =
    status === "complete"
      ? "text-green-700 bg-green-50 border-green-200"
      : status === "error"
        ? "text-red-700 bg-red-50 border-red-200"
        : status === "awaiting_user"
          ? "text-amber-700 bg-amber-50 border-amber-200"
          : "text-primary bg-primary/5 border-primary/20";

  const headerLabel =
    status === "complete"
      ? progressLabel || "Document generated"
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
      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">Working…</span>
    ) : null;

  return (
    <div className="my-3 mx-0.5 rounded-xl border border-border bg-card shadow-sm overflow-hidden text-sm">
      {/* Progress bar strip (running / awaiting only) */}
      {status !== "complete" && status !== "error" && status !== "idle" && (
        <div className="h-0.5 bg-primary transition-all duration-700" style={{ width: `${progressPct}%` }} />
      )}

      {/* Header */}
      <div className={`flex items-center gap-2 px-4 py-2.5 border-b ${headerColor}`}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        <span className="font-medium flex-1">{headerLabel}</span>
        {statusBadge}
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

      {/* Generation tool calls (grouped by tool name) */}
      {groupedToolCalls.length > 0 && (
        <div className="px-4 pb-3 space-y-1.5">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
            Tool Calls
          </p>
          {groupedToolCalls.map((toolCall) => (
            <StreamToolCallPill key={toolCall.id} toolCall={toolCall} />
          ))}
        </div>
      )}

      {validationSummary && (
        <div className="px-4 pb-3">
          <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 leading-relaxed">
            <div className="space-y-0.5">
              {validationSummary.total_findings !== undefined && (
                <p>Total Findings: {validationSummary.total_findings}</p>
              )}
              {validationSummary.critical_count !== undefined && (
                <p>Critical Count: {validationSummary.critical_count}</p>
              )}
              {validationSummary.major_count !== undefined && (
                <p>Major Count: {validationSummary.major_count}</p>
              )}
              {validationSummary.overall_assessment && (
                <p>Overall Assessment: {validationSummary.overall_assessment}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Awaiting user input (inline in message list, no modal) */}
      {status === "awaiting_user" && awaitingQuestions.length > 0 && (
        <div className="px-4 pb-4 pt-1">
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
            <div className="flex items-center gap-2 mb-2">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="text-amber-600"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4M12 16h.01" />
              </svg>
              <p className="text-xs font-semibold text-amber-800">
                AI needs your input to continue
              </p>
            </div>

            <div className="space-y-3">
              {awaitingQuestions.map((question, idx) => (
                <div key={`${question}-${idx}`}>
                  <p className="text-xs text-amber-900 mb-1.5">
                    <span className="font-medium mr-1">{idx + 1}.</span>
                    {question}
                  </p>
                  {questionMode === "free_text" ? (
                    <textarea
                      value={answers[question] ?? ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [question]: e.target.value,
                        }))
                      }
                      rows={2}
                      placeholder="Type your answer..."
                      className="w-full rounded-md border border-amber-200 bg-card px-2.5 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring resize-none"
                    />
                  ) : (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [question]: "confirm" }))
                        }
                        className={`px-3 py-1 rounded-md text-xs font-medium border transition-colors ${
                          answers[question] === "confirm"
                            ? "bg-green-600 text-white border-green-600"
                            : "bg-card text-green-700 border-green-300 hover:bg-green-50"
                        }`}
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [question]: "reject" }))
                        }
                        className={`px-3 py-1 rounded-md text-xs font-medium border transition-colors ${
                          answers[question] === "reject"
                            ? "bg-red-600 text-white border-red-600"
                            : "bg-card text-red-700 border-red-300 hover:bg-red-50"
                        }`}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={handleAnswerSubmit}
                disabled={!allAnswered || !onAnswerSubmit || isSubmittingAnswers}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary hover:bg-primary disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-md text-xs font-medium transition-colors"
              >
                {isSubmittingAnswers ? (
                  <span className="inline-block w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : null}
                Continue generation
              </button>
            </div>
          </div>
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
              className="mt-2 text-xs text-primary hover:underline"
            >
              Retry generation →
            </button>
          )}
        </div>
      )}

      {/* Success state */}
      {status === "complete" && documentUrl && (
        <div className="px-4 pb-4 pt-1 space-y-2">
          <button
            type="button"
            onClick={() => s3Key && onDownload?.(s3Key, documentUrl)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary hover:bg-primary text-white rounded-lg text-xs font-medium transition-colors"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Download Document
          </button>
        </div>
      )}
    </div>
  );
}

export default memo(StreamGenerationCard);
