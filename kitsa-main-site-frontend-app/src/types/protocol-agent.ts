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

export interface Protocol {
  id: number;
  org_id: number;
  trial_id: string;
  protocol_uq_id: string;
  protocol_version_name: string;
  status: string;
  notes?: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface StudyDesignSimple {
  masking: string;
  allocation: string;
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
  tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: number;
  role: string;
  content: string;
  timestamp: string;
}

export interface Conversation {
  conversation_id: number;
  section_id: number;
  status: string;
  title?: string;
  messages: Message[];
  gathered_information: any;
  missing_elements: any;
  completeness_score: number;
  ready_for_finalization: boolean;
}

export interface ConversationDetailWrapper {
  conversation_id: number;
  conversation: Conversation;
  is_new: boolean;
}

export interface ConversationHistoryItem {
  id: 6;
  protocol_id: number;
  section_id: number;
  title?: string;
  status: string;
  created_at: string;
  updated_at: string;
  message_count: number;
  total_tokens: number;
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
