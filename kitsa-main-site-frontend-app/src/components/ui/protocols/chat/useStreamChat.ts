import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { getProtocolConversation } from "@/app/api/my-protocols";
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

const CHAT_STATUS_ACTION = "my_trials_deliverables_get_chat_status" as const;
const MESSAGE_PAGE_SIZE = 50;

function isVisibleHistoryMessage(message: InitialMessage): boolean {
  return (
    message.role === "user" ||
    message.role === "agent" ||
    message.message_type === "user_input" ||
    message.message_type === "agent_text" ||
    message.message_type === "agent_final" ||
    message.message_type === "agent_error"
  );
}

function getOldestVisibleTimestamp(
  messages: InitialMessage[] = [],
): string | null {
  let oldest: string | null = null;
  for (const message of messages) {
    if (!message.created_at || !isVisibleHistoryMessage(message)) continue;
    if (!oldest || Date.parse(message.created_at) < Date.parse(oldest)) {
      oldest = message.created_at;
    }
  }
  return oldest;
}

function streamItemStableKey(item: StreamItem): string {
  switch (item.kind) {
    case "user":
      return `user:${item.message.id}`;
    case "agent":
      return `agent:${item.message.id}`;
    case "thinking":
      return `thinking:${item.id}`;
    case "tool_result":
      return `tool:${item.toolCall.id}`;
    case "generation":
      return `generation:${item.jobId}`;
    case "processing":
      return "processing";
  }
}

function prependUniqueStreamItems(
  olderItems: StreamItem[],
  currentItems: StreamItem[],
): StreamItem[] {
  if (olderItems.length === 0) return currentItems;
  const currentKeys = new Set(currentItems.map(streamItemStableKey));
  const uniqueOlderItems = olderItems.filter(
    (item) => !currentKeys.has(streamItemStableKey(item)),
  );
  return uniqueOlderItems.length > 0
    ? [...uniqueOlderItems, ...currentItems]
    : currentItems;
}

function getResumableAgentIndex(items: StreamItem[]): number {
  const lastAgentIdx = findLastIndex(items, (i) => i.kind === "agent");
  const lastUserIdx = findLastIndex(items, (i) => i.kind === "user");
  const lastNonProcessingIdx = findLastIndex(
    items,
    (i) => i.kind !== "processing",
  );
  return lastAgentIdx > lastUserIdx && lastNonProcessingIdx === lastAgentIdx
    ? lastAgentIdx
    : -1;
}

function getResumableAgentId(
  items: StreamItem[],
  shouldResume: boolean,
): string | null {
  if (!shouldResume) return null;
  const idx = getResumableAgentIndex(items);
  if (idx < 0) return null;
  return (items[idx] as { kind: "agent"; message: AgentMessage }).message.id;
}

function hydrateItemsForResume(
  items: StreamItem[],
  shouldResume: boolean,
): StreamItem[] {
  if (!shouldResume) return items;

  const idx = getResumableAgentIndex(items);
  const hydrated =
    idx >= 0
      ? items.map((item, i) =>
          i === idx
            ? {
                kind: "agent" as const,
                message: {
                  ...(item as { kind: "agent"; message: AgentMessage }).message,
                  isStreaming: true,
                },
              }
            : item,
        )
      : items;

  return hydrated.some((i) => i.kind === "processing")
    ? hydrated
    : [...hydrated, { kind: "processing" as const }];
}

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

const PIPELINE_EVENT_SUFFIXES: Exclude<
  PipelineEventBaseType,
  "awaiting_user"
>[] = [
  "started",
  "job_status",
  "stage_start",
  "stage_complete",
  "tool_call",
  "question",
  "complete",
  "error",
];

function parsePipelineEventType(
  eventType?: string,
): ParsedPipelineEvent | null {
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

function getPipelineEventName(
  prefix: string,
  baseType: PipelineEventBaseType,
): string {
  return `${prefix}_${baseType}`;
}

function buildValidationSummary(data: Record<string, any>) {
  const hasAny =
    data?.total_findings !== undefined ||
    data?.critical_count !== undefined ||
    data?.major_count !== undefined ||
    data?.overall_assessment !== undefined ||
    data?.overall_asseement !== undefined;
  if (!hasAny) return null;
  return {
    total_findings:
      typeof data?.total_findings === "number"
        ? data.total_findings
        : undefined,
    critical_count:
      typeof data?.critical_count === "number"
        ? data.critical_count
        : undefined,
    major_count:
      typeof data?.major_count === "number" ? data.major_count : undefined,
    overall_assessment:
      typeof data?.overall_assessment === "string"
        ? data.overall_assessment
        : typeof data?.overall_asseement === "string"
          ? data.overall_asseement
          : undefined,
  };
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
    if (
      result.some((item) => item.kind === "generation" && item.jobId === jobId)
    ) {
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
        stages: stagesTemplate.map((s) => ({
          ...s,
          sections: [...s.sections],
        })),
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
          const allDone = sections.every((sec) => sec.status !== "in_progress");
          return {
            ...s,
            sections,
            status: allDone ? ("completed" as StageStatus) : s.status,
          };
        });
      } else if (stage === "planning" || stage === "validation_planning") {
        const paused = (metadata.questions_count ?? 0) > 0;
        const stageKey =
          stage === "validation_planning" ? "validation_planning" : "planning";
        setGenStage(jobId, stageKey, (s) => ({
          ...s,
          status: (paused ? "warning" : "completed") as StageStatus,
          confidence: metadata.overall_confidence,
        }));
      } else {
        setGenStage(jobId, stage, (s) => ({
          ...s,
          status: (metadata.has_errors
            ? "warning"
            : "completed") as StageStatus,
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
      const validationSummary = buildValidationSummary(metadata);
      updateState(jobId, (prev) => ({
        ...prev,
        status: "complete",
        progressPct: 100,
        progressLabel: completeLabel,
        jobId,
        s3Key: metadata?.s3_key || null,
        documentUrl: metadata?.file_path || null,
        validationSummary,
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
        : `${m.turn_group_id ?? "ng"}-${m.message_type ?? "msg"}-${
            m.sequence_order ?? i
          }`;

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
          metadata: m.metadata,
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

    // ── Agent text (intermediate segment) / final / error / legacy agent row ──
    if (
      m.message_type === "agent_text" ||
      m.message_type === "agent_final" ||
      m.message_type === "agent_error" ||
      m.role === "agent"
    ) {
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

// ─── Replay buffered stream events on top of a snapshot ─────────────────────

/**
 * Replays a list of raw AG-UI stream events (from the backend's
 * `stream_events` buffer) on top of an existing `StreamItem[]` array.
 *
 * This is used on page refresh when the backend sends a
 * `conversation_history` snapshot. The backend buffer currently contains the
 * raw in-flight event stream, including events that may already have been
 * materialized into Redis messages. This helper therefore treats the replay as
 * idempotent: cached thinking/tool/text blocks are consumed first, and only the
 * unfinished tail is appended to the UI.
 */
function replayStreamEvents(base: StreamItem[], events: any[]): StreamItem[] {
  let result = [...base];
  let activeAgentId: string | null = getResumableAgentId(result, true);
  let pendingTextMessageId: string | null = null;
  let thinkingText = "";
  const toolQueryMap = new Map<string, string>();
  const skippedToolIds = new Set<string>();

  const lastUserIdx = findLastIndex(result, (i) => i.kind === "user");
  const replayBase = result.slice(lastUserIdx + 1);
  let cachedThinkingBlocksToSkip = replayBase.filter(
    (i) => i.kind === "thinking" && !(i as any).isStreaming,
  ).length;
  let cachedToolResultsToSkip = replayBase.filter(
    (i) => i.kind === "tool_result" && (i as any).toolCall?.isComplete,
  ).length;
  let cachedTextRemaining = replayBase
    .filter((i) => i.kind === "agent")
    .map((i) => (i as { kind: "agent"; message: AgentMessage }).message.content)
    .join("");

  const consumeCachedText = (delta: string): string => {
    if (!cachedTextRemaining || !delta) return delta;

    if (cachedTextRemaining.startsWith(delta)) {
      cachedTextRemaining = cachedTextRemaining.slice(delta.length);
      return "";
    }

    if (delta.startsWith(cachedTextRemaining)) {
      const remainingDelta = delta.slice(cachedTextRemaining.length);
      cachedTextRemaining = "";
      return remainingDelta;
    }

    let prefixLength = 0;
    const max = Math.min(cachedTextRemaining.length, delta.length);
    while (
      prefixLength < max &&
      cachedTextRemaining[prefixLength] === delta[prefixLength]
    ) {
      prefixLength += 1;
    }

    if (prefixLength > 0) {
      cachedTextRemaining = cachedTextRemaining.slice(prefixLength);
      const remainingDelta = delta.slice(prefixLength);
      return cachedTextRemaining ? "" : remainingDelta;
    }

    return delta;
  };

  for (const ev of events) {
    const type = ev.type as string | undefined;
    if (!type) continue;

    switch (type) {
      // ── Status ─────────────────────────────────────────────────────────────
      case "status": {
        if (ev.message === "processing") {
          if (!result.some((i) => i.kind === "processing")) {
            result = [...result, { kind: "processing" as const }];
          }
        } else if (ev.message === "complete") {
          result = result.filter((i) => i.kind !== "processing");
        }
        break;
      }

      // ── Thinking ───────────────────────────────────────────────────────────
      case "THINKING_TEXT_MESSAGE_CONTENT":
      case "REASONING_MESSAGE_CONTENT": {
        const delta = ev.delta || "";
        if (!delta) break;
        if (cachedThinkingBlocksToSkip > 0) break;
        thinkingText += delta;
        const idx = findLastIndex(
          result,
          (i) => i.kind === "thinking" && (i as any).isStreaming,
        );
        if (idx >= 0) {
          result = result.map((item, i) =>
            i === idx ? { ...(item as any), content: thinkingText } : item,
          );
        } else {
          result = [
            ...result.filter((i) => i.kind !== "processing"),
            {
              kind: "thinking" as const,
              id: `think-replay-${Date.now()}`,
              content: thinkingText,
              isStreaming: true,
            },
          ];
        }
        break;
      }

      case "THINKING_END":
      case "REASONING_END": {
        if (cachedThinkingBlocksToSkip > 0) {
          cachedThinkingBlocksToSkip -= 1;
          thinkingText = "";
          break;
        }
        thinkingText = "";
        const idx = findLastIndex(
          result,
          (i) => i.kind === "thinking" && (i as any).isStreaming,
        );
        if (idx >= 0) {
          result = result.map((item, i) =>
            i === idx ? { ...(item as any), isStreaming: false } : item,
          );
        }
        break;
      }

      // ── Tool calls ──────────────────────────────────────────────────────────
      case "TOOL_CALL_START": {
        const tcId = ev.toolCallId as string | undefined;
        if (!tcId) break;
        if (cachedToolResultsToSkip > 0) {
          skippedToolIds.add(tcId);
          break;
        }
        toolQueryMap.set(tcId, "");
        result = [
          ...result.filter((i) => i.kind !== "processing"),
          {
            kind: "tool_result" as const,
            toolCall: {
              id: tcId,
              name: ev.toolCallName || "",
              displayName: ev.toolCallDisplayName,
              query: "",
              isComplete: false,
            },
          },
        ];
        break;
      }

      case "TOOL_CALL_ARGS": {
        const tcId = ev.toolCallId as string | undefined;
        if (!tcId) break;
        if (skippedToolIds.has(tcId)) break;
        const prevQ = toolQueryMap.get(tcId) || "";
        const nextQ = prevQ + (ev.delta || "");
        toolQueryMap.set(tcId, nextQ);
        const idx = findLastIndex(
          result,
          (i) => i.kind === "tool_result" && (i as any).toolCall.id === tcId,
        );
        if (idx >= 0) {
          result = result.map((item, i) =>
            i === idx
              ? {
                  ...(item as any),
                  toolCall: { ...(item as any).toolCall, query: nextQ },
                }
              : item,
          );
        }
        break;
      }

      case "TOOL_CALL_RESULT": {
        const tcId = ev.toolCallId as string | undefined;
        if (!tcId) break;
        if (skippedToolIds.delete(tcId)) {
          cachedToolResultsToSkip = Math.max(0, cachedToolResultsToSkip - 1);
          break;
        }
        if (cachedToolResultsToSkip > 0) {
          cachedToolResultsToSkip -= 1;
          break;
        }
        const query = toolQueryMap.get(tcId) || "";
        const idx = findLastIndex(
          result,
          (i) => i.kind === "tool_result" && (i as any).toolCall.id === tcId,
        );
        if (idx >= 0) {
          result = result.map((item, i) =>
            i === idx
              ? {
                  ...(item as any),
                  toolCall: {
                    ...(item as any).toolCall,
                    query,
                    result: ev.content,
                    isComplete: true,
                  },
                }
              : item,
          );
        }
        break;
      }

      // ── Text message ────────────────────────────────────────────────────────
      case "TEXT_MESSAGE_START": {
        const msgId = ev.messageId || `msg-${Date.now()}`;
        pendingTextMessageId = msgId;
        if (cachedTextRemaining) break;
        // If this start event refers to the bubble we already have active,
        // just mark it streaming and carry on.
        if (msgId === activeAgentId) {
          result = result.map((item) =>
            item.kind === "agent" && (item as any).message.id === msgId
              ? {
                  ...item,
                  message: {
                    ...(item as any).message,
                    isStreaming: true,
                  },
                }
              : item,
          );
          break;
        }
        activeAgentId = msgId;
        result = [
          ...result
            .filter((i) => i.kind !== "processing")
            .map((item) =>
              item.kind === "agent" && (item as any).message.isStreaming
                ? {
                    ...item,
                    message: {
                      ...(item as any).message,
                      isStreaming: false,
                    },
                  }
                : item,
            ),
          {
            kind: "agent" as const,
            message: {
              id: msgId,
              role: "agent",
              content: "",
              createdAt: new Date().toISOString(),
              isStreaming: true,
            },
          },
        ];
        break;
      }

      case "TEXT_MESSAGE_CONTENT": {
        const delta = consumeCachedText(ev.delta || "");
        if (!delta) break;
        const contentMsgId = ev.messageId as string | undefined;

        if (!activeAgentId) {
          // Missed TEXT_MESSAGE_START — resume into or create the correct bubble.
          const resumeId =
            contentMsgId || pendingTextMessageId || `msg-resume-${Date.now()}`;
          activeAgentId = resumeId;
          result = [
            ...result.filter((i) => i.kind !== "processing"),
            {
              kind: "agent" as const,
              message: {
                id: resumeId,
                role: "agent",
                content: delta,
                createdAt: new Date().toISOString(),
                isStreaming: true,
              },
            },
          ];
          break;
        }

        // Mid-stream bubble transition: a delta for a different message arrived
        // without a preceding TEXT_MESSAGE_START. Finalize the old bubble and
        // open a new one — mirrors the guard in the live TEXT_MESSAGE_START handler.
        if (contentMsgId && contentMsgId !== activeAgentId) {
          activeAgentId = contentMsgId;
          result = [
            ...result
              .filter((i) => i.kind !== "processing")
              .map((item) =>
                item.kind === "agent" && (item as any).message.isStreaming
                  ? {
                      ...item,
                      message: { ...(item as any).message, isStreaming: false },
                    }
                  : item,
              ),
            {
              kind: "agent" as const,
              message: {
                id: contentMsgId,
                role: "agent",
                content: delta,
                createdAt: new Date().toISOString(),
                isStreaming: true,
              },
            },
          ];
          break;
        }

        // Normal path: append delta to the tracked active bubble.
        const idx = findLastIndex(
          result,
          (i) => i.kind === "agent" && (i as any).message.id === activeAgentId,
        );
        if (idx >= 0) {
          result = result.map((item, i) => {
            if (i !== idx) return item;
            const agentItem = item as { kind: "agent"; message: AgentMessage };
            return {
              ...agentItem,
              message: {
                ...agentItem.message,
                content: agentItem.message.content + delta,
                isStreaming: true,
              },
            };
          });
        }
        break;
      }

      case "TEXT_MESSAGE_END": {
        pendingTextMessageId = null;
        if (!activeAgentId) break;
        const idx = findLastIndex(
          result,
          (i) => i.kind === "agent" && (i as any).message.id === activeAgentId,
        );
        if (idx >= 0) {
          result = result.map((item, i) =>
            i === idx
              ? {
                  ...(item as any),
                  message: {
                    ...(item as any).message,
                    isStreaming: false,
                  },
                }
              : item,
          );
        }
        break;
      }

      // ── Done / error ────────────────────────────────────────────────────────
      case "done": {
        const doneAgentId = activeAgentId;
        activeAgentId = null;
        pendingTextMessageId = null;
        thinkingText = "";
        result = result
          .filter((i) => i.kind !== "processing")
          .map((item) =>
            item.kind === "agent" &&
            ((doneAgentId &&
              (item as { kind: "agent"; message: AgentMessage }).message.id ===
                doneAgentId) ||
              (item as { kind: "agent"; message: AgentMessage }).message
                .isStreaming)
              ? {
                  ...item,
                  message: {
                    ...(item as any).message,
                    isStreaming: false,
                    metadata: ev.metadata,
                  },
                }
              : item,
          );
        break;
      }

      case "error": {
        activeAgentId = null;
        pendingTextMessageId = null;
        thinkingText = "";
        result = result.filter((i) => i.kind !== "processing");
        break;
      }
    }
  }

  return result;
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
  initialHasMore?: boolean;
  initialOldestTimestamp?: string | null;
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
  initialHasMore = false,
  initialOldestTimestamp = null,
  initialIsProcessing = false,
}: UseStreamChatOptions) {
  const initialNormalized = normalizeInitialMessages(initialMessages);
  const initialOlderCursor =
    initialOldestTimestamp ?? getOldestVisibleTimestamp(initialMessages);

  const [items, setItems] = useState<StreamItem[]>(() => {
    const base = initialNormalized.items;
    return hydrateItemsForResume(base, initialIsProcessing);
  });
  const [isProcessing, setIsProcessing] = useState(
    initialIsProcessing || initialNormalized.isProcessing,
  );
  const [generationStates, setGenerationStates] = useState<GenerationStateMap>(
    initialNormalized.generationStates,
  );
  const [hasMoreOlder, setHasMoreOlder] = useState(initialHasMore);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [olderLoadError, setOlderLoadError] = useState<string | null>(null);
  const [oldestTimestamp, setOldestTimestamp] = useState<string | null>(
    initialOlderCursor,
  );
  const isLoadingOlderRef = useRef(false);
  // Mirrors committed items state so the conversation_history handler can
  // compute snapshotUsable without calling setState inside a setState updater.
  const committedItemCountRef = useRef(
    initialNormalized.items.filter((i) => i.kind !== "processing").length,
  );
  const committedHasUserRef = useRef(
    initialNormalized.items.some((i) => i.kind === "user"),
  );

  // Keep the committed-items refs in sync after every render so the
  // conversation_history WS handler can read them without needing `prev`.
  useLayoutEffect(() => {
    committedItemCountRef.current = items.filter(
      (i) => i.kind !== "processing",
    ).length;
    committedHasUserRef.current = items.some((i) => i.kind === "user");
  });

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
    return getResumableAgentId(initialNormalized.items, initialIsProcessing);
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
            (i as { kind: "agent"; message: AgentMessage }).message.id ===
              activeId,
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

    const statusSub = (type: string, handler: (d: any) => void) => {
      sub(CHAT_STATUS_ACTION, type, (data) => {
        if (
          conversationId !== undefined &&
          data.conversation_id !== undefined &&
          data.conversation_id !== conversationId
        ) {
          return;
        }
        handler(data);
      });
    };

    statusSub("conversation_history", (data) => {
      const messages = Array.isArray(data.messages)
        ? (data.messages as InitialMessage[])
        : [];
      const normalized = normalizeInitialMessages(messages);
      const snapshotOldestTimestamp =
        (data.oldest_timestamp as string | undefined) ??
        getOldestVisibleTimestamp(messages);
      const hasBufferedStream =
        Array.isArray(data.stream_events) && data.stream_events.length > 0;
      const busy = hasBufferedStream || normalized.isProcessing;

      thinkingBufferRef.current = "";
      toolQueryBufRef.current.clear();
      setOlderLoadError(null);

      // Determine whether the snapshot is usable using the committed-state
      // refs rather than inside the setItems updater, which keeps the updater
      // pure (no nested setState calls).
      const snapshotHasUser = normalized.items.some((i) => i.kind === "user");
      const snapshotUsable =
        normalized.items.length > 0 &&
        (normalized.items.length >= committedItemCountRef.current ||
          (snapshotHasUser && !committedHasUserRef.current));

      if (snapshotUsable) {
        setHasMoreOlder(Boolean(data.has_more));
        setOldestTimestamp(snapshotOldestTimestamp);
      }

      setItems((prev) => {
        let baseItems = snapshotUsable
          ? hydrateItemsForResume(normalized.items, hasBufferedStream)
          : prev;

        // Replay buffered raw stream events on top. replayStreamEvents is
        // idempotent because the buffer can include events that Redis already
        // materialized into messages.
        if (hasBufferedStream) {
          baseItems = replayStreamEvents(baseItems, data.stream_events);
        }

        if (busy && !baseItems.some((item) => item.kind === "processing")) {
          baseItems = [...baseItems, { kind: "processing" as const }];
        } else if (!busy) {
          baseItems = baseItems.filter((i) => i.kind !== "processing");
        }

        // Update the ref synchronously so the very next WS delta lands on
        // the right bubble.
        activeAgentMessageIdRef.current = getResumableAgentId(
          baseItems,
          hasBufferedStream,
        );

        return baseItems;
      });

      setGenerationStates(normalized.generationStates);
      setIsProcessing(busy);
    });

    statusSub("conversation_status", (data) => {
      const busy =
        data.status === "initializing" || data.status === "in_progress";
      setIsProcessing(busy);
      setItems((prev) => {
        const hasProcessing = prev.some((i) => i.kind === "processing");
        if (busy) {
          return hasProcessing ? prev : [...prev, { kind: "processing" }];
        }
        return prev.filter((i) => i.kind !== "processing");
      });
    });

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
            (item as { kind: "agent"; message: AgentMessage }).message.id ===
              messageId
              ? {
                  ...item,
                  message: {
                    ...(item as { kind: "agent"; message: AgentMessage })
                      .message,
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
        const resumeId =
          (data.messageId as string | undefined) || `msg-resume-${Date.now()}`;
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
            (i as { kind: "agent"; message: AgentMessage }).message.id ===
              activeId,
        );
        if (idx < 0) return base;
        const item = base[idx] as { kind: "agent"; message: AgentMessage };
        const next = [...base];
        next[idx] = {
          kind: "agent",
          message: {
            ...item.message,
            content: item.message.content + delta,
            isStreaming: true,
          },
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
            (i as { kind: "agent"; message: AgentMessage }).message.id ===
              activeId,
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
      const pipelinePrefix =
        pipelineEventPrefix || getPipelinePrefixFromAction(ga);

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
            if (
              data?.section_id !== undefined &&
              data.section_id !== sectionId
            ) {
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
            stages: stagesTemplate.map((s) => ({
              ...s,
              sections: [...s.sections],
            })),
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
        } else if (
          data.stage === "planning" ||
          data.stage === "validation_planning"
        ) {
          const paused = (data.questions_count ?? 0) > 0;
          const stageKey =
            data.stage === "validation_planning"
              ? "validation_planning"
              : "planning";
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
        const validationSummary = buildValidationSummary(data);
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
              validationSummary,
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

    let requestedSnapshot = false;
    const requestConversationSnapshot = () => {
      if (
        requestedSnapshot ||
        conversationId === undefined ||
        !websocketService.isConnected
      ) {
        return;
      }
      requestedSnapshot = true;
      websocketService.getConversationStatus(conversationId);
    };

    unsubs.push(
      websocketService.onStateChange((state) => {
        if (state === "open") {
          requestConversationSnapshot();
        } else {
          // Reset so the snapshot is re-requested after a reconnect,
          // allowing the client to recover any events missed during disconnection.
          requestedSnapshot = false;
        }
      }),
    );
    websocketService.connect();
    requestConversationSnapshot();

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

  // ── Older message pagination ─────────────────────────────────────────────────

  const loadOlderMessages = useCallback(async () => {
    if (
      !conversationId ||
      isLoadingOlderRef.current ||
      !hasMoreOlder ||
      !oldestTimestamp
    ) {
      return;
    }

    isLoadingOlderRef.current = true;
    setIsLoadingOlder(true);
    setOlderLoadError(null);

    try {
      const page = await getProtocolConversation(
        deliverableId,
        conversationId,
        {
          limit: MESSAGE_PAGE_SIZE,
          beforeTimestamp: oldestTimestamp,
        },
      );
      const olderMessages = Array.isArray(page?.messages)
        ? (page.messages as InitialMessage[])
        : [];
      const normalized = normalizeInitialMessages(olderMessages);

      if (normalized.items.length > 0) {
        setItems((prev) => prependUniqueStreamItems(normalized.items, prev));
        setGenerationStates((prev) => ({
          ...normalized.generationStates,
          ...prev,
        }));
      }

      const nextOldestTimestamp =
        (page?.oldest_timestamp as string | null | undefined) ??
        getOldestVisibleTimestamp(olderMessages);
      if (nextOldestTimestamp) {
        setOldestTimestamp(nextOldestTimestamp);
      }
      setHasMoreOlder(Boolean(page?.has_more) && olderMessages.length > 0);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to load older messages.";
      setOlderLoadError(message);
    } finally {
      isLoadingOlderRef.current = false;
      setIsLoadingOlder(false);
    }
  }, [conversationId, deliverableId, hasMoreOlder, oldestTimestamp]);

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
        metadata: {
          ...(datahubIds.length > 0 && { data_hub_ids: datahubIds }),
          ...(kbIds.length > 0 && { kb_ids: kbIds }),
        },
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
    activeAgentMessageIdRef.current = null;
    thinkingBufferRef.current = "";
    toolQueryBufRef.current.clear();
    setItems(normalized.items);
    setGenerationStates(normalized.generationStates);
    setIsProcessing(normalized.isProcessing);
    setHasMoreOlder(false);
    isLoadingOlderRef.current = false;
    setIsLoadingOlder(false);
    setOlderLoadError(null);
    setOldestTimestamp(getOldestVisibleTimestamp(newMessages));
  }, []);

  return {
    items,
    isProcessing,
    generationStates,
    hasMoreOlder,
    isLoadingOlder,
    olderLoadError,
    loadOlderMessages,
    sendMessage,
    resetMessages,
  };
}
