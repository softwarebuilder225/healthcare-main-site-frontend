import { useCallback, useEffect, useRef, useState } from "react";
import { websocketService } from "@/services/websocket";
import {
  CHAT_ACTION,
  GENERATE_EXISTING_ACTION,
  IDLE_GENERATION_STATE,
  INITIAL_GEN_STAGES,
  INITIAL_VALIDATION_STAGES,
  EXISTING_DOC_GEN_STAGES,
  PROGRESS_LABEL_MAP,
  VALIDATION_PROGRESS_LABEL_MAP,
  type AgentMessage,
  type GenerationSection,
  type GenerationStage,
  type GenerationState,
  type GenerationStateMap,
  type InitialMessage,
  type StageStatus,
  type StreamItem,
  type ToolCall,
  type UserMessage,
} from "./StreamTypes";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function findLastIndex<T>(arr: T[], pred: (item: T) => boolean): number {
  for (let i = arr.length - 1; i >= 0; i--) {
    if (pred(arr[i])) return i;
  }
  return -1;
}

type NormalizedInitialState = {
  items: StreamItem[];
  generationStates: GenerationStateMap;
  isProcessing: boolean;
};

type PipelineEventBaseType =
  | "started"
  | "job_status"
  | "stage_start"
  | "stage_complete"
  | "tool_call"
  | "question"
  | "complete"
  | "error"
  | "awaiting_user";

type ParsedPipelineEvent = {
  baseType: PipelineEventBaseType;
  prefix?: string;
};

const PIPELINE_EVENT_SUFFIXES: Exclude<PipelineEventBaseType, "awaiting_user">[] = [
  "started",
  "job_status",
  "stage_start",
  "stage_complete",
  "tool_call",
  "question",
  "complete",
  "error",
];

function parsePipelineEventType(eventType?: string): ParsedPipelineEvent | null {
  if (!eventType) return null;
  if (eventType === "awaiting_user") {
    return { baseType: "awaiting_user" };
  }
  if (eventType.endsWith("_awaiting_user")) {
    const marker = "_awaiting_user";
    const prefix = eventType.slice(0, -marker.length);
    if (!prefix) return null;
    return { baseType: "awaiting_user", prefix };
  }
  for (const suffix of PIPELINE_EVENT_SUFFIXES) {
    const marker = `_${suffix}`;
    if (!eventType.endsWith(marker)) continue;
    const prefix = eventType.slice(0, -marker.length);
    if (!prefix) return null;
    return { baseType: suffix, prefix };
  }
  return null;
}

function getPipelinePrefixFromAction(action?: string): string {
  if (!action) return "generation";
  return action.toLowerCase().includes("valid") ? "validation" : "generation";
}

function getPipelineEventName(prefix: string, baseType: PipelineEventBaseType): string {
  return `${prefix}_${baseType}`;
}

/**
 * Converts REST history rows into initial chat + generation state.
 *
 * `pipeline_event` messages are treated as generation timeline updates and are
 * folded into generation states keyed by `job_id`.
 */
function normalizeInitialMessages(
  raw: InitialMessage[] = [],
): NormalizedInitialState {
  const result: StreamItem[] = [];
  let generationStates: GenerationStateMap = {};

  const makeIdleState = (): GenerationState => ({
    ...IDLE_GENERATION_STATE,
    stages: IDLE_GENERATION_STATE.stages.map((s) => ({
      ...s,
      sections: [...s.sections],
    })),
  });

  const ensureGenerationItem = (jobId: number) => {
    if (result.some((item) => item.kind === "generation" && item.jobId === jobId)) {
      return;
    }
    result.push({ kind: "generation", jobId });
  };

  const getState = (jobId: number): GenerationState =>
    generationStates[jobId] ?? makeIdleState();

  const updateState = (
    jobId: number,
    updater: (prev: GenerationState) => GenerationState,
  ) => {
    generationStates = {
      ...generationStates,
      [jobId]: updater(getState(jobId)),
    };
  };

  const setGenStage = (
    jobId: number,
    key: string,
    updater: (s: GenerationStage) => GenerationStage,
  ) => {
    updateState(jobId, (prev) => ({
      ...prev,
      stages: prev.stages.map((s) => (s.key === key ? updater(s) : s)),
    }));
  };

  const applyPipelineEvent = (metadata: Record<string, any>) => {
    const eventType = metadata?.event_type as string | undefined;
    const parsed = parsePipelineEventType(eventType);
    if (!parsed) return;
    const jobId = Number(metadata?.job_id);
    if (!Number.isFinite(jobId)) return;

    ensureGenerationItem(jobId);

    if (parsed.baseType === "started") {
      const isValidation = parsed.prefix === "validation";
      const isExisting =
        !isValidation && metadata?.action === GENERATE_EXISTING_ACTION;
      const stagesTemplate = isValidation
        ? INITIAL_VALIDATION_STAGES
        : isExisting
          ? EXISTING_DOC_GEN_STAGES
          : INITIAL_GEN_STAGES;
      updateState(jobId, () => ({
        ...makeIdleState(),
        status: "running",
        jobId,
        stages: stagesTemplate.map((s) => ({ ...s, sections: [...s.sections] })),
      }));
      return;
    }

    if (parsed.baseType === "job_status") {
      const progressLabelMap =
        parsed.prefix === "validation"
          ? { ...PROGRESS_LABEL_MAP, ...VALIDATION_PROGRESS_LABEL_MAP }
          : PROGRESS_LABEL_MAP;
      updateState(jobId, (prev) => ({
        ...prev,
        jobId,
        progressPct:
          typeof metadata?.progress_pct === "number"
            ? metadata.progress_pct
            : prev.progressPct,
        progressLabel:
          progressLabelMap[metadata?.status] ||
          progressLabelMap[metadata?.stage] ||
          metadata?.status ||
          prev.progressLabel,
      }));
      return;
    }

    if (parsed.baseType === "stage_start") {
      const stage = metadata?.stage;
      if (stage === "section_generation" && metadata?.section_name) {
        setGenStage(jobId, "building", (s) => {
          const exists = s.sections.some(
            (sec) => sec.name === metadata.section_name,
          );
          const sections: GenerationSection[] = exists
            ? s.sections.map((sec) =>
                sec.name === metadata.section_name
                  ? { ...sec, status: "in_progress" as StageStatus }
                  : sec,
              )
            : [
                ...s.sections,
                {
                  name: metadata.section_name,
                  status: "in_progress" as StageStatus,
                },
              ];
          return { ...s, status: "in_progress" as StageStatus, sections };
        });
      } else {
        setGenStage(jobId, stage, (s) => ({
          ...s,
          status: "in_progress" as StageStatus,
        }));
      }
      return;
    }

    if (parsed.baseType === "stage_complete") {
      const stage = metadata?.stage;
      if (stage === "section_generation" && metadata?.section_name) {
        setGenStage(jobId, "building", (s) => {
          const sections = s.sections.map((sec) => {
            if (sec.name !== metadata.section_name) return sec;
            const hasError = !!metadata.error;
            const hasUncertain = (metadata.uncertain_fields?.length ?? 0) > 0;
            return {
              ...sec,
              status: (hasError
                ? "failed"
                : hasUncertain
                  ? "warning"
                  : "completed") as StageStatus,
              confidence: metadata.confidence,
              uncertainFields: metadata.uncertain_fields,
              error: metadata.error,
            };
          });
          const allDone = sections.every(
            (sec) => sec.status !== "in_progress",
          );
          return {
            ...s,
            sections,
            status: allDone ? ("completed" as StageStatus) : s.status,
          };
        });
      } else if (stage === "planning" || stage === "validation_planning") {
        const paused = (metadata.questions_count ?? 0) > 0;
        const stageKey = stage === "validation_planning" ? "validation_planning" : "planning";
        setGenStage(jobId, stageKey, (s) => ({
          ...s,
          status: (paused ? "warning" : "completed") as StageStatus,
          confidence: metadata.overall_confidence,
        }));
      } else {
        setGenStage(jobId, stage, (s) => ({
          ...s,
          status: (metadata.has_errors ? "warning" : "completed") as StageStatus,
          issuesCount: metadata.issues_count,
        }));
      }
      return;
    }

    if (parsed.baseType === "awaiting_user") {
      updateState(jobId, (prev) => ({
        ...prev,
        status: "awaiting_user",
        jobId,
        awaitingQuestions: metadata?.questions || [],
        questionMode: "free_text",
      }));
      return;
    }

    if (parsed.baseType === "question") {
      updateState(jobId, (prev) => ({
        ...prev,
        status: "awaiting_user",
        jobId,
        awaitingQuestions: metadata?.questions || [],
        questionMode: "confirm_reject",
      }));
      return;
    }

    if (parsed.baseType === "tool_call") {
      updateState(jobId, (prev) => ({
        ...prev,
        jobId,
        toolCalls: [
          ...prev.toolCalls,
          {
            toolName: String(metadata?.tool_name ?? ""),
            inputSummary: String(metadata?.input_summary ?? ""),
            outputSummary: String(metadata?.output_summary ?? ""),
          },
        ],
      }));
      return;
    }

    if (parsed.baseType === "complete") {
      const completeLabel =
        parsed.prefix === "validation"
          ? "Protocol validated"
          : "Document generated";
      updateState(jobId, (prev) => ({
        ...prev,
        status: "complete",
        progressPct: 100,
        progressLabel: completeLabel,
        jobId,
        s3Key: metadata?.s3_key || null,
        documentUrl: metadata?.file_path || null,
        stages: prev.stages.map((s) =>
          s.status === "pending" || s.status === "in_progress"
            ? { ...s, status: "completed" as StageStatus }
            : s,
        ),
      }));
      return;
    }

    if (parsed.baseType === "error") {
      updateState(jobId, (prev) => ({
        ...prev,
        status: "error",
        jobId,
        error: metadata?.error || "An unknown error occurred",
      }));
    }
  };

  for (let i = 0; i < raw.length; i++) {
    const m = raw[i];

    // Skip tool_call rows — they have no renderable content
    if (m.message_type === "tool_call") continue;

    // (Follow-up Questions tool results are shown as tool pills, same as any other tool)

    // Stable unique ID for React keys (null ids are present for in-progress turns)
    const uid =
      m.id != null
        ? String(m.id)
        : `${m.turn_group_id ?? "ng"}-${m.message_type ?? "msg"}-${i}`;

    // ── Pipeline generation events ───────────────────────────────────────────
    if (m.message_type === "pipeline_event") {
      applyPipelineEvent((m.metadata ?? {}) as Record<string, any>);
      continue;
    }

    // ── User message ─────────────────────────────────────────────────────────
    if (m.role === "user" || m.message_type === "user_input") {
      result.push({
        kind: "user",
        message: {
          id: uid,
          role: "user",
          content: m.content,
          createdAt: m.created_at,
        },
      });
      continue;
    }

    // ── Agent thinking ────────────────────────────────────────────────────────
    if (m.message_type === "agent_thinking") {
      result.push({
        kind: "thinking",
        id: `think-${uid}`,
        content: m.content,
        isStreaming: false,
      });
      continue;
    }

    // ── Tool result ───────────────────────────────────────────────────────────
    if (m.message_type === "tool_result") {
      result.push({
        kind: "tool_result",
        toolCall: {
          id: uid,
          name: m.tool_name?.toLowerCase().replace(/\s+/g, "_") ?? "tool",
          displayName: m.tool_name ?? undefined,
          query: "",
          result: m.content,
          isComplete: true,
        },
      });
      continue;
    }

    // ── Agent final / legacy agent row ────────────────────────────────────────
    if (m.message_type === "agent_final" || m.role === "agent") {
      result.push({
        kind: "agent",
        message: {
          id: uid,
          role: "agent",
          content: m.content,
          createdAt: m.created_at,
          isStreaming: false,
          metadata: m.metadata,
        },
      });
      continue;
    }
  }

  const generationBusy = Object.values(generationStates).some(
    (state) =>
      state.status === "starting" ||
      state.status === "running" ||
      state.status === "awaiting_user",
  );

  return {
    items: result,
    generationStates,
    isProcessing: generationBusy,
  };
}

// ─── Hook options ─────────────────────────────────────────────────────────────

export interface UseStreamChatOptions {
  /** WS action for chat (default: CHAT_ACTION) */
  chatAction?: string;
  /** WS action for generation doc (optional) */
  generateAction?: string;
  /** Prefix for pipeline events, e.g. `generation` or `validation`. */
  pipelineEventPrefix?: string;
  conversationId?: number;
  deliverableId: number;
  sectionId?: number;
  initialMessages?: InitialMessage[];
  /**
   * Set to `true` when the REST API reports `chat_status: "in_progress"` so
   * the input is disabled immediately on mount (e.g. when the same page is
   * opened in a second tab while a stream is active in the first tab).
   * The input is re-enabled as soon as the normal `status: complete` /
   * `done` / `error` WS event arrives.
   */
  initialIsProcessing?: boolean;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useStreamChat({
  chatAction = CHAT_ACTION,
  generateAction,
  pipelineEventPrefix,
  conversationId,
  deliverableId,
  sectionId,
  initialMessages = [],
  initialIsProcessing = false,
}: UseStreamChatOptions) {
  const initialNormalized = normalizeInitialMessages(initialMessages);

  const [items, setItems] = useState<StreamItem[]>(() => {
    const base = initialNormalized.items;
    if (initialIsProcessing) {
      // Only mark the last agent item as actively streaming if:
      //   1. It appears AFTER the last user message (we are in an agent turn), AND
      //   2. It is the very last non-processing item.
      //      This excludes cases where a generation card or other item follows a
      //      completed agent answer (e.g. user -> done agent -> generation running).
      //      In that scenario the agent row is finished, not streaming.
      const lastAgentIdx = findLastIndex(base, (i) => i.kind === "agent");
      const lastUserIdx = findLastIndex(base, (i) => i.kind === "user");
      const lastNonProcessingIdx = findLastIndex(base, (i) => i.kind !== "processing");
      const hasResumableBubble =
        lastAgentIdx > lastUserIdx && lastNonProcessingIdx === lastAgentIdx;
      const withStreaming =
        hasResumableBubble
          ? base.map((item, i) =>
              i === lastAgentIdx
                ? {
                    kind: "agent" as const,
                    message: {
                      ...(item as { kind: "agent"; message: AgentMessage }).message,
                      isStreaming: true,
                    },
                  }
                : item,
            )
          : base;
      return [...withStreaming, { kind: "processing" as const }];
    }
    return base;
  });
  const [isProcessing, setIsProcessing] = useState(
    initialIsProcessing || initialNormalized.isProcessing,
  );
  const [generationStates, setGenerationStates] = useState<GenerationStateMap>(
    initialNormalized.generationStates,
  );

  // ── Stream buffering refs ────────────────────────────────────────────────────
  // Accumulates REASONING_TEXT_MESSAGE_CONTENT deltas for the live thinking item
  const thinkingBufferRef = useRef("");
  // Accumulates TOOL_CALL_ARGS deltas per tool-call id
  const toolQueryBufRef = useRef(new Map<string, string>());

  // ID of the agent message currently being streamed.
  // Set by TEXT_MESSAGE_START (or the resume fallback in TEXT_MESSAGE_CONTENT).
  // Cleared by `done` / `error`. TEXT_MESSAGE_END intentionally does NOT clear
  // it so that a trailing `done` event can still target the right bubble.
  //
  // Pre-populated when a stream is already in progress on mount so that the
  // first TEXT_MESSAGE_CONTENT delta resumes into the correct history bubble.
  const _initialActiveAgentId = (() => {
    if (!initialIsProcessing) return null;
    // Mirror the same guard used in the items initializer.
    const items = initialNormalized.items;
    const lastAgentIdx = findLastIndex(items, (i) => i.kind === "agent");
    const lastUserIdx = findLastIndex(items, (i) => i.kind === "user");
    const lastNonProcessingIdx = findLastIndex(items, (i) => i.kind !== "processing");
    if (lastAgentIdx > lastUserIdx && lastNonProcessingIdx === lastAgentIdx) {
      return (items[lastAgentIdx] as { kind: "agent"; message: AgentMessage }).message.id;
    }
    return null;
  })();
  const activeAgentMessageIdRef = useRef<string | null>(_initialActiveAgentId);

  /**
   * Apply `updater` to the agent message identified by `activeAgentMessageIdRef`.
   * No-ops when there is no active message, preventing stale metadata / state
   * changes from landing on historical (already-completed) bubbles.
   */
  const updateActiveAgentMessage = useCallback(
    (updater: (msg: AgentMessage) => AgentMessage) => {
      const activeId = activeAgentMessageIdRef.current;
      if (!activeId) return;
      setItems((prev) => {
        const idx = findLastIndex(
          prev,
          (i) =>
            i.kind === "agent" &&
            (i as { kind: "agent"; message: AgentMessage }).message.id === activeId,
        );
        if (idx < 0) return prev;
        const next = [...prev];
        const item = prev[idx] as { kind: "agent"; message: AgentMessage };
        next[idx] = { ...item, message: updater(item.message) };
        return next;
      });
    },
    [],
  );

  /**
   * Mark every still-pending `tool_result` item (isComplete: false) as complete.
   * Called when the stream ends so spinner tool calls don't spin indefinitely.
   */
  const finalizeAllToolCalls = useCallback(() => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.kind === "tool_result" && !item.toolCall.isComplete) {
          return { ...item, toolCall: { ...item.toolCall, isComplete: true } };
        }
        return item;
      }),
    );
  }, []);

  // ── Generation stage updater ────────────────────────────────────────────────

  const updateGenStage = useCallback(
    (
      jobId: number,
      key: string,
      updater: (s: GenerationStage) => GenerationStage,
    ) => {
      setGenerationStates((prev) => {
        const current = prev[jobId] ?? {
          ...IDLE_GENERATION_STATE,
          jobId,
          stages: IDLE_GENERATION_STATE.stages.map((s) => ({
            ...s,
            sections: [...s.sections],
          })),
        };
        return {
          ...prev,
          [jobId]: {
            ...current,
            stages: current.stages.map((s) => (s.key === key ? updater(s) : s)),
          },
        };
      });
    },
    [],
  );

  /**
   * Insert generation progress card at the current stream position if missing.
   * We intentionally do NOT reorder existing content, so if generation starts
   * after a tool result, the card appears after that tool result.
   */
  const ensureGenerationCard = useCallback((jobId: number) => {
    setItems((prev) => {
      if (prev.some((i) => i.kind === "generation" && i.jobId === jobId)) {
        return prev;
      }
      const next: StreamItem[] = prev.filter((i) => i.kind !== "processing");
      next.push({ kind: "generation", jobId });
      return next;
    });
  }, []);

  // ── WebSocket subscriptions ────────────────────────────────────────────────

  useEffect(() => {
    const unsubs: Array<() => void> = [];

    const sub = (action: string, type: string, handler: (d: any) => void) => {
      unsubs.push(websocketService.on(action, type, handler));
    };

    /**
     * Like `sub`, but ignores events that belong to a different panel.
     * The backend echoes deliverable_id / section_id / conversation_id on most
     * events so we can discriminate between concurrent panels on the same socket.
     *
     * Priority:
     *  1. conversation_id  — most specific, used when both sides have it
     *  2. deliverable_id   — must match when present in the event
     *  3. section_id       — must match when both sides have it and event has it
     */
    const chatSub = (type: string, handler: (d: any) => void) => {
      sub(chatAction, type, (data) => {
        if (
          conversationId !== undefined &&
          data.conversation_id !== undefined
        ) {
          // Most specific: match by conversation
          if (data.conversation_id !== conversationId) return;
        } else {
          if (
            data.deliverable_id !== undefined &&
            data.deliverable_id !== deliverableId
          )
            return;
          // If the event has a section_id it must match ours exactly.
          // This prevents a gd panel (sectionId=undefined) from receiving
          // events that belong to a /rw panel (sectionId=2).
          if (data.section_id !== undefined && data.section_id !== sectionId)
            return;
        }
        handler(data);
      });
    };

    // ── Chat stream ───────────────────────────────────────────────────────────

    chatSub("status", (data) => {
      if (data.message === "processing") {
        setIsProcessing(true);
        thinkingBufferRef.current = "";
        toolQueryBufRef.current.clear();
        // Add a simple processing indicator (removed when the first content arrives)
        setItems((prev) => {
          if (prev.some((i) => i.kind === "processing")) return prev;
          return [...prev, { kind: "processing" }];
        });
      } else if (data.message === "complete") {
        finalizeAllToolCalls();
        setIsProcessing(false);
        setItems((prev) => prev.filter((i) => i.kind !== "processing"));
      }
    });

    chatSub("RUN_STARTED", () => setIsProcessing(true));

    chatSub("RUN_FINISHED", () => {
      finalizeAllToolCalls();
      setIsProcessing(false);
      setItems((prev) => prev.filter((i) => i.kind !== "processing"));
    });

    // ── Reasoning/Thinking — each block becomes a sequential StreamItem ─────────
    const ensureStreamingThinkingItem = () => {
      setItems((prev) => {
        const base = prev.filter((i) => i.kind !== "processing");
        const existingIdx = findLastIndex(
          base,
          (i) => i.kind === "thinking" && (i as any).isStreaming,
        );
        if (existingIdx >= 0) return base;
        return [
          ...base,
          {
            kind: "thinking" as const,
            id: `think-live-${Date.now()}`,
            content: "",
            isStreaming: true,
          },
        ];
      });
    };

    const handleReasoningContent = (data: any) => {
      setIsProcessing(true);
      thinkingBufferRef.current += data.delta || "";
      const currentText = thinkingBufferRef.current;
      setItems((prev) => {
        // Remove the processing indicator the first time real content arrives
        const base = prev.filter((i) => i.kind !== "processing");
        // Update the last streaming thinking item if one exists
        const idx = findLastIndex(
          base,
          (i) => i.kind === "thinking" && (i as any).isStreaming,
        );
        if (idx >= 0) {
          const next = [...base];
          next[idx] = { ...(next[idx] as any), content: currentText };
          return next;
        }
        // Otherwise create a new streaming thinking item
        return [
          ...base,
          {
            kind: "thinking" as const,
            id: `think-live-${Date.now()}`,
            content: currentText,
            isStreaming: true,
          },
        ];
      });
    };

    const handleReasoningEnd = () => {
      thinkingBufferRef.current = "";
      // Finalize the current streaming thinking item
      setItems((prev) => {
        const idx = findLastIndex(
          prev,
          (i) => i.kind === "thinking" && (i as any).isStreaming,
        );
        if (idx < 0) return prev;
        const next = [...prev];
        next[idx] = { ...(next[idx] as any), isStreaming: false };
        return next;
      });
    };

    const handleReasoningStart = () => {
      setIsProcessing(true);
      ensureStreamingThinkingItem();
    };

    // New backend event names (current)
    chatSub("REASONING_START", handleReasoningStart);
    chatSub("REASONING_MESSAGE_START", handleReasoningStart);
    chatSub("REASONING_MESSAGE_CONTENT", handleReasoningContent);
    chatSub("REASONING_MESSAGE_END", handleReasoningEnd);
    chatSub("REASONING_END", handleReasoningEnd);
    // Alternate backend naming seen in some environments
    chatSub("REASONING_TEXT_MESSAGE_CONTENT", handleReasoningContent);
    // Backward compatibility
    chatSub("THINKING_TEXT_MESSAGE_CONTENT", handleReasoningContent);
    chatSub("THINKING_END", handleReasoningEnd);

    // ── Tool calls — each TOOL_CALL becomes its own sequential StreamItem ──────

    chatSub("TOOL_CALL_START", (data) => {
      if (!data.toolCallId) return;
      setIsProcessing(true);
      toolQueryBufRef.current.set(data.toolCallId, "");
      const tc: ToolCall = {
        id: data.toolCallId,
        name: data.toolCallName || "",
        displayName: data.toolCallDisplayName,
        query: "",
        isComplete: false,
      };
      setItems((prev) => [
        ...prev.filter((i) => i.kind !== "processing"),
        { kind: "tool_result" as const, toolCall: tc },
      ]);
    });

    chatSub("TOOL_CALL_ARGS", (data) => {
      if (!data.toolCallId) return;
      const prevQ = toolQueryBufRef.current.get(data.toolCallId) || "";
      const nextQ = prevQ + (data.delta || "");
      toolQueryBufRef.current.set(data.toolCallId, nextQ);
      // Update the matching tool_result item's query text
      setItems((prev) => {
        const idx = findLastIndex(
          prev,
          (i) =>
            i.kind === "tool_result" &&
            (i as any).toolCall.id === data.toolCallId,
        );
        if (idx < 0) return prev;
        const next = [...prev];
        const item = next[idx] as { kind: "tool_result"; toolCall: ToolCall };
        next[idx] = { ...item, toolCall: { ...item.toolCall, query: nextQ } };
        return next;
      });
    });

    chatSub("TOOL_CALL_RESULT", (data) => {
      if (!data.toolCallId) return;
      setIsProcessing(true);
      const query = toolQueryBufRef.current.get(data.toolCallId) || "";
      setItems((prev) => {
        const idx = findLastIndex(
          prev,
          (i) =>
            i.kind === "tool_result" &&
            (i as any).toolCall.id === data.toolCallId,
        );
        if (idx < 0) return prev;
        const next = [...prev];
        const item = next[idx] as { kind: "tool_result"; toolCall: ToolCall };
        next[idx] = {
          ...item,
          toolCall: {
            ...item.toolCall,
            query,
            result: data.content,
            isComplete: true,
          },
        };
        return next;
      });
    });

    // ── Text message — becomes its own sequential StreamItem ──────────────────

    chatSub("TEXT_MESSAGE_START", (data) => {
      setIsProcessing(true);
      const messageId = data.messageId || `msg-${Date.now()}`;

      // If this start event refers to the same bubble we already have active
      // (e.g. backend re-sends TEXT_MESSAGE_START after a refresh that loaded
      // partial agent history), reuse the existing bubble rather than appending
      // a new empty one. Just ensure the ref and streaming flag are correct.
      if (messageId === activeAgentMessageIdRef.current) {
        setItems((prev) =>
          prev.map((item) =>
            item.kind === "agent" &&
            (item as { kind: "agent"; message: AgentMessage }).message.id === messageId
              ? {
                  ...item,
                  message: {
                    ...(item as { kind: "agent"; message: AgentMessage }).message,
                    isStreaming: true,
                  },
                }
              : item,
          ),
        );
        return;
      }

      activeAgentMessageIdRef.current = messageId;
      const newMsg: AgentMessage = {
        id: messageId,
        role: "agent",
        content: "",
        createdAt: new Date().toISOString(),
        isStreaming: true,
      };
      setItems((prev) => {
        // Finalize any previously streaming agent message (e.g. the history bubble
        // marked isStreaming on mount due to initialIsProcessing, or a prior turn).
        const finalized = prev.map((item) =>
          item.kind === "agent" &&
          (item as { kind: "agent"; message: AgentMessage }).message.isStreaming
            ? {
                ...item,
                message: {
                  ...(item as { kind: "agent"; message: AgentMessage }).message,
                  isStreaming: false,
                },
              }
            : item,
        );
        return [
          ...finalized.filter((i) => i.kind !== "processing"),
          { kind: "agent", message: newMsg },
        ];
      });
    });

    chatSub("TEXT_MESSAGE_CONTENT", (data) => {
      const delta = data.delta || "";
      if (!delta) return;
      setIsProcessing(true);

      // If we have no active message ID, we missed TEXT_MESSAGE_START (e.g. refresh
      // mid-stream). Compute the resume bubble ahead of the state updater so the
      // updater stays pure (no side-effects). Prefer data.messageId when the backend
      // includes it so the bubble ID matches what TEXT_MESSAGE_END / done will see.
      if (!activeAgentMessageIdRef.current) {
        const resumeId = (data.messageId as string | undefined) || `msg-resume-${Date.now()}`;
        activeAgentMessageIdRef.current = resumeId;
        const resumeMsg: AgentMessage = {
          id: resumeId,
          role: "agent",
          content: delta,
          createdAt: new Date().toISOString(),
          isStreaming: true,
        };
        setItems((prev) => [
          ...prev.filter((i) => i.kind !== "processing"),
          { kind: "agent", message: resumeMsg },
        ]);
        return;
      }

      // Normal path: append delta to the tracked active bubble.
      const activeId = activeAgentMessageIdRef.current;
      setItems((prev) => {
        const base = prev.filter((i) => i.kind !== "processing");
        const idx = findLastIndex(
          base,
          (i) =>
            i.kind === "agent" &&
            (i as { kind: "agent"; message: AgentMessage }).message.id === activeId,
        );
        if (idx < 0) return base;
        const item = base[idx] as { kind: "agent"; message: AgentMessage };
        const next = [...base];
        next[idx] = {
          kind: "agent",
          message: { ...item.message, content: item.message.content + delta, isStreaming: true },
        };
        return next;
      });
    });

    chatSub("TEXT_MESSAGE_END", () => {
      // Mark the active message as no longer streaming. Keep activeAgentMessageIdRef
      // set so the `done` event (which follows TEXT_MESSAGE_END) can still target it.
      updateActiveAgentMessage((msg) => ({ ...msg, isStreaming: false }));
    });

    chatSub("done", (data) => {
      finalizeAllToolCalls();
      setIsProcessing(false);
      // Capture and clear the active ID before the state update so that no
      // subsequent stray `done` event can mutate a historical bubble.
      const activeId = activeAgentMessageIdRef.current;
      activeAgentMessageIdRef.current = null;
      setItems((prev) => {
        const filtered = prev.filter((i) => i.kind !== "processing");
        // Only finalize a message when we have an explicit active ID — this
        // prevents follow-up questions / references from landing on historical
        // bubbles if a `done` arrives with no preceding stream on this mount.
        if (!activeId) return filtered;
        const idx = findLastIndex(
          filtered,
          (i) =>
            i.kind === "agent" &&
            (i as { kind: "agent"; message: AgentMessage }).message.id === activeId,
        );
        if (idx < 0) return filtered;
        const next = [...filtered];
        const item = filtered[idx] as { kind: "agent"; message: AgentMessage };
        next[idx] = {
          ...item,
          message: {
            ...item.message,
            isStreaming: false,
            metadata: data.metadata,
          },
        };
        return next;
      });
    });

    chatSub("error", () => {
      finalizeAllToolCalls();
      setIsProcessing(false);
      activeAgentMessageIdRef.current = null;
      setItems((prev) => prev.filter((i) => i.kind !== "processing"));
    });

    // ── Generation stream ─────────────────────────────────────────────────────

    if (generateAction) {
      const ga = generateAction;
      const pipelinePrefix = pipelineEventPrefix || getPipelinePrefixFromAction(ga);

      /**
       * Generation events are conversation-scoped.
       * Backend now includes `conversation_id` on every generation_* payload.
       * We enforce strict matching so separate tabs (different conversations)
       * never leak generation updates into each other.
       */
      const genSub = (type: string, handler: (d: any) => void) => {
        const wrapped = (data: any) => {
          if (conversationId !== undefined) {
            if (data?.conversation_id !== conversationId) return;
          } else {
            if (
              data?.deliverable_id !== undefined &&
              data.deliverable_id !== deliverableId
            ) {
              return;
            }
            if (data?.section_id !== undefined && data.section_id !== sectionId) {
              return;
            }
          }
          handler(data);
        };

        sub(ga, type, wrapped);
        if (pipelinePrefix === "generation" && ga !== GENERATE_EXISTING_ACTION)
          sub(GENERATE_EXISTING_ACTION, type, wrapped);
      };

      genSub(getPipelineEventName(pipelinePrefix, "started"), (data) => {
        setIsProcessing(true);
        const jobId = Number(data.job_id);
        if (!Number.isFinite(jobId)) return;
        const isValidation = pipelinePrefix === "validation";
        // Check the event's own `action` field first (most reliable).
        // Fall back to comparing `ga` in case the backend omits `action`.
        const isExisting =
          !isValidation &&
          (data.action === GENERATE_EXISTING_ACTION ||
            ga === GENERATE_EXISTING_ACTION);
        const stagesTemplate = isValidation
          ? INITIAL_VALIDATION_STAGES
          : isExisting
            ? EXISTING_DOC_GEN_STAGES
            : INITIAL_GEN_STAGES;
        setGenerationStates((prev) => ({
          ...prev,
          [jobId]: {
            ...IDLE_GENERATION_STATE,
            status: "running",
            jobId,
            stages: stagesTemplate.map((s) => ({ ...s, sections: [...s.sections] })),
          },
        }));
        ensureGenerationCard(jobId);
      });

      genSub(getPipelineEventName(pipelinePrefix, "job_status"), (data) => {
        const jobId = Number(data.job_id);
        if (!Number.isFinite(jobId)) return;
        ensureGenerationCard(jobId);
        const progressLabelMap =
          pipelinePrefix === "validation"
            ? { ...PROGRESS_LABEL_MAP, ...VALIDATION_PROGRESS_LABEL_MAP }
            : PROGRESS_LABEL_MAP;
        setGenerationStates((prev) => {
          const current = prev[jobId];
          if (!current) return prev;
          return {
            ...prev,
            [jobId]: {
              ...current,
              jobId,
              progressPct:
                typeof data.progress_pct === "number"
                  ? data.progress_pct
                  : current.progressPct,
              progressLabel:
                progressLabelMap[data.status] ||
                progressLabelMap[data.stage] ||
                data.status ||
                current.progressLabel,
            },
          };
        });
      });

      genSub(getPipelineEventName(pipelinePrefix, "stage_start"), (data) => {
        // Guard: re-locks input if browser was refreshed mid-generation
        setIsProcessing(true);
        const jobId = Number(data.job_id);
        if (!Number.isFinite(jobId)) return;
        ensureGenerationCard(jobId);
        if (data.stage === "section_generation" && data.section_name) {
          // Update / add section inside "building" stage
          updateGenStage(jobId, "building", (s) => {
            const exists = s.sections.some(
              (sec) => sec.name === data.section_name,
            );
            const sections: GenerationSection[] = exists
              ? s.sections.map((sec) =>
                  sec.name === data.section_name
                    ? { ...sec, status: "in_progress" as StageStatus }
                    : sec,
                )
              : [
                  ...s.sections,
                  {
                    name: data.section_name,
                    status: "in_progress" as StageStatus,
                  },
                ];
            return { ...s, status: "in_progress" as StageStatus, sections };
          });
        } else {
          updateGenStage(jobId, data.stage, (s) => ({
            ...s,
            status: "in_progress" as StageStatus,
          }));
        }
      });

      genSub(getPipelineEventName(pipelinePrefix, "stage_complete"), (data) => {
        const jobId = Number(data.job_id);
        if (!Number.isFinite(jobId)) return;
        ensureGenerationCard(jobId);
        if (data.stage === "section_generation" && data.section_name) {
          updateGenStage(jobId, "building", (s) => {
            const sections = s.sections.map((sec) => {
              if (sec.name !== data.section_name) return sec;
              const hasError = !!data.error;
              const hasUncertain = (data.uncertain_fields?.length ?? 0) > 0;
              return {
                ...sec,
                status: (hasError
                  ? "failed"
                  : hasUncertain
                    ? "warning"
                    : "completed") as StageStatus,
                confidence: data.confidence,
                uncertainFields: data.uncertain_fields,
                error: data.error,
              };
            });
            const allDone = sections.every(
              (sec) => sec.status !== "in_progress",
            );
            return {
              ...s,
              sections,
              status: allDone ? ("completed" as StageStatus) : s.status,
            };
          });
        } else if (data.stage === "planning" || data.stage === "validation_planning") {
          const paused = (data.questions_count ?? 0) > 0;
          const stageKey =
            data.stage === "validation_planning" ? "validation_planning" : "planning";
          updateGenStage(jobId, stageKey, (s) => ({
            ...s,
            status: (paused ? "warning" : "completed") as StageStatus,
            confidence: data.overall_confidence,
          }));
        } else {
          updateGenStage(jobId, data.stage, (s) => ({
            ...s,
            status: (data.has_errors ? "warning" : "completed") as StageStatus,
            issuesCount: data.issues_count,
          }));
        }
      });

      genSub(getPipelineEventName(pipelinePrefix, "tool_call"), (data) => {
        const jobId = Number(data.job_id);
        if (!Number.isFinite(jobId)) return;
        ensureGenerationCard(jobId);
        setGenerationStates((prev) => {
          const current = prev[jobId];
          if (!current) return prev;
          return {
            ...prev,
            [jobId]: {
              ...current,
              toolCalls: [
                ...current.toolCalls,
                {
                  toolName: String(data.tool_name ?? ""),
                  inputSummary: String(data.input_summary ?? ""),
                  outputSummary: String(data.output_summary ?? ""),
                },
              ],
            },
          };
        });
      });

      genSub("awaiting_user", (data) => {
        setIsProcessing(true);
        const jobId = Number(data.job_id);
        if (!Number.isFinite(jobId)) return;
        ensureGenerationCard(jobId);
        setGenerationStates((prev) => {
          const current = prev[jobId];
          if (!current) return prev;
          return {
            ...prev,
            [jobId]: {
              ...current,
              status: "awaiting_user",
              awaitingQuestions: data.questions || [],
              questionMode: "free_text",
            },
          };
        });
      });

      genSub(getPipelineEventName(pipelinePrefix, "awaiting_user"), (data) => {
        setIsProcessing(true);
        const jobId = Number(data.job_id);
        if (!Number.isFinite(jobId)) return;
        ensureGenerationCard(jobId);
        setGenerationStates((prev) => {
          const current = prev[jobId];
          if (!current) return prev;
          return {
            ...prev,
            [jobId]: {
              ...current,
              status: "awaiting_user",
              awaitingQuestions: data.questions || [],
              questionMode: "free_text",
            },
          };
        });
      });

      genSub(getPipelineEventName(pipelinePrefix, "question"), (data) => {
        setIsProcessing(true);
        const jobId = Number(data.job_id);
        if (!Number.isFinite(jobId)) return;
        ensureGenerationCard(jobId);
        setGenerationStates((prev) => {
          const current = prev[jobId];
          if (!current) return prev;
          return {
            ...prev,
            [jobId]: {
              ...current,
              status: "awaiting_user",
              awaitingQuestions: data.questions || [],
              questionMode: "confirm_reject",
            },
          };
        });
      });

      genSub(getPipelineEventName(pipelinePrefix, "complete"), (data) => {
        setIsProcessing(false);
        const jobId = Number(data.job_id);
        if (!Number.isFinite(jobId)) return;
        ensureGenerationCard(jobId);
        const completeLabel =
          pipelinePrefix === "validation"
            ? "Protocol validated"
            : "Document generated";
        setGenerationStates((prev) => {
          const current = prev[jobId];
          if (!current) return prev;
          return {
            ...prev,
            [jobId]: {
              ...current,
              status: "complete",
              progressPct: 100,
              progressLabel: completeLabel,
              s3Key: data.s3_key || null,
              documentUrl: data.file_path || null,
              stages: current.stages.map((s) =>
                s.status === "pending" || s.status === "in_progress"
                  ? { ...s, status: "completed" as StageStatus }
                  : s,
              ),
            },
          };
        });
      });

      genSub(getPipelineEventName(pipelinePrefix, "error"), (data) => {
        setIsProcessing(false);
        const jobId = Number(data.job_id);
        if (!Number.isFinite(jobId)) return;
        ensureGenerationCard(jobId);
        setGenerationStates((prev) => {
          const current = prev[jobId];
          if (!current) return prev;
          return {
            ...prev,
            [jobId]: {
              ...current,
              status: "error",
              error: data.error || "An unknown error occurred",
            },
          };
        });
      });
    }

    return () => unsubs.forEach((u) => u());
  }, [
    chatAction,
    generateAction,
    pipelineEventPrefix,
    conversationId,
    deliverableId,
    sectionId,
    updateActiveAgentMessage,
    updateGenStage,
    finalizeAllToolCalls,
    ensureGenerationCard,
  ]);

  // ── Send chat message ───────────────────────────────────────────────────────

  const sendMessage = useCallback(
    (
      content: string,
      datahubIds: number[] = [],
      kbIds: number[] = [],
    ): boolean => {
      if (!content.trim() || isProcessing) return false;

      const userMsg: UserMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content,
        createdAt: new Date().toISOString(),
      };

      // Optimistically add the user bubble + processing indicator immediately so
      // the UI is responsive before the backend's `status: processing` WS event
      // arrives.  The WS handler guards against adding a duplicate processing item.
      setIsProcessing(true);
      setItems((prev) => [
        ...prev,
        { kind: "user", message: userMsg },
        { kind: "processing" },
      ]);

      // Reset per-turn buffers
      thinkingBufferRef.current = "";
      toolQueryBufRef.current.clear();

      return websocketService.send({
        action: chatAction,
        conversation_id: conversationId,
        message: content,
        deliverable_id: deliverableId,
        section_id: sectionId,
        metadata: {},
        ...(datahubIds.length > 0 && { data_hub_ids: datahubIds }),
        ...(kbIds.length > 0 && { kb_ids: kbIds }),
      });
    },
    [chatAction, conversationId, deliverableId, sectionId, isProcessing],
  );

  // ── Reset (e.g. when conversation changes) ──────────────────────────────────

  const resetMessages = useCallback((newMessages: InitialMessage[] = []) => {
    const normalized = normalizeInitialMessages(newMessages);
    setItems(normalized.items);
    setGenerationStates(normalized.generationStates);
    setIsProcessing(normalized.isProcessing);
  }, []);

  return {
    items,
    isProcessing,
    generationStates,
    sendMessage,
    resetMessages,
  };
}
