import { useEffect, useRef, useState } from "react";

import {
  startNewDocGeneration,
  getNewDocGenerationDetail,
  forceStartNewDocGeneration,
  submitGenerationAnswers,
  enterExistingDocGeneration,
  forceStartExistingDocGeneration,
} from "@/app/api/my-trials/apb";
import { websocketService } from "@/services/websocket";
import {
  INITIAL_STAGES,
  JOB_STATUS_MAP,
  PROGRESS_LABEL_MAP,
  WS_ACTION,
  type ActivityItem,
  type GenerationStage,
  type GenerationStatus,
  type StageStatus,
} from "./_types";

// ─── Job result shape (REST responses) ───────────────────────────────────────
type JobResult = {
  job_id: number;
  status?: string | null;
  output_s3_key?: string | null;
  uploaded_s3_key?: string | null;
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
  // Stores the uploaded_s3_key from the last existing-doc job — required for retry.
  const uploadedS3KeyRef = useRef<string | null>(null);

  // ── Generation state ──
  const [generationStatus, setGenerationStatus] = useState<GenerationStatus>("idle");
  const [jobId, setJobId] = useState<number | null>(null);
  const [progressPct, setProgressPct] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [stages, setStages] = useState<GenerationStage[]>(INITIAL_STAGES);
  const [sectionStages, setSectionStages] = useState<GenerationStage[]>([]);
  const [activityFeed, setActivityFeed] = useState<ActivityItem[]>([]);
  const [s3Key, setS3Key] = useState<string | null>(null);
  const [documentUrl, setDocumentUrl] = useState<string | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [isStartingGeneration, setIsStartingGeneration] = useState(false);

  // ── Questions modal ──
  const [showQuestionsModal, setShowQuestionsModal] = useState(false);
  const [awaitingQuestions, setAwaitingQuestions] = useState<string[]>([]);
  const [questionAnswers, setQuestionAnswers] = useState<string[]>([]);

  // ── Chat ──
  const [chatInput, setChatInput] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);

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

  // ─── Stage restoration helper ──────────────────────────────────────────────
  // Maps a REST job response → component state. Used on page-load + enter flows.
  const applyJobResult = (result: JobResult) => {
    setJobId(result.job_id);
    if (result.status) setGenerationStatus(JOB_STATUS_MAP[result.status] ?? "running");
    if (result.output_s3_key) setS3Key(result.output_s3_key);
    if (result.uploaded_s3_key) uploadedS3KeyRef.current = result.uploaded_s3_key;
    if (result.error) setGenerationError(result.error);

    if (!result.steps?.length) return;

    // Restore top-level stage statuses
    setStages((prev) =>
      prev.map((stage) => {
        if (stage.key === "building") {
          // Building = collection of section_generate steps (not template_patch)
          const sectionSteps = result.steps!.filter((s) => s.stage === "section_generate");
          if (!sectionSteps.length) return stage;
          if (sectionSteps.some((s) => s.status === "in_progress"))
            return { ...stage, status: "in_progress" as StageStatus };
          if (sectionSteps.every((s) => s.status === "completed" || s.status === "failed"))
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
      })
    );

    // Restore individual section stages
    const sectionSteps = result.steps.filter((s) => s.stage === "section_generate");
    if (sectionSteps.length) {
      setSectionStages(
        sectionSteps.map((step) => {
          const hasUncertain = (step.uncertain_fields?.length ?? 0) > 0;
          const stageStatus: StageStatus =
            step.status === "failed" ? "failed"
              : step.status === "completed" ? (hasUncertain ? "warning" : "completed")
                : step.status === "in_progress" ? "in_progress"
                  : "pending";
          return {
            key: `section:${step.step_name}`,
            label: step.step_name
              .replace(/_/g, " ")
              .replace(/\b\w/g, (c) => c.toUpperCase()),
            status: stageStatus,
            uncertainFields: step.uncertain_fields ?? [],
          };
        })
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
  useEffect(() => {
    const unsubs = [
      websocketService.on(WS_ACTION, "generation_started", () => {
        // Reset panel for a fresh run; also fires after answer submission
        setShowQuestionsModal(false); // dismiss modal if still open
        setGenerationStatus("running");
        setStages(INITIAL_STAGES);
        setSectionStages([]);
        setActivityFeed([]);
        setProgressPct(0);
        setProgressLabel("");
        setGenerationError(null);
      }),

      websocketService.on(WS_ACTION, "generation_job_status", (data) => {
        if (typeof data.progress_pct === "number") setProgressPct(data.progress_pct);
        setProgressLabel(PROGRESS_LABEL_MAP[data.status] || data.status || "");
      }),

      websocketService.on(WS_ACTION, "generation_stage_start", (data) => {
        if (data.stage === "section_generation" && data.section_name) {
          // Promote parent "building" stage to in_progress on first section start
          setStages((prev) =>
            prev.map((s) =>
              s.key === "building" && s.status === "pending"
                ? { ...s, status: "in_progress" as StageStatus }
                : s
            )
          );
          setSectionStages((prev) => {
            const exists = prev.find((s) => s.key === `section:${data.section_name}`);
            if (exists)
              return prev.map((s) =>
                s.key === `section:${data.section_name}`
                  ? { ...s, status: "in_progress" as StageStatus }
                  : s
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
        } else {
          setStages((prev) =>
            prev.map((s) =>
              s.key === data.stage ? { ...s, status: "in_progress" as StageStatus } : s
            )
          );
        }
      }),

      websocketService.on(WS_ACTION, "generation_tool_call", (data) => {
        const item: ActivityItem = {
          toolName: data.tool_name,
          inputSummary: data.input_summary,
          outputSummary: data.output_summary,
          time: new Date().toLocaleTimeString(),
        };
        setActivityFeed((prev) => [...prev.slice(-19), item]);
      }),

      websocketService.on(WS_ACTION, "generation_stage_complete", (data) => {
        if (data.stage === "section_generation" && data.section_name) {
          setSectionStages((prev) =>
            prev.map((s) => {
              if (s.key !== `section:${data.section_name}`) return s;
              const hasError = !!data.error;
              const hasUncertain = (data.uncertain_fields?.length ?? 0) > 0;
              return {
                ...s,
                status: (hasError ? "failed" : hasUncertain ? "warning" : "completed") as StageStatus,
                confidence: data.confidence,
                uncertainFields: data.uncertain_fields,
                errorMsg: data.error,
              };
            })
          );
        } else if (data.stage === "planning") {
          // questions_count > 0 means planning paused for user input
          const pausedForUser = (data.questions_count ?? 0) > 0;
          setStages((prev) =>
            prev.map((s) =>
              s.key === "planning"
                ? {
                  ...s,
                  status: (pausedForUser ? "warning" : "completed") as StageStatus,
                  confidence: data.overall_confidence,
                  issuesCount: data.questions_count ?? 0,
                }
                : s
            )
          );
        } else {
          setStages((prev) =>
            prev.map((s) => {
              if (s.key !== data.stage) return s;
              return {
                ...s,
                status: (data.has_errors ? "warning" : "completed") as StageStatus,
                confidence: data.overall_confidence,
                issuesCount: data.issues_count,
              };
            })
          );
        }
      }),

      websocketService.on(WS_ACTION, "awaiting_user", (data) => {
        const questions: string[] = data.questions || [];
        setAwaitingQuestions(questions);
        setQuestionAnswers(questions.map(() => ""));
        setGenerationStatus("awaiting_user");
        setShowAgentPanel(true);
        setShowQuestionsModal(true);
      }),

      websocketService.on(WS_ACTION, "generation_complete", (data) => {
        setGenerationStatus("complete");
        // Prefer file_path / full_path (CloudFront URL); fall back to plain s3_key
        setS3Key(data.s3_key || null);
        setDocumentUrl(data.file_path);
        setProgressPct(100);
        setProgressLabel("Document ready");
        setShowAgentPanel(true);
        setStages((prev) =>
          prev.map((s) =>
            s.status === "pending" || s.status === "in_progress" || s.status === "warning"
              ? { ...s, status: "completed" as StageStatus }
              : s
          )
        );
        setSectionStages((prev) =>
          prev.map((s) =>
            s.status === "pending" || s.status === "in_progress"
              ? { ...s, status: "completed" as StageStatus }
              : s
          )
        );
      }),

      websocketService.on(WS_ACTION, "generation_error", (data) => {
        setGenerationStatus("error");
        setGenerationError(data.error || "An unknown error occurred");
        setShowAgentPanel(true);
      }),
    ];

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
      try {
        const result = await getNewDocGenerationDetail(Number(trialId), Number(deliverableId));
        if (!result) return;

        applyJobResult(result);

        const isActive = ["pending", "planning", "in_progress", "reviewing"].includes(
          result.status ?? ""
        );

        if (result.status === "awaiting_user" && result.questions_for_user?.length) {
          setShowAgentPanel(true);
          setAwaitingQuestions(result.questions_for_user);
          setQuestionAnswers(result.questions_for_user.map(() => ""));
          setShowQuestionsModal(true);
        } else if (isActive) {
          setShowAgentPanel(true);
          websocketService.reconnect();
          sendWhenReady({
            action: WS_ACTION,
            deliverable_id: Number(deliverableId),
            job_id: result.job_id,
          });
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
    setS3Key(null);
    setDocumentUrl(null);
    setGenerationError(null);
    setJobId(null);
    setAgentTimer(0);
    setShowAgentPanel(true);

    try {
      const result = await startNewDocGeneration(Number(trialId), Number(deliverableId));
      applyJobResult(result);
      websocketService.reconnect();

      if (result.status === "awaiting_user" && result.questions_for_user?.length) {
        setAwaitingQuestions(result.questions_for_user);
        setQuestionAnswers(result.questions_for_user.map(() => ""));
        setShowQuestionsModal(true);
      } else if (
        result.status !== "completed" &&
        result.status !== "failed" &&
        result.status !== "cancelled"
      ) {
        sendWhenReady({
          action: WS_ACTION,
          deliverable_id: Number(deliverableId),
          job_id: result.job_id,
        });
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
    setS3Key(null);
    setDocumentUrl(null);
    setGenerationError(null);
    setJobId(null);
    setAgentTimer(0);
    setShowAgentPanel(true);

    try {
      const result = await forceStartNewDocGeneration(Number(trialId), Number(deliverableId));
      setJobId(result.job_id);
      websocketService.reconnect();
      sendWhenReady({
        action: WS_ACTION,
        deliverable_id: Number(deliverableId),
        job_id: result.job_id,
      });
    } catch (err: any) {
      setGenerationStatus("error");
      setGenerationError(err?.message || "Failed to restart generation");
    } finally {
      setIsStartingGeneration(false);
    }
  };

  /** POST /new — start generation using a specific template (data_hub_id). */
  const handleStartGenerationWithTemplate = async (dataHubId: number) => {
    activeWorkflowRef.current = "new";
    setIsStartingGeneration(true);
    setGenerationStatus("starting");
    setProgressPct(0);
    setProgressLabel("Starting…");
    setStages(INITIAL_STAGES);
    setSectionStages([]);
    setActivityFeed([]);
    setS3Key(null);
    setDocumentUrl(null);
    setGenerationError(null);
    setJobId(null);
    setAgentTimer(0);
    setShowAgentPanel(true);

    try {
      const result = await startNewDocGeneration(Number(trialId), Number(deliverableId));
      applyJobResult(result);
      websocketService.reconnect();

      if (result.status === "awaiting_user" && result.questions_for_user?.length) {
        setAwaitingQuestions(result.questions_for_user);
        setQuestionAnswers(result.questions_for_user.map(() => ""));
        setShowQuestionsModal(true);
      } else if (
        result.status !== "completed" &&
        result.status !== "failed" &&
        result.status !== "cancelled"
      ) {
        sendWhenReady({
          action: WS_ACTION,
          deliverable_id: Number(deliverableId),
          job_id: result.job_id,
        });
      }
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
    setIsStartingGeneration(true);
    setGenerationStatus("starting");
    setProgressPct(0);
    setProgressLabel("Starting…");
    setStages(INITIAL_STAGES);
    setSectionStages([]);
    setActivityFeed([]);
    setS3Key(null);
    setDocumentUrl(null);
    setGenerationError(null);
    setJobId(null);
    setAgentTimer(0);
    setShowAgentPanel(true);

    try {
      const result = await forceStartNewDocGeneration(Number(trialId), Number(deliverableId));
      setJobId(result.job_id);
      websocketService.reconnect();
      sendWhenReady({
        action: WS_ACTION,
        deliverable_id: Number(deliverableId),
        job_id: result.job_id,
      });
    } catch (err: any) {
      setGenerationStatus("error");
      setGenerationError(err?.message || "Failed to restart generation");
    } finally {
      setIsStartingGeneration(false);
    }
  };

  /** POST /existing — enter the existing-doc patch flow with a specific document (data_hub_id). */
  const handleEnterExistingGeneration = async (dataHubId: number) => {
    activeWorkflowRef.current = "existing";
    setIsStartingGeneration(true);
    setGenerationStatus("starting");
    setProgressPct(0);
    setProgressLabel("Starting…");
    setStages(INITIAL_STAGES);
    setSectionStages([]);
    setActivityFeed([]);
    setS3Key(null);
    setDocumentUrl(null);
    setGenerationError(null);
    setJobId(null);
    setAgentTimer(0);
    setShowAgentPanel(true);

    try {
      const result = await enterExistingDocGeneration(Number(trialId), Number(deliverableId));
      if (!result) {
        setGenerationStatus("error");
        setGenerationError("No generation job found for this document. Please try again.");
        return;
      }
      applyJobResult(result);
      websocketService.reconnect();

      if (result.status === "awaiting_user" && result.questions_for_user?.length) {
        setAwaitingQuestions(result.questions_for_user);
        setQuestionAnswers(result.questions_for_user.map(() => ""));
        setShowQuestionsModal(true);
      } else if (
        result.status !== "completed" &&
        result.status !== "failed" &&
        result.status !== "cancelled"
      ) {
        sendWhenReady({
          action: WS_ACTION,
          deliverable_id: Number(deliverableId),
          job_id: result.job_id,
        });
      }
    } catch (err: any) {
      setGenerationStatus("error");
      setGenerationError(err?.message || "Failed to enter existing-doc generation");
    } finally {
      setIsStartingGeneration(false);
    }
  };

  /**
   * Retry the last failed workflow:
   * - "new"      → force-start a fresh new-doc job (POST /new/start)
   * - "existing" → force-start a fresh existing-doc job (POST /existing/start)
   *                using the uploaded_s3_key captured from the previous job.
   *                Falls back to re-entering the existing flow if no key is available.
   */
  const handleTryAgain = async () => {
    if (activeWorkflowRef.current === "existing") {
      const s3Key = uploadedS3KeyRef.current;
      if (s3Key) {
        // Full retry: cancel active job, create new patch job with the same S3 key
        setIsStartingGeneration(true);
        setGenerationStatus("starting");
        setProgressPct(0);
        setProgressLabel("Starting\u2026");
        setStages(INITIAL_STAGES);
        setSectionStages([]);
        setActivityFeed([]);
        setS3Key(null);
        setDocumentUrl(null);
        setGenerationError(null);
        setJobId(null);
        setAgentTimer(0);
        setShowAgentPanel(true);
        try {
          const result = await forceStartExistingDocGeneration(Number(trialId), Number(deliverableId), s3Key);
          setJobId(result.job_id);
          websocketService.reconnect();
          sendWhenReady({
            action: WS_ACTION,
            deliverable_id: Number(deliverableId),
            job_id: result.job_id,
          });
        } catch (err: any) {
          setGenerationStatus("error");
          setGenerationError(err?.message || "Failed to retry existing-doc generation");
        } finally {
          setIsStartingGeneration(false);
        }
      } else {
        // No S3 key stored — re-enter the existing flow (returns latest job)
        await handleEnterExistingGeneration(0);
      }
    } else {
      // new-doc: cancel active job and force-start fresh
      await handleForceStartGeneration();
    }
  };

  /** PATCH /answer — submits clarifying answers; backend resumes pipeline. */
  const handleSubmitAnswers = async () => {
    if (!jobId) return;
    const answers: Record<string, string> = {};
    questionAnswers.forEach((ans, idx) => { answers[String(idx)] = ans; });
    setShowQuestionsModal(false);
    setGenerationStatus("running");
    setShowAgentPanel(true);
    try {
      await submitGenerationAnswers(Number(trialId), Number(deliverableId), jobId, answers);
      // Use reconnect() (not connect()) to guarantee isManuallyClosed is reset
      websocketService.reconnect();
    } catch (err: any) {
      setGenerationStatus("error");
      setGenerationError(err?.message || "Failed to submit answers");
    }
  };

  /** Proxy-fetch → blob → anchor-click download (mirrors DocumentViewer pattern). */
  const handleDownloadDocument = async () => {
    if (!documentUrl) return;
    setIsDownloading(true);
    try {
      const proxyUrl = `/api/proxy/document-proxy?url=${encodeURIComponent(documentUrl)}`;
      const response = await fetch(proxyUrl, { credentials: "include" });
      if (!response.ok)
        throw new Error(`Failed to fetch document: ${response.status} ${response.statusText}`);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const fileName = documentUrl.split("/").pop() || "document.docx";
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
    websocketService.send({
      action: WS_ACTION,
      type: "chat",
      job_id: jobId,
      message: msg,
      deliverable_id: Number(deliverableId),
    });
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
    s3Key,
    generationError,
    isStartingGeneration,
    // Questions modal
    showQuestionsModal,
    setShowQuestionsModal,
    awaitingQuestions,
    questionAnswers,
    setQuestionAnswers,
    // Chat
    chatInput,
    setChatInput,
    isDownloading,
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
