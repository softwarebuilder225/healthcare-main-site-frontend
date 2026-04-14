// ─── Agent panel / generation ──────────────────────────────────────────────────
export type StageStatus = "pending" | "in_progress" | "completed" | "warning" | "failed";

// ─── Message history (ChatGPT-style event log) ────────────────────────────────
export type HistoryEntryKind =
  | "started"
  | "stage"        // one entry per stage — updated in place (start → complete)
  | "questions"
  | "tool_call"
  | "error"
  | "complete";

export type HistoryStageStatus = "in_progress" | "completed" | "warning" | "failed";

// Sub-entry for each document section within the "building" stage card
export interface HistorySectionEntry {
  name: string;
  status: HistoryStageStatus;
  confidence?: number;
  hasErrors?: boolean;
  timestamp: string;
}

export interface HistoryEntry {
  id: string;
  kind: HistoryEntryKind;
  timestamp: string;       // wall-clock time when stage started
  startedMs: number;       // Date.now() at start — for duration calc
  completedMs?: number;    // Date.now() at complete
  // "stage"
  stage?: string;          // raw key: "planning" | "building" | "consistency_review" | ...
  stageLabel?: string;
  stageStatus?: HistoryStageStatus;
  confidence?: number;
  questionsCount?: number; // planning: drives "needs input" badge
  issuesCount?: number;    // consistency_review: display-only
  hasErrors?: boolean;
  sections?: HistorySectionEntry[]; // building stage: nested per-section rows
  // "questions"
  questions?: string[];
  // "tool_call"
  toolName?: string;
  inputSummary?: string;
  outputSummary?: string;
  // "error" | "complete"
  message?: string;
}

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
export const WS_ACTION_EXISTING = "my_trials_deliverables_generate_existing_doc";

export const INITIAL_STAGES: GenerationStage[] = [
  { key: "planning", label: "Planning", status: "pending" },
  { key: "building", label: "Building Document", status: "pending" },
  { key: "consistency_review", label: "Consistency Review", status: "pending" },
];

// Stages for the existing-doc pipeline initial run (planning → pause → patching).
export const EXISTING_DOC_INITIAL_STAGES: GenerationStage[] = [
  { key: "planning", label: "Planning", status: "pending" },
  { key: "template_patching", label: "Patching Document", status: "pending" },
];

// Stages shown when the existing-doc pipeline resumes after user confirmation.
// The resume flow skips planning and goes straight to patching.
export const EXISTING_DOC_RESUME_STAGES: GenerationStage[] = [
  { key: "template_patching", label: "Patching Document", status: "pending" },
];

export const PROGRESS_LABEL_MAP: Record<string, string> = {
  planning: "AI is planning the document…",
  planning_complete: "Planning complete",
  paused_for_input: "Waiting for your confirmation…",
  in_progress: "Generating sections…",
  section_generation: "Generating document sections…",
  consistency_review: "Running consistency review…",
  reviewing: "Running consistency review…",
  template_patching: "Patching document sections…",
  template_patch: "Patching document sections…",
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

