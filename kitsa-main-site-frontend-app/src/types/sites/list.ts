import { SiteProps } from "./saved-site";

export interface ListViewProps {
  searchQuery: string;
  condition: string;
  sponsor: string;
  facilityName?: string;
  nctID?: string;
  locationType: "city" | "state" | "zip";
  locationValue: string;
  setSearchQuery: (query: string) => void;
  setCondition: (condition: string) => void;
  setSponsor: (sponsor: string) => void;
  setFacilityName: (name: string) => void;
  setNctID: (nctID: string) => void;
  setLocationType: (locationType: "city" | "state" | "zip") => void;
  setLocationValue: (value: string) => void;
  setFilterMetadata: (metadata: any) => void;
  setIsFiltersLoading: (loading: boolean) => void;
  handleViewSiteDetails: (site: SiteProps) => void;
}

export interface GetSiteListData {
  nlq?: string;
  conditions?: string;
  sponsors?: string;
  facility_name?: string;
  nct_id?: string;
  profile_id?: string;
  kitsa_id?: string;
  org_id?: string;
  site_tags?: string[];
  affiliated_groups?: string[];
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  recruit_status?: string;
  west?: number;
  south?: number;
  east?: number;
  north?: number;
  page?: number;
  limit?: number;
  sort_by?: "name" | "date" | "status" | "location" | "distance";
  sort_dir?: "asc" | "desc";
}

export interface Site {
  id: number; // number, not string
  profile_id: string;
  name: string;
  image?: string; // can be null
  phone?: string; // can be null
  email?: string; // can be null
  website?: string; // can be null
  nct_id?: string; // can be null
  address: string | null; // can be null
  city?: string;
  state?: string;
  zip?: string;
  country: string;
  latitude: number;
  longitude: number;
  recruiting_trials_count?: number;
  active_trials_count?: number;
  unique_sponsors_count?: number;
  unique_conditions_count?: number;
  total_trials_count?: number;
  is_saved?: boolean;
  all_sponsors?: string[];
  all_conditions?: string[];
  formattedLocation?: string;
}

export interface Pagination {
  total_items: number;
  total_pages: number;
  current_page: number;
  page_size: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface Filters {
  nlq?: string;
  conditions?: string;
  sponsors?: string;
  facility_name?: string;
  nct_id?: string;
  city?: string;
  state?: string;
  zip?: string;
  west?: string;
  south?: string;
  east?: string;
  north?: string;
  [key: string]: any; // Allow for other properties
}

export interface SiteListData {
  sites?: Site[];
  pagination?: Pagination;
  filters?: Filters;
}

export interface SiteListResponse {
  data: SiteListData;
  status: string;
  message: string;
}

export interface SiteCardProps {
  site: Site;
  index: number;
  isExpanded: boolean;
  isFavorited: boolean;
  onToggleExpand: (index: number) => void;
  onToggleFavorite: (siteId: number, event: React.MouseEvent) => Promise<void>;
  handleViewSiteDetails: (site: Site) => void;
}
