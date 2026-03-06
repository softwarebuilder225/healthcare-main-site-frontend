import { SimplifiedUserDetails } from "./user";

export interface TrialInfoResponse {
  type: "trial_info";
  trialId: string;
  phase: string;
  title: string;
  conditions: string;
  primaryObjectives: string;
  secondaryObjectives: string;
  background: string;
  rationale: string;
  targetDemographic: string;
  inclusionCriteria: string[];
  exclusionCriteria: string[];
  relevantTrials: string[];
}

export interface StudyDesignSimple {
  masking: string;
  allocation: string;
}

export interface TrialInfo {
  trial_title: string;
  conditions: string[];
  background_scientific: string;
  trial_rationale: string;
  trial_constraints: string;
  target_demographic: object;
  primary_indication?: string;
  study_phase: string;
  study_type: string;
  intervention_model?: string;
  primary_purpose?: string;
  study_design: StudyDesignSimple;
}

export interface Protocol {
  id: number;
  org_id: number;
  deliverable_id: number;
  deliverable_uq_id: string;
  trial_id: string;
  trial_nct_id: string;
  trial_info?: TrialInfo;
  protocol_uq_id: string;
  protocol_version_name: string;
  status: string;
  notes?: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface NewProtocolMemberFormData {
  user_id: number;
  role: string;
  can_edit: boolean;
  can_manage_team: boolean;
}

export interface UpdateProtocolMemberFormData {
  role: string;
  can_edit: boolean;
  can_manage_team: boolean;
}

export interface ProtocolTeamMember {
  user_id: number;
  role: string;
  can_edit: boolean;
  can_manage_team: boolean;
  created_at?: string | null;
  details: SimplifiedUserDetails;
}

export interface ProtocolDetails {
  background_scientific: string;
  conditions: string[];
  created_at: string;
  id: number;
  intervention_model?: any;
  notes?: string;
  org_id: number;
  primary_indication?: any;
  primary_purpose?: any;
  protocol_uq_id: string;
  protocol_version_name: string;
  status: string;
  study_design: StudyDesignSimple;
  study_phase: string;
  study_type: string;
  tags: string[];
  target_demographic: any;
  trial_constraints: string;
  trial_id: string;
  trial_rationale: string;
  trial_title: string;
  team_members: ProtocolTeamMember[];
  updated_at: string;
}

export interface SectionInfo {
  id: number;
  info_type: string;
  info_content: string;
  info_metadata?: object;
  created_at: string;
  updated_at: string;
}

export interface ProtocolSection {
  id: number;
  protocol_id: number;
  title: string;
  section_number: number;
  section_type: string;
  info_count: number;
  notes?: string;
  has_additional_info: boolean;
  status: string;
  section_info: SectionInfo[];
  tags?: string[];
  workflow_instances: WorkflowStageInstance[];
  created_at: string;
  updated_at: string;
}

export interface ProtocolSectionContent {
  id: number;
  section_id: number;
  protocol_id: number;
  version_number: number;
  version_name?: string;
  content: string;
  is_current: boolean;
  status: string;
  can_edit: boolean;
  is_locked: boolean;
  locked_by?: number;
  created_at?: string;
  updated_at?: string;
}

export interface WorkflowStageAction {
  label: string;
  stage_id?: number;
  stage_name: string;
  requires_comment?: boolean;
}

export interface WorkflowStage {
  // New workflow identifiers
  stage_id?: number;
  workflow_id?: number;

  // Legacy / instance identifiers (kept for compatibility)
  stage_instance_id?: number;
  workflow_stage_id?: number;

  stage_name: string;
  stage_type: string;

  // Order fields (API may use either)
  stage_order?: number;
  sequence_order?: number;

  description: string;
  is_current: boolean;
  is_editable: boolean;
  status: string;
  member_ids: number[];
  workflow_actions: Record<string, WorkflowStageAction>;
  user_is_assigned: boolean;
  min_approvers: number;
  max_approvers: number;
  can_skip: boolean;
}

export interface WorkflowStageInstance {
  id: number;
  workflow_stage_id: number;
  stage_name: string;
  stage_type: string;
  stage_order: number;
  member_ids: number[];
  status: string;
  is_required: boolean;
  can_skip: boolean;
  additional_metadata: any;
  created_at: string;
  updated_at: string;
}

export interface SectionEvent {
  id: number;
  section_id: number;
  content_version_id: number;
  version_number: number;
  version_name: string;
  content_status: string;
  action: string;
  user_id: number;
  user_details: SimplifiedUserDetails;
  from_status: string;
  to_status: string;
  from_stage_id: number;
  from_stage_name: string;
  from_stage_type: string;
  to_stage_id: number;
  to_stage_name: string;
  to_stage_type: string;
  comments: string;
  action_metadata?: any;
  timestamp: string;
  formatted_timestamp: string;
}

export interface KnowledgeBase {
  id: number;
  protocol_id: number;
  type: string;
  scope: string;
  // Title may be absent for some entries
  title?: string | null;
  // Unified URL (could be source_url or s3_url)
  url?: string | null;
  is_active: boolean;
  tags?: string[] | null;
  notes?: string | null;

  // Content-specific optional fields
  content_id?: number | null;
  nct_id?: string | null;
  file_name?: string | null;

  // Deprecated legacy fields (kept for backward compatibility)
  /** @deprecated Use type */
  source_type?: string | null;
  /** @deprecated Use url */
  source_url?: string | null;
}

export interface Message {
  id: number;
  role: string;
  content: string;
  created_at: string;
}

export interface WebsocketMessage {
  type: string;
  message: string;
}

export interface Conversation {
  conversation_id: number;
  is_new: boolean;
  has_more: boolean;
  status: string;
  chat_status?: string;
  title?: string;
  messages: Message[];
  message_count: number;
}

export interface ConversationDetailWrapper {
  conversation_id: number;
  conversation: Conversation;
  is_new: boolean;
}

export interface ConversationHistoryItem {
  conversation_id: number;
  title: string;
  last_updated: string;
  message_count: number;
}

export interface Comment {
  id: number;
  user: string;
  time: string;
  avatar: string;
  content: string;
  replies: Comment[];
}

export interface AnchorData {
  anchor_id: number;
  absolute_start: number;
  absolute_end: number;
  highlighted_text: string;
  status: string;
  confidence_score: number;
}

export interface SectionComment {
  id: number;
  comment_type: string;
  content_version_id: number;
  parent_comment_id: number | null;
  root_comment_id: number;
  depth_level: number;
  thread_position: number;
  commenter_id: number;
  commenter_email: string;
  comment_text: string;
  commenter_details: {
    name: string;
    email: string;
    profile_photo_thumbnail_url?: string;
  };
  reply_count: number;
  is_resolved: boolean;
  resolution_note: string | null;
  resolved_by: number | null;
  resolved_at: string | null;
  is_edited: boolean;
  edited_by: number | null;
  edited_at: string | null;
  is_deleted: boolean;
  anchor_data: AnchorData;
  created_at: string;
  created_by: number;
  updated_at: string;
  updated_by?: number | null;
  replies?: SectionComment[];
}

export interface ScenarioOptionsResponse {
  type: "scenario_options";
  options: string[];
}

export interface LoadingResponse {
  type: "loading";
  message: string;
}

export interface DocumentResponse {
  type: "document";
  fileName: string;
  fileSize: string;
}

export interface SuggestionResponse {
  type: "suggestion";
  suggestions: string[];
}

export type ResponseItem =
  | string
  | TrialInfoResponse
  | ScenarioOptionsResponse
  | LoadingResponse
  | DocumentResponse
  | SuggestionResponse;

export interface ChatMessage {
  query: string;
  response: ResponseItem[];
  isUser: boolean;
  timestamp: Date;
  showTyping?: boolean;
}

export interface ProtocolFormData {
  org_id: number;
  trial_id: string;
  protocol_version_name: string;
  workflow_definition_id: number;

  tags?: string[] | null;
  notes?: string | null | undefined;

  trial_title?: string | null | undefined;
  conditions?: string[] | null;
  background_scientific?: string | null | undefined;
  trial_rationale?: string | null | undefined;
  trial_constraints?: string | null | undefined;
  target_demographic?: object | null | undefined;
  primary_indication?: string | null | undefined;
  study_phase?: string | null | undefined;
  study_type?: string | null | undefined;
  intervention_model?: string | null | undefined;
  primary_purpose?: string | null | undefined;
  study_design?: object;
}

export type ConversationStep =
  | "initial"
  | "waiting_for_trial_id"
  | "retrieving_trial"
  | "waiting_for_scenario"
  | "fetching_scenario"
  | "showing_trial_info"
  | "waiting_for_confirmation"
  | "generating_protocol"
  | "protocol_ready"
  | "completed"
  | "workflow_stopped"
  | "processing";
