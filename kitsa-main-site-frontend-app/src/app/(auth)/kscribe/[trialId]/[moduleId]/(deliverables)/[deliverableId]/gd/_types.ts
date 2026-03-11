import type { FilterField } from "@/types";

// ─── Document row ──────────────────────────────────────────────────────────────
export type GDDocument = {
  id: number;
  document_title: string;
  status: string;
  in_kb?: boolean;
};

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

// ─── Table ─────────────────────────────────────────────────────────────────────
export const MOCK_STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "in_review", label: "In Review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export const MOCK_DOCUMENTS: GDDocument[] = [
  { id: 1, document_title: "Informed Consent Form", status: "approved", in_kb: true },
  { id: 2, document_title: "Protocol Synopsis", status: "in_review", in_kb: false },
  { id: 3, document_title: "Statistical Analysis Plan", status: "draft", in_kb: false },
  { id: 4, document_title: "Investigator Brochure", status: "approved", in_kb: true },
  { id: 5, document_title: "Site Initiation Visit Report", status: "in_review", in_kb: false },
];

export const FILTERS_STORAGE_KEY = "kscribe-trial-sections-gd-table-filters";

export const defaultFilters: FilterField[] = [
  {
    key: "search",
    label: "Search Term",
    chipLabel: "Search Term",
    type: "text" as const,
    value: "",
  },
  {
    key: "status",
    label: "Status",
    chipLabel: "Status",
    type: "autocomplete" as const,
    value: [],
    options: MOCK_STATUS_OPTIONS,
  },
];
