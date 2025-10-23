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

export interface SiteSelectionSiteRecord {
  id: number;
  site_id: number;
  site: Site;
  status: string;
  tags: string[];
  notes: string | null;
  created_at: string; // ISO 8601 timestamp
  updated_at: string; // ISO 8601 timestamp
}

interface Site {
  id: number;
  name: string;
  kitsa_id?: string; // Optional because it may not exist in all records
  profile_id: string;
  location: Location;
  statistics: Statistics;
}

interface Location {
  name: string;
  address: string | null;
  city: string;
  state: string;
  zip: string;
  country: string;
  latitude: number;
  longitude: number;
}

interface Statistics {
  recruiting_trials_count: number;
  total_trials_count: number;
  unique_sponsors_count: number;
  unique_conditions_count: number;
  conditions: string[];
  sponsors: string[];
}
