import { useCallback, useEffect, useRef, useState } from "react";
import { websocketService } from "@/services/websocket";
import {
  CHAT_ACTION,
  GENERATE_EXISTING_ACTION,
  IDLE_GENERATION_STATE,
  INITIAL_GEN_STAGES,
  EXISTING_DOC_GEN_STAGES,
  PROGRESS_LABEL_MAP,
  type AgentMessage,
  type GenerationSection,
  type GenerationStage,
  type GenerationState,
  type InitialMessage,
  type StageStatus,
  type StreamItem,
  type ThinkingBlock,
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

/**
 * Converts raw REST API messages into `StreamItem[]` for rendering.
 *
 * Agent rows that share a `turn_group_id` are collapsed into a single
 * `AgentMessage` that carries `thinkingBlocks` (from `agent_thinking` rows)
 * and `toolCalls` (from `tool_call` / `tool_result` row pairs) — exactly as
 * if the turn had been received over the live WebSocket stream.
 */
function normalizeInitialMessages(raw: InitialMessage[] = []): StreamItem[] {
  const result: StreamItem[] = [];
  const processedGroups = new Set<string>();

  for (const m of raw) {
    // ── User message ──────────────────────────────────────────────────────────
    if (m.role === "user" || m.message_type === "user_input") {
      const userMsg: UserMessage = {
        id: String(m.id),
        role: "user",
        content: m.content,
        createdAt: m.created_at,
      };
      result.push({ kind: "user", message: userMsg });
      continue;
    }

    // ── Agent turn group ──────────────────────────────────────────────────────
    if (m.turn_group_id) {
      if (processedGroups.has(m.turn_group_id)) continue; // already handled
      processedGroups.add(m.turn_group_id);

      const group = raw.filter((r) => r.turn_group_id === m.turn_group_id);

      // Thinking blocks — one per `agent_thinking` row
      const thinkingBlocks: ThinkingBlock[] = group
        .filter((r) => r.message_type === "agent_thinking")
        .map((r) => ({ id: `think-${r.id}`, content: r.content }));

      // Tool calls — pair each `tool_call` with its matching `tool_result`
      const toolCalls: ToolCall[] = group
        .filter((r) => r.message_type === "tool_call")
        .map((r) => {
          const resultRow = group.find(
            (res) =>
              res.message_type === "tool_result" &&
              res.tool_name === r.tool_name,
          );
          return {
            id: String(r.id),
            name: r.tool_name || r.content.slice(0, 60),
            displayName: r.tool_name ?? undefined,
            query: r.content,
            result: resultRow?.content,
            isComplete: !!resultRow,
          };
        });

      const finalRow = group.find((r) => r.message_type === "agent_final");

      const agentMsg: AgentMessage = {
        id: finalRow ? String(finalRow.id) : `group-${m.turn_group_id}`,
        role: "agent",
        content: finalRow?.content ?? "",
        createdAt: finalRow?.created_at ?? m.created_at,
        isStreaming: false,
        thinkingBlocks,
        toolCalls,
        metadata: finalRow?.metadata,
      };
      result.push({ kind: "agent", message: agentMsg });
      continue;
    }

    // ── Agent message without turn_group_id (legacy / fallback) ───────────────
    const agentMsg: AgentMessage = {
      id: String(m.id),
      role: "agent",
      content: m.content,
      createdAt: m.created_at,
      isStreaming: false,
      thinkingBlocks: [],
      toolCalls: [],
      metadata: m.metadata,
    };
    result.push({ kind: "agent", message: agentMsg });
  }

  return result;
}

// ─── Hook options ─────────────────────────────────────────────────────────────

export interface UseStreamChatOptions {
  /** WS action for chat (default: CHAT_ACTION) */
  chatAction?: string;
  /** WS action for generation doc (optional) */
  generateAction?: string;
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
  conversationId,
  deliverableId,
  sectionId,
  initialMessages = [],
  initialIsProcessing = false,
}: UseStreamChatOptions) {
  const [items, setItems] = useState<StreamItem[]>(() => {
    const base = normalizeInitialMessages(initialMessages);
    // When the conversation is already in-progress (second-tab scenario), seed a
    // processing item so the pulsing indicator appears immediately on mount.
    return initialIsProcessing
      ? [
          ...base,
          { kind: "processing" as const, thinkingText: "", toolCalls: [] },
        ]
      : base;
  });
  const [isProcessing, setIsProcessing] = useState(initialIsProcessing);
  const [generationState, setGenerationState] = useState<GenerationState>(
    IDLE_GENERATION_STATE,
  );

  // ── Refs for buffering events that arrive before TEXT_MESSAGE_START ─────────
  const thinkingBufferRef = useRef("");
  const pendingThinkingBlocksRef = useRef<ThinkingBlock[]>([]);
  const pendingToolCallsRef = useRef<ToolCall[]>([]);
  const toolQueryBufRef = useRef(new Map<string, string>());

  // ── Item updaters ───────────────────────────────────────────────────────────

  const updateProcessingItem = useCallback(
    (
      updater: (item: {
        kind: "processing";
        thinkingText: string;
        toolCalls: ToolCall[];
      }) => StreamItem,
    ) => {
      setItems((prev) => {
        const idx = findLastIndex(prev, (i) => i.kind === "processing");
        if (idx < 0) return prev;
        const next = [...prev];
        next[idx] = updater(prev[idx] as any);
        return next;
      });
    },
    [],
  );

  const updateLastAgentMessage = useCallback(
    (updater: (msg: AgentMessage) => AgentMessage) => {
      setItems((prev) => {
        const idx = findLastIndex(prev, (i) => i.kind === "agent");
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
   * Mark every still-pending tool call (isComplete: false) as complete.
   * Called whenever the stream ends so that tool calls whose TOOL_CALL_RESULT
   * event never arrived (e.g. the backend skipped it) don't spin forever.
   */
  const finalizeAllToolCalls = useCallback(() => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.kind === "processing") {
          const hasPending = item.toolCalls.some((tc) => !tc.isComplete);
          if (!hasPending) return item;
          return {
            ...item,
            toolCalls: item.toolCalls.map((tc) =>
              tc.isComplete ? tc : { ...tc, isComplete: true },
            ),
          };
        }
        if (item.kind === "agent") {
          const hasPending = item.message.toolCalls.some(
            (tc) => !tc.isComplete,
          );
          if (!hasPending) return item;
          return {
            ...item,
            message: {
              ...item.message,
              toolCalls: item.message.toolCalls.map((tc) =>
                tc.isComplete ? tc : { ...tc, isComplete: true },
              ),
            },
          };
        }
        return item;
      }),
    );
  }, []);

  // ── Generation stage updater ────────────────────────────────────────────────

  const updateGenStage = useCallback(
    (key: string, updater: (s: GenerationStage) => GenerationStage) => {
      setGenerationState((prev) => ({
        ...prev,
        stages: prev.stages.map((s) => (s.key === key ? updater(s) : s)),
      }));
    },
    [],
  );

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
        // Reset buffers for fresh turn
        thinkingBufferRef.current = "";
        pendingThinkingBlocksRef.current = [];
        pendingToolCallsRef.current = [];
        toolQueryBufRef.current.clear();
        setItems((prev) => {
          if (prev.some((i) => i.kind === "processing")) return prev;
          return [
            ...prev,
            { kind: "processing", thinkingText: "", toolCalls: [] },
          ];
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

    // Thinking accumulation — live update on processing item
    chatSub("THINKING_TEXT_MESSAGE_CONTENT", (data) => {
      // Guard: if browser was refreshed mid-stream, re-lock the input
      setIsProcessing(true);
      thinkingBufferRef.current += data.delta || "";
      updateProcessingItem((item) => ({
        ...item,
        thinkingText: thinkingBufferRef.current,
      }));
    });

    chatSub("THINKING_END", () => {
      setIsProcessing(true);
      const content = thinkingBufferRef.current.trim();
      thinkingBufferRef.current = "";
      if (!content) return;
      pendingThinkingBlocksRef.current.push({
        id: `think-${Date.now()}`,
        content,
      });
      // Clear live text from processing item
      updateProcessingItem((item) => ({ ...item, thinkingText: "" }));
    });

    // Tool call events — accumulate in processing item + refs
    chatSub("TOOL_CALL_START", (data) => {
      if (
        !data.toolCallId ||
        data.toolCallName === "display_follow_up_questions"
      )
        return;
      // Guard: if browser was refreshed mid-stream, re-lock the input
      setIsProcessing(true);
      const tc: ToolCall = {
        id: data.toolCallId,
        name: data.toolCallName || "",
        displayName: data.toolCallDisplayName,
        query: "",
        isComplete: false,
      };
      pendingToolCallsRef.current.push(tc);
      toolQueryBufRef.current.set(data.toolCallId, "");
      updateProcessingItem((item) => ({
        ...item,
        toolCalls: [...item.toolCalls, tc],
      }));
    });

    chatSub("TOOL_CALL_ARGS", (data) => {
      if (!data.toolCallId) return;
      setIsProcessing(true);
      const prev = toolQueryBufRef.current.get(data.toolCallId) || "";
      const next = prev + (data.delta || "");
      toolQueryBufRef.current.set(data.toolCallId, next);
      updateProcessingItem((item) => ({
        ...item,
        toolCalls: item.toolCalls.map((tc) =>
          tc.id === data.toolCallId ? { ...tc, query: next } : tc,
        ),
      }));
    });

    chatSub("TOOL_CALL_RESULT", (data) => {
      if (!data.toolCallId) return;
      setIsProcessing(true);
      const query = toolQueryBufRef.current.get(data.toolCallId) || "";
      // Update pending refs
      pendingToolCallsRef.current = pendingToolCallsRef.current.map((tc) =>
        tc.id === data.toolCallId
          ? { ...tc, query, result: data.content, isComplete: true }
          : tc,
      );
      updateProcessingItem((item) => ({
        ...item,
        toolCalls: item.toolCalls.map((tc) =>
          tc.id === data.toolCallId
            ? { ...tc, query, result: data.content, isComplete: true }
            : tc,
        ),
      }));
    });

    // Text message start — promote processing → streaming agent message
    // Guard: also re-locks the input if the page was refreshed mid-stream
    chatSub("TEXT_MESSAGE_START", (data) => {
      setIsProcessing(true);
      const messageId = data.messageId || `msg-${Date.now()}`;
      const thinkingBlocks = [...pendingThinkingBlocksRef.current];
      pendingThinkingBlocksRef.current = [];
      setItems((prev) => {
        const processingItem = prev.find(
          (
            i,
          ): i is {
            kind: "processing";
            thinkingText: string;
            toolCalls: ToolCall[];
          } => i.kind === "processing",
        );
        const toolCalls = processingItem?.toolCalls ?? [];
        const newMsg: AgentMessage = {
          id: messageId,
          role: "agent",
          content: "",
          createdAt: new Date().toISOString(),
          isStreaming: true,
          thinkingBlocks,
          toolCalls,
        };
        return [
          ...prev.filter((i) => i.kind !== "processing"),
          { kind: "agent", message: newMsg },
        ];
      });
    });

    chatSub("TEXT_MESSAGE_CONTENT", (data) => {
      const delta = data.delta || "";
      if (!delta) return;
      // Guard: covers the case where refresh happens after TEXT_MESSAGE_START
      setIsProcessing(true);
      updateLastAgentMessage((msg) => ({
        ...msg,
        content: msg.content + delta,
      }));
    });

    chatSub("TEXT_MESSAGE_END", () => {
      updateLastAgentMessage((msg) => ({ ...msg, isStreaming: false }));
    });

    chatSub("done", (data) => {
      finalizeAllToolCalls();
      setIsProcessing(false);
      setItems((prev) => {
        const filtered = prev.filter((i) => i.kind !== "processing");
        const idx = findLastIndex(filtered, (i) => i.kind === "agent");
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
      setItems((prev) => prev.filter((i) => i.kind !== "processing"));
    });

    // ── Generation stream ─────────────────────────────────────────────────────

    if (generateAction) {
      const ga = generateAction;
      const genSub = (type: string, handler: (d: any) => void) => {
        sub(ga, type, handler);
        if (ga !== GENERATE_EXISTING_ACTION)
          sub(GENERATE_EXISTING_ACTION, type, handler);
      };

      genSub("generation_started", (data) => {
        setIsProcessing(true);
        // Check the event's own `action` field first (most reliable).
        // Fall back to comparing `ga` in case the backend omits `action`.
        const isExisting =
          data.action === GENERATE_EXISTING_ACTION ||
          ga === GENERATE_EXISTING_ACTION;
        setGenerationState((prev) => ({
          ...IDLE_GENERATION_STATE,
          status: "running",
          jobId: prev.jobId,
          stages: isExisting ? EXISTING_DOC_GEN_STAGES : INITIAL_GEN_STAGES,
        }));
        setItems((prev) =>
          prev.some((i) => i.kind === "generation")
            ? prev
            : [...prev, { kind: "generation" }],
        );
      });

      genSub("generation_job_status", (data) => {
        setGenerationState((prev) => ({
          ...prev,
          progressPct:
            typeof data.progress_pct === "number"
              ? data.progress_pct
              : prev.progressPct,
          progressLabel:
            PROGRESS_LABEL_MAP[data.status] ||
            data.status ||
            prev.progressLabel,
        }));
      });

      genSub("generation_stage_start", (data) => {
        // Guard: re-locks input if browser was refreshed mid-generation
        setIsProcessing(true);
        if (data.stage === "section_generation" && data.section_name) {
          // Update / add section inside "building" stage
          updateGenStage("building", (s) => {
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
          updateGenStage(data.stage, (s) => ({
            ...s,
            status: "in_progress" as StageStatus,
          }));
        }
      });

      genSub("generation_stage_complete", (data) => {
        if (data.stage === "section_generation" && data.section_name) {
          updateGenStage("building", (s) => {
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
        } else if (data.stage === "planning") {
          const paused = (data.questions_count ?? 0) > 0;
          updateGenStage("planning", (s) => ({
            ...s,
            status: (paused ? "warning" : "completed") as StageStatus,
            confidence: data.overall_confidence,
          }));
        } else {
          updateGenStage(data.stage, (s) => ({
            ...s,
            status: (data.has_errors ? "warning" : "completed") as StageStatus,
            issuesCount: data.issues_count,
          }));
        }
      });

      genSub("generation_tool_call", () => {
        // tool calls for generation are tracked in generationState via stage events;
        // no separate item needed here — the GenerationCard shows stage progress
      });

      genSub("awaiting_user", (data) => {
        setIsProcessing(true);
        setGenerationState((prev) => ({
          ...prev,
          status: "awaiting_user",
          awaitingQuestions: data.questions || [],
          questionMode: "free_text",
        }));
      });

      genSub("generation_question", (data) => {
        setIsProcessing(true);
        setGenerationState((prev) => ({
          ...prev,
          status: "awaiting_user",
          awaitingQuestions: data.questions || [],
          questionMode: "confirm_reject",
        }));
      });

      genSub("generation_complete", (data) => {
        setIsProcessing(false);
        setGenerationState((prev) => ({
          ...prev,
          status: "complete",
          progressPct: 100,
          progressLabel: "Document ready",
          s3Key: data.s3_key || null,
          documentUrl: data.file_path || null,
          // Close any still-open stages
          stages: prev.stages.map((s) =>
            s.status === "pending" || s.status === "in_progress"
              ? { ...s, status: "completed" as StageStatus }
              : s,
          ),
        }));
      });

      genSub("generation_error", (data) => {
        setIsProcessing(false);
        setGenerationState((prev) => ({
          ...prev,
          status: "error",
          error: data.error || "An unknown error occurred",
        }));
      });
    }

    return () => unsubs.forEach((u) => u());
  }, [
    chatAction,
    generateAction,
    conversationId,
    deliverableId,
    sectionId,
    updateProcessingItem,
    updateLastAgentMessage,
    updateGenStage,
    finalizeAllToolCalls,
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
        { kind: "processing", thinkingText: "", toolCalls: [] },
      ]);

      // Reset per-turn buffers
      thinkingBufferRef.current = "";
      pendingThinkingBlocksRef.current = [];
      pendingToolCallsRef.current = [];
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
    setItems(normalizeInitialMessages(newMessages));
    setIsProcessing(false);
  }, []);

  return {
    items,
    isProcessing,
    generationState,
    sendMessage,
    resetMessages,
  };
}
