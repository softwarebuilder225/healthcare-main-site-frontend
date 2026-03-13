// ─── Agent panel / generation ──────────────────────────────────────────────────
export type StageStatus = "pending" | "in_progress" | "completed" | "warning" | "failed";

export type GenerationStatus =
  | "idle"
  | "starting"
  | "running"
  | "awaiting_user"
  | "complete"
  | "error"
  | "cancelled";

export interface GenerationStage {
  key: string;
  label: string;
  status: StageStatus;
  confidence?: number;
  uncertainFields?: string[];
  errorMsg?: string;
  issuesCount?: number;
}

export interface ActivityItem {
  toolName: string;
  inputSummary?: string;
  outputSummary?: string;
  time: string;
}

// ─── WS constants ─────────────────────────────────────────────────────────────
export const WS_ACTION = "my_trials_deliverables_generate_doc";

export const INITIAL_STAGES: GenerationStage[] = [
  { key: "planning", label: "Planning", status: "pending" },
  { key: "building", label: "Building Document", status: "pending" },
  { key: "consistency_review", label: "Consistency Review", status: "pending" },
];

export const PROGRESS_LABEL_MAP: Record<string, string> = {
  planning: "AI is planning the document…",
  planning_complete: "Planning complete",
  paused_for_input: "Waiting for your confirmation…",
  in_progress: "Generating sections…",
  section_generation: "Generating document sections…",
  consistency_review: "Running consistency review…",
  reviewing: "Running consistency review…",
};

export const TOOL_ICON_MAP: Record<string, string> = {
  search_knowledge_base: "mdi:magnify",
  validate_section_quality: "mdi:shield-check-outline",
};

export const JOB_STATUS_MAP: Record<string, GenerationStatus> = {
  pending: "starting",
  planning: "running",
  in_progress: "running",
  reviewing: "running",
  awaiting_user: "awaiting_user",
  completed: "complete",
  failed: "error",
  cancelled: "cancelled",
};

