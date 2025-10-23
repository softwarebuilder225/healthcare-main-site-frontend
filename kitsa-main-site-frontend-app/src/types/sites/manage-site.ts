export interface ManageSiteFilter {
  page?: number;
  limit?: number;

  // Organization site specific filters
  search?: string;
  tags?: string[];

  // Location filters
  city?: string;
  state?: string;
  zip?: string;
  country?: string;

  // Trial-centric filters
  nlq?: string;
  conditions?: string[];
  sponsors?: string[];
  recruit_status?: string;
  facility_name?: string;
  nct_id?: string;
}

export interface ManageSite {
  email: string;
  id: number;
  is_active: boolean;
  is_ehr_connected: boolean;
  is_verified: boolean;
  kitsa_id: string;
  location: {
    address?: string;
    city: string;
    country: string;
    latitude: number;
    longitude: number;
    name: string;
    state: string;
    zip: string;
  };
  organization_association: {
    id: number;
    tags: string[];
    notes?: string;
  };
  phone: string;
  profile_completion: number;
  profile_id: string;
  statistics: {
    recruiting_trials_count: number;
    total_trials_count: number;
    unique_sponsors_count: number;
    unique_conditions_count: number;
    conditions: string[];
    sponsors: string[];
  };
  website_url?: string;
}
