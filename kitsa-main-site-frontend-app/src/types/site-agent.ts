export interface ListItem {
  name: string;
  description: string;
}

export interface SiteItem {
  name: string;
  address: string;
  activeTrials: number;
  pastTrials: number;
  profileId: string;
}

export interface FileUploadResponse {
  type: "file_upload";
}

export interface SiteListResponse {
  type: "site_list";
  sites: SiteItem[];
}

export interface ListResponse {
  type: "list";
  items: ListItem[];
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

export type ResponseItem = string | ListResponse | FileUploadResponse | SiteListResponse | LoadingResponse | DocumentResponse | SuggestionResponse;

export interface ChatMessage {
  query: string;
  response: ResponseItem[];
  isUser: boolean;
  timestamp: Date;
  showTyping?: boolean; // Flag to control when to show typing animation
}

export type ConversationStep =
  | "initial"
  | "waiting_for_file"
  | "waiting_for_demographic"
  | "processing"
  | "document_ready"
  | "waiting_for_download"
  | "waiting_for_sites_confirmation"
  | "showing_sites"
  | "completed";

export interface SiteSelection {
  id: number;
  trial_id?: string;
  protocol_version_name?: string;
  status?: string;
  tags?: string[];
  notes?: string;
  trial_title?: string;
  conditions?: string[];
  background_scientific?: string;
  trial_rationale?: string;
  trial_constraints?: string;
  target_demographic?: Record<string, any>;
  primary_indication?: string;
  study_phase?: string;
  study_type?: string;
  intervention_model?: string;
  primary_purpose?: string;
  study_design?: Record<string, any>;
  trial_info?: {
    trial_title?: string;
  };
  created_at?: string;
  updated_at?: string;
}

export interface SiteSelectionTrial {
  trial_id: string;
  trial_title?: string;
  version_name?: string;
  conditions: string[];
  background_scientific?: string;
  trial_rationale?: string;
  trial_constraints?: string | null | undefined;
  target_demographic?: object;
  trial_documentation: any[];
}

export interface SiteSelectionTeamMember {
  id: number;
  user_id: number;
  details: {
    email: string;
    name: string;
    profile_photo_thumbnail_url: string | null;
  };
  role: string;
  can_edit: boolean;
  can_manage_team: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface NewSiteSelectionMemberFormData {
  user_id: number;
  role: string;
  can_edit: boolean;
  can_manage_team: boolean;
}

export interface UpdateSiteSelectionMemberFormData {
  role: string;
  can_edit: boolean;
  can_manage_team: boolean;
}

export interface SiteSelectionTeamResponse {
  site_selection_id: number;
  team_members: SiteSelectionTeamMember[];
  total_members: number;
}

export interface AddSiteSelectionTeamMemberResponse {
  added_members: SiteSelectionTeamMember[];
}

export interface UpdateSiteSelectionTeamMemberResponse {
  updated_members: SiteSelectionTeamMember[];
}

export interface DeleteSiteSelectionTeamMemberResponse {
  deleted_members: SiteSelectionTeamMember[];
}