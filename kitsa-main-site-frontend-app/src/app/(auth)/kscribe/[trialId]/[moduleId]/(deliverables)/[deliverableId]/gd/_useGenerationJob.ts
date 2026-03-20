import { useEffect, useRef, useState } from "react";

import {
  startNewDocGeneration,
  getNewDocGenerationDetail,
  getExistingDocGenerationDetail,
  forceStartNewDocGeneration,
  submitGenerationAnswers,
  enterExistingDocGeneration,
  forceStartExistingDocGeneration,
} from "@/app/api/my-trials/apb";
import { websocketService } from "@/services/websocket";
import type { Message } from "@/types/protocol-agent";
import { buildProgressLine } from "@/utils";
import {
  INITIAL_STAGES,
  EXISTING_DOC_INITIAL_STAGES,
  EXISTING_DOC_RESUME_STAGES,
  JOB_STATUS_MAP,
  PROGRESS_LABEL_MAP,
  WS_ACTION,
  WS_ACTION_EXISTING,
  type ActivityItem,
  type GenerationStage,
  type GenerationStatus,
  type HistoryEntry,
  type HistorySectionEntry,
  type HistoryStageStatus,
  type StageStatus,
} from "./_types";

// ─── Helper ───────────────────────────────────────────────────────────────────
let _historySeq = 0;
function makeEntry(
  partial: Omit<HistoryEntry, "id" | "timestamp" | "startedMs">,
): HistoryEntry {
  return {
    id: `h-${++_historySeq}`,
    timestamp: new Date().toLocaleTimeString(),
    startedMs: Date.now(),
    ...partial,
  };
}

const STAGE_LABEL: Record<string, string> = {
  planning: "Planning",
  building: "Building Document",
  section_generation: "Section Generation",
  consistency_review: "Consistency Review",
  template_patching: "Patching Document",
  template_patch: "Patching Document",
};

// ─── Job result shape (REST responses) ───────────────────────────────────────
type JobResult = {
  job_id: number;
  status?: string | null;
  output_s3_key?: string | null;
  uploaded_s3_key?: string | null;
  data_hub_id?: number | null;
  error?: string | null;
  questions_for_user?: string[] | null;
  steps?: Array<{
    stage: string;
    step_name: string;
    status: string;
    uncertain_fields?: string[];
  }> | null;
};

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useGenerationJob(trialId: string, deliverableId: string) {
  // ── Panel visibility ──
  const [showAgentPanel, setShowAgentPanel] = useState(false);
  const [agentTimer, setAgentTimer] = useState(0);
  // Prevents disconnect() from being called on initial mount
  // (which would poison isManuallyClosed and block all future connect())
  const panelWasOpenRef = useRef(false);
  // Tracks which workflow type was last triggered — used by handleTryAgain.
  const activeWorkflowRef = useRef<"new" | "existing">("new");
  // Stores the data_hub_id selected by the user — required for retries.
  const dataHubIdRef = useRef<number | null>(null);
  // Stores the uploaded_s3_key from the last existing-doc job — required for retry.
  const uploadedS3KeyRef = useRef<string | null>(null);
  // Prevents handleSubmitAnswers from firing a second time while in-flight
  // (React StrictMode double-invoke / accidental double-click).
  const isSubmittingAnswersRef = useRef(false);
  // Prevents restoreJobState from running twice in React StrictMode.
  const hasRestoredRef = useRef(false);
  // Set by handleSubmitAnswers before re-subscribing so generation_started knows
  // it is a resume run and should use the resume stage set, not the initial one.
  const isResumeRef = useRef(false);

  // ── Generation state ──
  const [generationStatus, setGenerationStatus] =
    useState<GenerationStatus>("idle");
  const [jobId, setJobId] = useState<number | null>(null);
  const [progressPct, setProgressPct] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [stages, setStages] = useState<GenerationStage[]>(INITIAL_STAGES);
  const [sectionStages, setSectionStages] = useState<GenerationStage[]>([]);
  const [activityFeed, setActivityFeed] = useState<ActivityItem[]>([]);
  const [messageHistory, setMessageHistory] = useState<HistoryEntry[]>([]);
  const [s3Key, setS3Key] = useState<string | null>(null);
  const [documentUrl, setDocumentUrl] = useState<string | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [isStartingGeneration, setIsStartingGeneration] = useState(false);

  // ── Questions modal ──
  const [showQuestionsModal, setShowQuestionsModal] = useState(false);
  const [awaitingQuestions, setAwaitingQuestions] = useState<string[]>([]);
  const [questionAnswers, setQuestionAnswers] = useState<string[]>([]);
  // Tracks how answers should be collected for the current modal:
  // "free_text" = new-doc (awaiting_user) — user types free-form answers
  // "confirm_reject" = existing-doc (generation_question) — user picks confirm / reject
  const [questionMode, setQuestionMode] = useState<
    "free_text" | "confirm_reject"
  >("free_text");

  // ── Chat ──
  const [chatInput, setChatInput] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);

  // ── Chat message streaming (text responses from the GD agent) ──
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatSending, setChatSending] = useState(false);
  // Tracks current AG-UI messageId to detect multiple messages per run
  const streamingMessageIdRef = useRef<string | null>(null);

  // ─── sendWhenReady ─────────────────────────────────────────────────────────
  // Polls isConnected every 200ms (up to ~3s) before sending.
  // Needed because reconnect() has a 100ms internal delay before connect() fires.
  const sendWhenReady = (payload: Record<string, unknown>, attempts = 15) => {
    if (websocketService.isConnected) {
      websocketService.send(payload);
      return;
    }
    if (attempts <= 0) {
      console.warn("[GD] WS not open after retries — could not send action");
      return;
    }
    setTimeout(() => sendWhenReady(payload, attempts - 1), 200);
  };

  // ─── subscribeToJob ────────────────────────────────────────────────────────
  // Builds and sends the correct WS subscribe payload for whichever workflow
  // is active. For the existing-doc flow, data_hub_id is REQUIRED by the
  // backend — this helper always includes it and warns loudly if it is missing
  // so the bug surfaces immediately rather than as a Pydantic validation error.
  const subscribeToJob = (jobId: number) => {
    const isExisting = activeWorkflowRef.current === "existing";
    const action = isExisting ? WS_ACTION_EXISTING : WS_ACTION;
    const payload: Record<string, unknown> = {
      action,
      deliverable_id: Number(deliverableId),
      job_id: jobId,
    };
    if (isExisting) {
      if (dataHubIdRef.current == null) {
        // data_hub_id is optional on resume — backend reads uploaded_s3_key from
        // job.result when job_id is present and data_hub_id is absent.
        console.warn(
          "[GD] subscribeToJob: existing-doc flow — dataHubIdRef is null, relying on job_id resume path.",
        );
      } else {
        // Only include data_hub_id when we actually have it; sending null would
        // fail Pydantic validation even with Optional[int].
        payload.data_hub_id = dataHubIdRef.current;
      }
    }
    sendWhenReady(payload);
  };

  // ─── Stage restoration helper ──────────────────────────────────────────────
  // Maps a REST job response → component state. Used on page-load + enter flows.
  const applyJobResult = (result: JobResult) => {
    setJobId(result.job_id);
    if (result.status)
      setGenerationStatus(JOB_STATUS_MAP[result.status] ?? "running");
    if (result.output_s3_key) setS3Key(result.output_s3_key);
    if (result.uploaded_s3_key)
      uploadedS3KeyRef.current = result.uploaded_s3_key;
    if (result.data_hub_id) dataHubIdRef.current = result.data_hub_id;
    if (result.error) setGenerationError(result.error);

    if (!result.steps?.length) return;

    // Restore top-level stage statuses
    setStages((prev) =>
      prev.map((stage) => {
        if (stage.key === "building") {
          // Building = collection of section_generate steps (not template_patch)
          const sectionSteps = result.steps!.filter(
            (s) => s.stage === "section_generate",
          );
          if (!sectionSteps.length) return stage;
          if (sectionSteps.some((s) => s.status === "in_progress"))
            return { ...stage, status: "in_progress" as StageStatus };
          if (
            sectionSteps.every(
              (s) => s.status === "completed" || s.status === "failed",
            )
          )
            return { ...stage, status: "completed" as StageStatus };
          return { ...stage, status: "in_progress" as StageStatus };
        }
        const matching = result.steps!.filter((s) => s.stage === stage.key);
        if (!matching.length) return stage;
        if (matching.some((s) => s.status === "in_progress"))
          return { ...stage, status: "in_progress" as StageStatus };
        if (matching.some((s) => s.status === "failed"))
          return { ...stage, status: "failed" as StageStatus };
        if (matching.every((s) => s.status === "completed"))
          return { ...stage, status: "completed" as StageStatus };
        return stage;
      }),
    );

    // Restore individual section stages
    const sectionSteps = result.steps.filter(
      (s) => s.stage === "section_generate",
    );
    if (sectionSteps.length) {
      setSectionStages(
        sectionSteps.map((step) => {
          const hasUncertain = (step.uncertain_fields?.length ?? 0) > 0;
          const stageStatus: StageStatus =
            step.status === "failed"
              ? "failed"
              : step.status === "completed"
                ? hasUncertain
                  ? "warning"
                  : "completed"
                : step.status === "in_progress"
                  ? "in_progress"
                  : "pending";
          return {
            key: `section:${step.step_name}`,
            label: step.step_name
              .replace(/_/g, " ")
              .replace(/\b\w/g, (c) => c.toUpperCase()),
            status: stageStatus,
            uncertainFields: step.uncertain_fields ?? [],
          };
        }),
      );
    }
  };

  // ─── Timer ────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!showAgentPanel) {
      setAgentTimer(0);
      return;
    }
    if (generationStatus === "complete" || generationStatus === "error") return;
    const interval = setInterval(() => setAgentTimer((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [showAgentPanel, generationStatus]);

  // ─── WebSocket subscription (always active while hook is mounted) ──────────
  // Handlers are registered unconditionally so they are ready before any
  // reconnect() / sendWhenReady() call fires — regardless of panel visibility.
  // Both WS_ACTION (new-doc) and WS_ACTION_EXISTING (existing-doc) are covered
  // so messages from either backend flow are always captured.
  useEffect(() => {
    // Register handler under both named action namespaces.
    const onBoth = (
      type: string,
      handler: (data: any) => void,
    ): (() => void)[] => [
      websocketService.on(WS_ACTION, type, handler),
      websocketService.on(WS_ACTION_EXISTING, type, handler),
    ];
    // Register handler under both named namespaces AND "undefined" so that
    // frames arriving WITHOUT an action field (e.g. action-less generation_job_status)
    // are still dispatched — JS template literals render `${undefined}` as the
    // string "undefined", so the router key becomes "undefined:type" which
    // matches handlers registered under the "undefined" action.
    const onAll = (
      type: string,
      handler: (data: any) => void,
    ): (() => void)[] => [
      websocketService.on(WS_ACTION, type, handler),
      websocketService.on(WS_ACTION_EXISTING, type, handler),
      websocketService.on("undefined", type, handler),
    ];

    const unsubs = [
      ...onBoth("generation_started", () => {
        // Determine which stage set to display.
        // isResumeRef is set by handleSubmitAnswers before re-subscribing so
        // we can distinguish "resume after user confirms" from "fresh start".
        const isResume = isResumeRef.current;
        isResumeRef.current = false; // consume
        const isExisting = activeWorkflowRef.current === "existing";
        const baseStages: GenerationStage[] = isResume
          ? isExisting
            ? EXISTING_DOC_RESUME_STAGES
            : INITIAL_STAGES
          : isExisting
            ? EXISTING_DOC_INITIAL_STAGES
            : INITIAL_STAGES;
        // Mark the first stage as in_progress immediately so the user always
        // sees a spinner — avoids the blank-circles gap before the first
        // generation_stage_start event arrives from the backend.
        const stagesWithFirstActive = baseStages.map((s, i) =>
          i === 0 ? { ...s, status: "in_progress" as StageStatus } : s,
        );
        // Reset panel for a fresh run; also fires after answer submission
        setShowQuestionsModal(false); // dismiss modal if still open
        setGenerationStatus("running");
        setStages(stagesWithFirstActive);
        setSectionStages([]);
        setActivityFeed([]);
        setMessageHistory([makeEntry({ kind: "started" })]);
        setProgressPct(0);
        setProgressLabel("");
        setGenerationError(null);
      }),

      ...onAll("generation_job_status", (data) => {
        if (typeof data.progress_pct === "number")
          setProgressPct(data.progress_pct);
        setProgressLabel(PROGRESS_LABEL_MAP[data.status] || data.status || "");
      }),

      ...onBoth("generation_stage_start", (data) => {
        if (data.stage === "section_generation" && data.section_name) {
          // Promote parent "building" stage to in_progress on first section start
          setStages((prev) =>
            prev.map((s) =>
              s.key === "building" && s.status === "pending"
                ? { ...s, status: "in_progress" as StageStatus }
                : s,
            ),
          );
          setSectionStages((prev) => {
            const exists = prev.find(
              (s) => s.key === `section:${data.section_name}`,
            );
            if (exists)
              return prev.map((s) =>
                s.key === `section:${data.section_name}`
                  ? { ...s, status: "in_progress" as StageStatus }
                  : s,
              );
            return [
              ...prev,
              {
                key: `section:${data.section_name}`,
                label: data.section_name,
                status: "in_progress" as StageStatus,
              },
            ];
          });
          // Upsert section inside the "building" stage history entry
          setMessageHistory((prev) => {
            const now = new Date().toLocaleTimeString();
            const hasBuildingEntry = prev.some(
              (e) => e.kind === "stage" && e.stage === "building",
            );
            const base = hasBuildingEntry
              ? prev
              : [
                  ...prev,
                  makeEntry({
                    kind: "stage",
                    stage: "building",
                    stageLabel: STAGE_LABEL["building"] ?? "Building Document",
                    stageStatus: "in_progress",
                    sections: [],
                  }),
                ];
            return base.map((e) => {
              if (e.kind !== "stage" || e.stage !== "building") return e;
              const sections = e.sections ?? [];
              if (sections.some((s) => s.name === data.section_name)) return e;
              const newSection: HistorySectionEntry = {
                name: data.section_name,
                status: "in_progress",
                timestamp: now,
              };
              return { ...e, sections: [...sections, newSection] };
            });
          });
        } else {
          setStages((prev) =>
            prev.map((s) =>
              s.key === data.stage
                ? { ...s, status: "in_progress" as StageStatus }
                : s,
            ),
          );
          // Upsert stage entry (avoid duplicates from reconnect)
          setMessageHistory((prev) => {
            if (prev.some((e) => e.kind === "stage" && e.stage === data.stage))
              return prev;
            return [
              ...prev,
              makeEntry({
                kind: "stage",
                stage: data.stage,
                stageLabel: STAGE_LABEL[data.stage] ?? data.stage,
                stageStatus: "in_progress",
              }),
            ];
          });
        }
      }),

      ...onBoth("generation_tool_call", (data) => {
        const item: ActivityItem = {
          toolName: data.tool_name,
          inputSummary: data.input_summary,
          outputSummary: data.output_summary,
          time: new Date().toLocaleTimeString(),
        };
        setActivityFeed((prev) => [...prev.slice(-19), item]);
        setMessageHistory((prev) => [
          ...prev,
          makeEntry({
            kind: "tool_call",
            toolName: data.tool_name,
            inputSummary: data.input_summary,
            outputSummary: data.output_summary,
          }),
        ]);
      }),

      ...onBoth("generation_stage_complete", (data) => {
        if (data.stage === "section_generation" && data.section_name) {
          const sStatus: HistoryStageStatus = data.error
            ? "failed"
            : "completed";
          setSectionStages((prev) =>
            prev.map((s) => {
              if (s.key !== `section:${data.section_name}`) return s;
              const hasError = !!data.error;
              const hasUncertain = (data.uncertain_fields?.length ?? 0) > 0;
              return {
                ...s,
                status: (hasError
                  ? "failed"
                  : hasUncertain
                    ? "warning"
                    : "completed") as StageStatus,
                confidence: data.confidence,
                uncertainFields: data.uncertain_fields,
                errorMsg: data.error,
              };
            }),
          );
          // Update section inside the building stage history entry
          setMessageHistory((prev) =>
            prev.map((e) => {
              if (e.kind !== "stage" || e.stage !== "building") return e;
              const now = new Date().toLocaleTimeString();
              const existing = (e.sections ?? []).find(
                (s) => s.name === data.section_name,
              );
              const updatedSection: HistorySectionEntry = {
                name: data.section_name,
                status: sStatus,
                confidence: data.confidence,
                hasErrors: !!data.error,
                timestamp: now,
              };
              const sections = existing
                ? (e.sections ?? []).map((s) =>
                    s.name === data.section_name ? updatedSection : s,
                  )
                : [...(e.sections ?? []), updatedSection];
              const allDone = sections.every((s) => s.status !== "in_progress");
              // Never re-open a stage that was already closed (e.g. by generation_complete
              // arriving before all section_generation_complete events).
              const alreadyClosed =
                e.stageStatus === "completed" ||
                e.stageStatus === "warning" ||
                e.stageStatus === "failed";
              return {
                ...e,
                sections,
                stageStatus: alreadyClosed
                  ? e.stageStatus
                  : allDone
                    ? "completed"
                    : "in_progress",
                completedMs: alreadyClosed
                  ? e.completedMs
                  : allDone
                    ? Date.now()
                    : e.completedMs,
              };
            }),
          );
        } else if (data.stage === "planning") {
          // questions_count > 0 means planning paused for user input
          const pausedForUser = (data.questions_count ?? 0) > 0;
          setStages((prev) =>
            prev.map((s) =>
              s.key === "planning"
                ? {
                    ...s,
                    status: (pausedForUser
                      ? "warning"
                      : "completed") as StageStatus,
                    confidence: data.overall_confidence,
                    issuesCount: data.questions_count ?? 0,
                  }
                : s,
            ),
          );
          setMessageHistory((prev) =>
            prev.map((e) => {
              if (e.kind !== "stage" || e.stage !== "planning") return e;
              return {
                ...e,
                stageStatus: pausedForUser ? "warning" : "completed",
                confidence: data.overall_confidence,
                questionsCount: data.questions_count ?? 0,
                completedMs: Date.now(),
              } satisfies HistoryEntry;
            }),
          );
        } else {
          setStages((prev) =>
            prev.map((s) => {
              if (s.key !== data.stage) return s;
              return {
                ...s,
                status: (data.has_errors
                  ? "warning"
                  : "completed") as StageStatus,
                confidence: data.overall_confidence,
                issuesCount: data.issues_count,
              };
            }),
          );
          setMessageHistory((prev) =>
            prev.map((e) => {
              if (e.kind !== "stage" || e.stage !== data.stage) return e;
              return {
                ...e,
                stageStatus: data.has_errors ? "warning" : "completed",
                confidence: data.overall_confidence,
                issuesCount: data.issues_count,
                hasErrors: !!data.has_errors,
                completedMs: Date.now(),
              } satisfies HistoryEntry;
            }),
          );
        }
      }),

      // awaiting_user and generation_question both open the questions modal.
      // The backend may send either depending on the flow / version.
      ...onBoth("awaiting_user", (data) => {
        const questions: string[] = data.questions || [];
        setAwaitingQuestions(questions);
        // awaiting_user = new-doc flow → free-text answers
        setQuestionAnswers(questions.map(() => ""));
        setQuestionMode("free_text");
        setGenerationStatus("awaiting_user");
        setShowAgentPanel(true);
        setShowQuestionsModal(true);
        setMessageHistory((prev) => [
          ...prev,
          makeEntry({ kind: "questions", questions }),
        ]);
      }),

      ...onBoth("generation_question", (data) => {
        const questions: string[] = data.questions || [];
        setAwaitingQuestions(questions);
        // generation_question = existing-doc flow → confirm / reject per replacement
        setQuestionAnswers(questions.map(() => "confirm"));
        setQuestionMode("confirm_reject");
        setGenerationStatus("awaiting_user");
        setShowAgentPanel(true);
        setShowQuestionsModal(true);
        setMessageHistory((prev) => [
          ...prev,
          makeEntry({ kind: "questions", questions }),
        ]);
      }),

      ...onBoth("generation_complete", (data) => {
        setGenerationStatus("complete");
        setS3Key(data.s3_key || null);
        // documentUrl is the CloudFront URL (file_path) used by the document proxy.
        // When file_path is null (e.g. dev without SSM) download will be unavailable.
        setDocumentUrl(data.file_path ?? null);
        setProgressPct(100);
        setProgressLabel("Document ready");
        setShowAgentPanel(true);
        // Build a completion message that includes patched sections when available
        const sectionsList: string[] = Array.isArray(data.sections_patched)
          ? data.sections_patched
          : [];
        const completionMsg = data.s3_key
          ? sectionsList.length > 0
            ? `Document generated. Sections patched: ${sectionsList.join(", ")}`
            : "Document generated successfully"
          : data.message ||
            "No changes were applied — original document was kept.";
        const completedMs = Date.now();
        setMessageHistory((prev) => {
          // Close out any stage history entries still showing as in_progress AND
          // mark any individual sections inside them as completed too — covers the
          // case where section_generation events are in-flight when generation_complete fires.
          const closed = prev.map((e) => {
            if (e.kind !== "stage") return e;
            const closedSections = (e.sections ?? []).map((s) =>
              s.status === "in_progress"
                ? { ...s, status: "completed" as HistoryStageStatus }
                : s,
            );
            if (e.stageStatus !== "in_progress")
              return { ...e, sections: closedSections };
            return {
              ...e,
              stageStatus: "completed" as HistoryStageStatus,
              completedMs,
              sections: closedSections,
            };
          });
          return [
            ...closed,
            makeEntry({ kind: "complete", message: completionMsg }),
          ];
        });
        setStages((prev) =>
          prev.map((s) =>
            s.status === "pending" ||
            s.status === "in_progress" ||
            s.status === "warning"
              ? { ...s, status: "completed" as StageStatus }
              : s,
          ),
        );
        setSectionStages((prev) =>
          prev.map((s) =>
            s.status === "pending" || s.status === "in_progress"
              ? { ...s, status: "completed" as StageStatus }
              : s,
          ),
        );
      }),

      ...onBoth("generation_error", (data) => {
        const msg: string = data.error || "An unknown error occurred";
        setGenerationStatus("error");
        setGenerationError(msg);
        setShowAgentPanel(true);
        setMessageHistory((prev) => [
          ...prev,
          makeEntry({ kind: "error", message: msg }),
        ]);
      }),

      // Generic backend error frame (e.g. validation errors, malformed requests).
      // These arrive as { type: "error", message: "..." } — no action field.
      ...onAll("error", (data) => {
        const msg: string =
          data.message || data.error || "An unknown error occurred";
        setGenerationStatus("error");
        setGenerationError(msg);
        setShowAgentPanel(true);
        setMessageHistory((prev) => [
          ...prev,
          makeEntry({ kind: "error", message: msg }),
        ]);
      }),

      // ── Streaming text responses (conversational replies from the GD agent) ──
      // These events follow the same AG-UI protocol used by the normal chat,
      // but arrive on the GD action namespace instead of send_chat.

      ...onBoth("RUN_STARTED", () => {
        streamingMessageIdRef.current = null;
        setChatSending(true);
      }),

      ...onBoth("RUN_FINISHED", () => {
        setChatSending(false);
      }),

      ...onBoth("TEXT_MESSAGE_START", (data: any) => {
        const messageId: string | undefined = data.messageId;
        // Detect message boundary — update ref synchronously before
        // so React batching doesn't cause stale reads inside the updater.
        const isNewBoundary = !!(
          messageId && messageId !== streamingMessageIdRef.current
        );
        if (isNewBoundary) streamingMessageIdRef.current = messageId!;

        setMessages((prev) => {
          // No prior message: create the first agent placeholder.
          if (prev.length === 0 || prev[prev.length - 1].role !== "agent") {
            return [
              ...prev,
              {
                id: Date.now(),
                role: "agent",
                content: "",
                created_at: new Date().toISOString(),
              } as Message,
            ];
          }
          const next = [...prev];
          const lastIdx = next.length - 1;
          const last = next[lastIdx];
          // New message boundary AND previous message already has real content → push new entry.
          if (isNewBoundary) {
            const hasContent =
              last.content &&
              last.content !== "Analyzing..." &&
              String(last.content).trim().length > 0;
            if (hasContent) {
              next.push({
                id: Date.now(),
                role: "agent",
                content: "",
                created_at: new Date().toISOString(),
              } as Message);
              return next;
            }
          }
          // Replace the placeholder (Analyzing... or empty) with an empty start.
          next[lastIdx] = { ...last, content: "" };
          return next;
        });
      }),

      ...onBoth("TEXT_MESSAGE_CONTENT", (data: any) => {
        const delta = data.delta ?? "";
        setMessages((prev) => {
          if (prev.length === 0 || prev[prev.length - 1].role !== "agent") {
            return [
              ...prev,
              {
                id: Date.now(),
                role: "agent",
                content: delta,
                created_at: new Date().toISOString(),
              } as Message,
            ];
          }
          const next = [...prev];
          const lastIdx = next.length - 1;
          const last = next[lastIdx];
          const base =
            last.content === "Analyzing..." ? "" : String(last.content || "");
          next[lastIdx] = { ...last, content: base + delta };
          return next;
        });
      }),

      // Thinking steps / tool calls — appended as progress_updates on the
      // current agent message so MessageItem can render them as collapsible steps.
      ...onBoth("TOOL_CALL_START", (data: any) => appendStreamProgress(data)),
      ...onBoth("TOOL_CALL_END", (data: any) => appendStreamProgress(data)),
      ...onBoth("TOOL_CALL_ARGS_DELTA", (data: any) =>
        appendStreamProgress(data),
      ),
      ...onBoth("thinking_delta", (data: any) => appendStreamProgress(data)),
      ...onBoth("output", (data: any) => appendStreamProgress(data)),
    ];

    function appendStreamProgress(payload: any) {
      const line = buildProgressLine(payload);
      if (!line) return;
      setMessages((prev) => {
        if (prev.length === 0 || prev[prev.length - 1].role !== "agent") {
          return [
            ...prev,
            {
              id: Date.now(),
              role: "agent",
              content: "Analyzing...",
              created_at: new Date().toISOString(),
              metadata: { progress_updates: [line] },
            } as any,
          ];
        }
        const next = [...prev];
        const lastIdx = next.length - 1;
        const last = next[lastIdx] as any;
        const meta = last.metadata ?? {};
        const existing: string[] = Array.isArray(meta.progress_updates)
          ? meta.progress_updates
          : [];
        // De-duplicate consecutive identical lines.
        if (existing[existing.length - 1] === line) return next;
        next[lastIdx] = {
          ...last,
          metadata: { ...meta, progress_updates: [...existing, line] },
        };
        return next;
      });
    }

    return () => unsubs.forEach((u) => u());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── WebSocket connection lifecycle ───────────────────────────────────────
  // Disconnects when the panel is closed (but never blocks handler registration).
  useEffect(() => {
    if (!showAgentPanel) {
      if (panelWasOpenRef.current) websocketService.disconnect();
      panelWasOpenRef.current = false;
      return;
    }
    panelWasOpenRef.current = true;
  }, [showAgentPanel]);

  // ─── Page-load: restore existing job state ────────────────────────────────
  // Uses GET /new/detail — never triggers the pipeline automatically.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const restoreJobState = async () => {
      if (hasRestoredRef.current) return;
      hasRestoredRef.current = true;
      try {
        // Fetch both new-doc and existing-doc latest jobs in parallel.
        // We pick whichever has the higher job_id (most recently created).
        const [newResult, existingResult] = await Promise.all([
          getNewDocGenerationDetail(
            Number(trialId),
            Number(deliverableId),
          ).catch(() => null),
          getExistingDocGenerationDetail(
            Number(trialId),
            Number(deliverableId),
          ).catch(() => null),
        ]);

        // Prefer the job with the greater job_id (most recent).
        // Fall back to whichever is non-null.
        let result: typeof newResult = null;
        let workflow: "new" | "existing" = "new";
        if (newResult && existingResult) {
          if (existingResult.job_id > newResult.job_id) {
            result = existingResult;
            workflow = "existing";
          } else {
            result = newResult;
            workflow = "new";
          }
        } else if (existingResult) {
          result = existingResult;
          workflow = "existing";
        } else if (newResult) {
          result = newResult;
          workflow = "new";
        }

        if (!result) return;

        activeWorkflowRef.current = workflow;
        // Initialise stages to the correct set for the restored workflow
        // before applying the job result (which may overwrite them).
        setStages(
          workflow === "existing"
            ? EXISTING_DOC_INITIAL_STAGES
            : INITIAL_STAGES,
        );
        applyJobResult(result);

        const isActive = [
          "pending",
          "planning",
          "in_progress",
          "reviewing",
        ].includes(result.status ?? "");

        if (
          result.status === "awaiting_user" &&
          result.questions_for_user?.length
        ) {
          setShowAgentPanel(true);
          setAwaitingQuestions(result.questions_for_user);
          // Existing-doc jobs pause with confirm/reject; new-doc with free-text
          const mode = workflow === "existing" ? "confirm_reject" : "free_text";
          setQuestionMode(mode);
          setQuestionAnswers(
            mode === "confirm_reject"
              ? result.questions_for_user.map(() => "confirm")
              : result.questions_for_user.map(() => ""),
          );
          setShowQuestionsModal(true);
        } else if (isActive) {
          setShowAgentPanel(true);
          websocketService.reconnect();
          subscribeToJob(result.job_id);
        }
      } catch (err) {
        console.warn("[GD] Could not restore generation job state:", err);
      }
    };
    restoreJobState();
  }, [trialId, deliverableId]);

  // ─── Handlers ─────────────────────────────────────────────────────────────

  /** POST /new — auto-creates a job if none exists; returns existing if active. */
  const handleStartGeneration = async () => {
    activeWorkflowRef.current = "new";
    setIsStartingGeneration(true);
    setGenerationStatus("starting");
    setProgressPct(0);
    setProgressLabel("Starting…");
    setStages(INITIAL_STAGES);
    setSectionStages([]);
    setActivityFeed([]);
    setMessageHistory([]);
    setS3Key(null);
    setDocumentUrl(null);
    setGenerationError(null);
    setJobId(null);
    setAgentTimer(0);
    setShowAgentPanel(true);

    try {
      const result = await startNewDocGeneration(
        Number(trialId),
        Number(deliverableId),
      );
      applyJobResult(result);
      // websocketService.reconnect();

      if (
        result.status === "awaiting_user" &&
        result.questions_for_user?.length
      ) {
        setAwaitingQuestions(result.questions_for_user);
        setQuestionAnswers(result.questions_for_user.map(() => ""));
        setShowQuestionsModal(true);
      } else if (
        result.status !== "completed" &&
        result.status !== "failed" &&
        result.status !== "cancelled"
      ) {
        subscribeToJob(result.job_id);
      }
    } catch (err: any) {
      setGenerationStatus("error");
      setGenerationError(err?.message || "Failed to start generation");
    } finally {
      setIsStartingGeneration(false);
    }
  };

  /** POST /new/start — cancels any active job and starts a fresh one. */
  const handleForceStartGeneration = async () => {
    activeWorkflowRef.current = "new";
    setIsStartingGeneration(true);
    setGenerationStatus("starting");
    setProgressPct(0);
    setProgressLabel("Starting…");
    setStages(INITIAL_STAGES);
    setSectionStages([]);
    setActivityFeed([]);
    setMessageHistory([]);
    setS3Key(null);
    setDocumentUrl(null);
    setGenerationError(null);
    setJobId(null);
    setAgentTimer(0);
    setShowAgentPanel(true);

    try {
      const result = await forceStartNewDocGeneration(
        Number(trialId),
        Number(deliverableId),
        dataHubIdRef.current ?? 0,
      );
      setJobId(result.job_id);
      // websocketService.reconnect();
      subscribeToJob(result.job_id);
    } catch (err: any) {
      setGenerationStatus("error");
      setGenerationError(err?.message || "Failed to restart generation");
    } finally {
      setIsStartingGeneration(false);
    }
  };

  /** POST /new/start — start generation using a specific template (data_hub_id). */
  const handleStartGenerationWithTemplate = async (dataHubId: number) => {
    activeWorkflowRef.current = "new";
    dataHubIdRef.current = dataHubId;
    setIsStartingGeneration(true);
    setGenerationStatus("starting");
    setProgressPct(0);
    setProgressLabel("Starting…");
    setStages(INITIAL_STAGES);
    setSectionStages([]);
    setActivityFeed([]);
    setMessageHistory([]);
    setS3Key(null);
    setDocumentUrl(null);
    setGenerationError(null);
    setJobId(null);
    setAgentTimer(0);
    setShowAgentPanel(true);

    try {
      const result = await forceStartNewDocGeneration(
        Number(trialId),
        Number(deliverableId),
        dataHubId,
      );
      setJobId(result.job_id);
      // websocketService.reconnect();
      subscribeToJob(result.job_id);
    } catch (err: any) {
      setGenerationStatus("error");
      setGenerationError(err?.message || "Failed to start generation");
    } finally {
      setIsStartingGeneration(false);
    }
  };

  /** POST /new/start — force-start a fresh generation with a specific template (data_hub_id). */
  const handleForceStartGenerationWithTemplate = async (dataHubId: number) => {
    activeWorkflowRef.current = "new";
    dataHubIdRef.current = dataHubId;
    setIsStartingGeneration(true);
    setGenerationStatus("starting");
    setProgressPct(0);
    setProgressLabel("Starting…");
    setStages(INITIAL_STAGES);
    setSectionStages([]);
    setActivityFeed([]);
    setMessageHistory([]);
    setS3Key(null);
    setDocumentUrl(null);
    setGenerationError(null);
    setJobId(null);
    setAgentTimer(0);
    setShowAgentPanel(true);

    try {
      const result = await forceStartNewDocGeneration(
        Number(trialId),
        Number(deliverableId),
        dataHubId,
      );
      setJobId(result.job_id);
      // websocketService.reconnect();
      subscribeToJob(result.job_id);
    } catch (err: any) {
      setGenerationStatus("error");
      setGenerationError(err?.message || "Failed to restart generation");
    } finally {
      setIsStartingGeneration(false);
    }
  };

  /** POST /existing/start — force-start the existing-doc patch flow with a specific document (data_hub_id). */
  const handleEnterExistingGeneration = async (dataHubId: number) => {
    activeWorkflowRef.current = "existing";
    dataHubIdRef.current = dataHubId;
    setIsStartingGeneration(true);
    setGenerationStatus("starting");
    setProgressPct(0);
    setProgressLabel("Starting…");
    // Existing-doc pipeline: planning → (pause) → patching — no building/consistency stages
    setStages(EXISTING_DOC_INITIAL_STAGES);
    setSectionStages([]);
    setActivityFeed([]);
    setMessageHistory([]);
    setS3Key(null);
    setDocumentUrl(null);
    setGenerationError(null);
    setJobId(null);
    setAgentTimer(0);
    setShowAgentPanel(true);

    try {
      const result = await forceStartExistingDocGeneration(
        Number(trialId),
        Number(deliverableId),
        dataHubId,
      );
      setJobId(result.job_id);
      // websocketService.reconnect();
      subscribeToJob(result.job_id);
    } catch (err: any) {
      setGenerationStatus("error");
      setGenerationError(
        err?.message || "Failed to start existing-doc generation",
      );
    } finally {
      setIsStartingGeneration(false);
    }
  };

  /**
   * Retry the last failed workflow using the same data_hub_id:
   * - "new"      → POST /new/start  (force-start fresh new-doc job with same template)
   * - "existing" → POST /existing/start (force-start fresh patch job with same document)
   */
  const handleTryAgain = async () => {
    const dataHubId = dataHubIdRef.current;
    if (dataHubId === null) {
      // No data_hub_id stored — fall back to plain force-start for new-doc
      await handleForceStartGeneration();
      return;
    }
    if (activeWorkflowRef.current === "existing") {
      await handleEnterExistingGeneration(dataHubId);
    } else {
      await handleForceStartGenerationWithTemplate(dataHubId);
    }
  };

  /** PATCH /answer — submits clarifying answers; backend resumes pipeline. */
  const handleSubmitAnswers = async () => {
    if (!jobId || isSubmittingAnswersRef.current) return;
    isSubmittingAnswersRef.current = true;
    const currentJobId = jobId; // capture before any state resets
    const answers: Record<string, string> = {};
    questionAnswers.forEach((ans, idx) => {
      answers[String(idx)] = ans;
    });
    // Reset UI immediately so the user sees loading state
    setShowQuestionsModal(false);
    setGenerationStatus("running");
    setShowAgentPanel(true);
    // The existing-doc resume flow goes through template_patching (not planning/building/review)
    setStages(
      activeWorkflowRef.current === "existing"
        ? EXISTING_DOC_RESUME_STAGES
        : INITIAL_STAGES,
    );
    setSectionStages([]);
    setActivityFeed([]);
    setMessageHistory([makeEntry({ kind: "started" })]);
    setProgressPct(0);
    setProgressLabel("Resuming generation…");
    setGenerationError(null);
    try {
      await submitGenerationAnswers(
        Number(trialId),
        Number(deliverableId),
        currentJobId,
        answers,
      );
      // Mark as resume so generation_started uses the correct stage set.
      isResumeRef.current = true;
      // Use reconnect() (not connect()) to guarantee isManuallyClosed is reset
      // websocketService.reconnect();
      // Re-subscribe so the backend resumes streaming to this connection
      subscribeToJob(currentJobId);
    } catch (err: any) {
      const status = err?.response?.status ?? err?.status;
      if (status === 409) {
        // 409 = answers already accepted and job resumed — not an error, WS will
        // continue reporting progress normally.
        console.info(
          "[GD] submitGenerationAnswers: job already resumed (409), ignoring.",
        );
        isResumeRef.current = true;
        // websocketService.reconnect();
        subscribeToJob(currentJobId);
      }
      // Non-409 REST errors are NOT surfaced here — the WS generation_error
      // frame is the authoritative error source for the agent panel.
      console.warn(
        "[GD] submitGenerationAnswers REST error (non-fatal):",
        err?.message,
      );
    } finally {
      isSubmittingAnswersRef.current = false;
    }
  };

  /** Fetch the document as a blob → anchor-click download. */
  const handleDownloadDocument = async () => {
    if (!documentUrl) return;
    setIsDownloading(true);
    try {
      const fetchUrl = `/api/proxy/document-proxy?url=${encodeURIComponent(documentUrl)}`;

      const response = await fetch(fetchUrl, { credentials: "include" });
      if (!response.ok)
        throw new Error(
          `Failed to fetch document: ${response.status} ${response.statusText}`,
        );
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const fileName =
        (s3Key || documentUrl || "document.docx").split("/").pop() ||
        "document.docx";
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err: any) {
      console.error("[GD] Download failed:", err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSendChatMessage = () => {
    const msg = chatInput.trim();
    if (!msg || jobId === null) return;
    const wsAction =
      activeWorkflowRef.current === "existing" ? WS_ACTION_EXISTING : WS_ACTION;
    websocketService.send({
      action: wsAction,
      type: "chat",
      job_id: jobId,
      message: msg,
      deliverable_id: Number(deliverableId),
    });
    // Add the user message to the chat thread and show a loading placeholder.
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        role: "user",
        content: msg,
        created_at: new Date().toISOString(),
      } as Message,
      {
        id: Date.now() + 1,
        role: "agent",
        content: "Analyzing...",
        created_at: new Date().toISOString(),
      } as Message,
    ]);
    setChatSending(true);
    setChatInput("");
  };

  return {
    // Panel
    showAgentPanel,
    setShowAgentPanel,
    agentTimer,
    // Generation state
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
    isStartingGeneration,
    // Questions modal
    showQuestionsModal,
    setShowQuestionsModal,
    awaitingQuestions,
    questionAnswers,
    setQuestionAnswers,
    questionMode,
    // Chat
    chatInput,
    setChatInput,
    isDownloading,
    // Streaming chat messages (text responses from the GD agent)
    messages,
    chatSending,
    // Handlers
    handleStartGeneration,
    handleForceStartGeneration,
    handleStartGenerationWithTemplate,
    handleForceStartGenerationWithTemplate,
    handleEnterExistingGeneration,
    handleTryAgain,
    handleSubmitAnswers,
    handleDownloadDocument,
    handleSendChatMessage,
  };
}
