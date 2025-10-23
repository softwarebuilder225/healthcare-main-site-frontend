export interface SiteProps {
  id: string | number;
  site_id?: string | number;
  profile_id?: string | number;
  name: string;
  city?: string;
  state?: string;
  zip?: string;
  location?: string;
  image?: string;
  activeTrials?: number;
  totalTrials?: number;
  conditions?: string[];
  sponsors?: string[];
  email?: string;
  phone?: string;
  is_favorite?: boolean;
  recruitment_status?: string;
  isRemoving?: boolean;
}

export interface UpdateSavedSiteData {
  user_id: number;
  site_id: number;
}

export interface GetSavedSitesData {
  page?: number;
  limit?: number;
  group_id?: string;
  tag_ids?: string;
  search?: string;
  conditions?: string;
  sponsors?: string;
  facility_name?: string;
  nct_id?: string;
  location_type?: string;
  location_value?: string;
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

interface Site {
  id: number;
  name: string;
  profile_id: string;
  location: Location;
  statistics: Statistics;
}

export interface Statistics {
  recruiting_trials_count: number;
  total_trials_count: number;
  unique_sponsors_count: number;
  unique_conditions_count: number;
  conditions: string[];
  sponsors: string[];
}

export interface SavedSiteRecord {
  id: number;
  site_id: number;
  site: Site;
  tags: string[];
  notes: string | null;
  created_at: string;
  updated_at: string;
}
