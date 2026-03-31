// ─── Primitive types ──────────────────────────────────────────────────────────

export type StageStatus = "pending" | "in_progress" | "completed" | "warning" | "failed";

// ─── Chat message building blocks ─────────────────────────────────────────────

export interface ThinkingBlock {
  id: string;
  content: string;
}

export interface ToolCall {
  id: string;
  name: string;
  displayName?: string;
  query: string;
  result?: string;
  isComplete: boolean;
}

export interface MessageMetadata {
  follow_up_questions?: string[];
  references_list?: string[];
  progress_updates?: string[];
}

// ─── Chat message variants ────────────────────────────────────────────────────

export interface UserMessage {
  id: string;
  role: "user";
  content: string;
  createdAt: string;
}

export interface AgentMessage {
  id: string;
  role: "agent";
  content: string;
  createdAt: string;
  isStreaming: boolean;
  thinkingBlocks: ThinkingBlock[];
  toolCalls: ToolCall[];
  metadata?: MessageMetadata;
}

// ─── Generation pipeline types ────────────────────────────────────────────────

export interface GenerationSection {
  name: string;
  status: StageStatus;
  confidence?: number;
  uncertainFields?: string[];
  error?: string;
}

export interface GenerationStage {
  key: string;
  label: string;
  status: StageStatus;
  confidence?: number;
  issuesCount?: number;
  sections: GenerationSection[];
}

export type GenerationStatus =
  | "idle"
  | "starting"
  | "running"
  | "awaiting_user"
  | "complete"
  | "error";

export interface GenerationState {
  status: GenerationStatus;
  jobId: number | null;
  progressPct: number;
  progressLabel: string;
  stages: GenerationStage[];
  error: string | null;
  s3Key: string | null;
  documentUrl: string | null;
  awaitingQuestions: string[];
  questionMode: "free_text" | "confirm_reject";
}

// ─── Unified stream items (what StreamMessageList renders) ────────────────────

export type StreamItem =
  | { kind: "user"; message: UserMessage }
  | { kind: "agent"; message: AgentMessage }
  | { kind: "processing"; thinkingText: string; toolCalls: ToolCall[] }
  | { kind: "generation" };

// ─── Action constants ─────────────────────────────────────────────────────────

export const CHAT_ACTION = "my_trials_deliverables_send_chat" as const;
export const GENERATE_DOC_ACTION = "my_trials_deliverables_generate_doc" as const;
export const GENERATE_EXISTING_ACTION =
  "my_trials_deliverables_generate_existing_doc" as const;

// ─── Generation stage presets ─────────────────────────────────────────────────

export const INITIAL_GEN_STAGES: GenerationStage[] = [
  { key: "planning", label: "Planning", status: "pending", sections: [] },
  { key: "building", label: "Building Document", status: "pending", sections: [] },
  { key: "consistency_review", label: "Consistency Review", status: "pending", sections: [] },
];

export const EXISTING_DOC_GEN_STAGES: GenerationStage[] = [
  { key: "planning", label: "Planning", status: "pending", sections: [] },
  { key: "template_patching", label: "Patching Document", status: "pending", sections: [] },
];

export const IDLE_GENERATION_STATE: GenerationState = {
  status: "idle",
  jobId: null,
  progressPct: 0,
  progressLabel: "",
  stages: INITIAL_GEN_STAGES,
  error: null,
  s3Key: null,
  documentUrl: null,
  awaitingQuestions: [],
  questionMode: "free_text",
};

export const PROGRESS_LABEL_MAP: Record<string, string> = {
  planning: "AI is planning the document…",
  planning_complete: "Planning complete",
  paused_for_input: "Waiting for your confirmation…",
  in_progress: "Generating sections…",
  section_generation: "Generating document sections…",
  reviewing: "Running consistency review…",
  consistency_review: "Running consistency review…",
  template_patching: "Patching document…",
  template_patch: "Patching document…",
};

// ─── Initial message shape (from REST API) ────────────────────────────────────

/**
 * Raw message row returned by `enterProtocolSectionChat`.
 *
 * `message_type` drives how we render each row:
 *  - user_input   → user bubble
 *  - agent_thinking → collapsible thinking block (grouped with its turn)
 *  - tool_call    → tool call pill (grouped with its turn)
 *  - tool_result  → result attached to matching tool_call (grouped with its turn)
 *  - agent_final  → main agent reply bubble; carries `metadata`
 *
 * All rows belonging to one request/response cycle share the same `turn_group_id`.
 * We group them into a single `AgentMessage` with populated `thinkingBlocks` /
 * `toolCalls` so the history renders identically to a live streaming turn.
 */
export interface InitialMessage {
  id: string | number;
  role: string;
  content: string;
  created_at: string;
  metadata?: MessageMetadata;
  message_type?: "user_input" | "agent_thinking" | "tool_call" | "tool_result" | "agent_final";
  turn_group_id?: string | null;
  tool_name?: string | null;
}
