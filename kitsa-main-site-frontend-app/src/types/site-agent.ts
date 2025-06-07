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