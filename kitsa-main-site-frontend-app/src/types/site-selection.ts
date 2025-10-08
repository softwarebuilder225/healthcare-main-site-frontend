export interface AdminSiteSelection {
  id: number;
  site_selection_uq_id: string; // e.g., "KP-12345678"
  org_id: number;
  trial_id: string;
  version_name: string;
  status: "in_progress" | "completed" | "archived";
  tags: string[];
  notes?: string;
  created_at: string;
  updated_at: string;

  // Related data (populated from relationships)
  trial_info?: {
    trial_title?: string;
    conditions?: string[];
    study_phase?: string;
  };
  team_members?: Array<{
    user_id: number;
    role: string;
    can_edit: boolean;
  }>;
  site_count?: number; // Count of associated sites
}

export interface AdminSiteSelectionForm {
  org_id: number;
  trial_id: string;
  version_name: string;
  status: "in_progress" | "completed" | "archived";
  tags?: string[];
  notes?: string;
}
