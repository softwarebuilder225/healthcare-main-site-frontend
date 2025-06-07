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

export type ResponseItem = string | TrialInfoResponse | ScenarioOptionsResponse | LoadingResponse | DocumentResponse | SuggestionResponse;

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
