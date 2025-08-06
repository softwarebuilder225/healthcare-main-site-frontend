export interface ManageSiteFilter {
  page?: number;
  limit?: number;
  group_id?: string;
  tag_ids?: string;
  search?: string;
  conditions?: string;
  sponsors?: string;
  facility_name?: string;
  nct_id?: string;
  city?: string;
  state?: string;
  zip_code?: string;
}
