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