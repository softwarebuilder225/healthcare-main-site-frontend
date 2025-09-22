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
