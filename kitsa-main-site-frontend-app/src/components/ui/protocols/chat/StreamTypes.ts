// ─── Primitive types ──────────────────────────────────────────────────────────

export type StageStatus =
  | "pending"
  | "in_progress"
  | "completed"
  | "warning"
  | "failed";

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
  data_hub_ids?: number[];
  kb_ids?: number[];
  [key: string]: unknown;
}

// ─── Chat message variants ────────────────────────────────────────────────────

export interface UserMessage {
  id: string;
  role: "user";
  content: string;
  createdAt: string;
  metadata?: MessageMetadata;
}

export interface AgentMessage {
  id: string;
  role: "agent";
  content: string;
  createdAt: string;
  isStreaming: boolean;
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

export interface GenerationToolCall {
  toolName: string;
  inputSummary: string;
  outputSummary: string;
}

export interface ValidationCompletionSummary {
  total_findings?: number;
  critical_count?: number;
  major_count?: number;
  overall_assessment?: string;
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
  toolCalls: GenerationToolCall[];
  validationSummary: ValidationCompletionSummary | null;
}

export type GenerationStateMap = Record<number, GenerationState>;

// ─── Unified stream items (what StreamMessageList renders) ────────────────────

export type StreamItem =
  | { kind: "user"; message: UserMessage }
  | { kind: "thinking"; id: string; content: string; isStreaming: boolean }
  | { kind: "tool_result"; toolCall: ToolCall }
  | { kind: "agent"; message: AgentMessage }
  | { kind: "processing" }
  | { kind: "generation"; jobId: number };

// ─── Action constants ─────────────────────────────────────────────────────────

export const CHAT_ACTION = "my_trials_deliverables_send_chat" as const;
export const GENERATE_DOC_ACTION =
  "my_trials_deliverables_generate_doc" as const;
export const VALIDATE_DOC_ACTION = "my_trials_deliverables_validate" as const;
export const GENERATE_EXISTING_ACTION =
  "my_trials_deliverables_generate_existing_doc" as const;

// ─── Generation stage presets ─────────────────────────────────────────────────

export const INITIAL_GEN_STAGES: GenerationStage[] = [
  { key: "planning", label: "Planning", status: "pending", sections: [] },
  {
    key: "building",
    label: "Building Document",
    status: "pending",
    sections: [],
  },
  {
    key: "consistency_review",
    label: "Consistency Review",
    status: "pending",
    sections: [],
  },
];

/** Stages for protocol validation pipeline (`validation_*` WS + history). */
export const INITIAL_VALIDATION_STAGES: GenerationStage[] = [
  {
    key: "validation_planning",
    label: "Validation planning",
    status: "pending",
    sections: [],
  },
  {
    key: "building",
    label: "Validation",
    status: "pending",
    sections: [],
  },
  {
    key: "consistency_review",
    label: "Consistency review",
    status: "pending",
    sections: [],
  },
];

export const EXISTING_DOC_GEN_STAGES: GenerationStage[] = [
  { key: "planning", label: "Planning", status: "pending", sections: [] },
  {
    key: "template_patching",
    label: "Patching Document",
    status: "pending",
    sections: [],
  },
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
  toolCalls: [],
  validationSummary: null,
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

/** Extra labels for `validation_job_status` / stages (merged over PROGRESS_LABEL_MAP when prefix is validation). */
export const VALIDATION_PROGRESS_LABEL_MAP: Record<string, string> = {
  planning: "Running validation planning…",
  planning_complete: "Planning complete",
  validation_planning: "Running validation planning…",
  in_progress: "Validation in progress…",
  complete: "Validation complete",
};

// ─── Initial message shape (from REST API) ────────────────────────────────────

/**
 * Raw message row returned by `enterProtocolSectionChat`.
 *
 * Rows are emitted as sequential `StreamItem`s in the exact order the API
 * returns them — mirroring how live WS events arrive:
 *  - user_input    → { kind: "user" }
 *  - agent_thinking → { kind: "thinking" }
 *  - tool_call     → skipped (no renderable content; tool_name/result on tool_result)
 *  - tool_result   → { kind: "tool_result" }
 *  - agent_final   → { kind: "agent" }  carries `metadata`
 */
export interface InitialMessage {
  id?: string | number | null;
  role: string;
  content: string;
  created_at: string;
  metadata?: MessageMetadata;
  message_type?:
    | "user_input"
    | "agent_thinking"
    | "tool_call"
    | "tool_result"
    | "agent_text"
    | "agent_final"
    | "agent_error"
    | "pipeline_event";
  turn_group_id?: string | null;
  tool_name?: string | null;
  sequence_order?: number | null;
}
