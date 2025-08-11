export interface SiteCardDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  facilityId?: string | number;
  facilityName?: string;
  onFavoriteToggle?: (siteId: number, isFavorite: boolean) => void;
}

export interface GetSiteDetailsData {
  profile_id: string;
  trials_page?: number;
  trials_limit?: number;
  trials_sort_by?:
    | "start_date"
    | "completion_date"
    | "phase"
    | "overall_status";
  trials_sort_dir?: "asc" | "desc";
}

export interface GetSiteSimplifiedDetailsData {
  profile_id: string;
}

export interface SiteDetailResponse {
  site_id: number;
  profile_id: string;
  website_url?: string;
  phone?: string;
  email?: string;
  site_contacts: SiteContact[];
  locations: SiteLocation[];
  capabilities: SiteCapability[];
  staff_members: SiteStaffMember[];
  media: SiteMedia[];
  therapeutic_areas: TherapeuticArea[];
  all_conditions?: Array<{ condition_name: string; trial_count: number }>;
  all_sponsors?: Array<{ sponser_name: string; trial_count: number }>;
  operational_info?: {
    status: string;
    status_reason?: string;
    staff_count?: number;
    max_concurrent_trials?: number;
    current_trial_count?: number;
    available_capacity?: number;
    total_beds?: number;
    total_exam_rooms?: number;
    square_footage?: number;
    has_pharmacy?: boolean;
    has_lab?: boolean;
    has_imaging?: boolean;
  };
  statistics?: {
    active_trials_count: number;
    recruiting_trials_count: number;
    completed_trials_count: number;
    total_trials_count: number;
    unique_sponsors_count: number;
    unique_conditions_count: number;
    total_patients: number;
    total_enrolled_patients: number;
    total_screened_patients: number;
    avg_enrollment_rate?: number;
    avg_screening_failure_rate?: number;
    avg_retention_rate?: number;
  };
  clinical_trials: ClinicalTrial[];
  clinical_trials_total: number;
  clinical_trials_page: number;
  clinical_trials_pages: number;
}

interface SiteContact {
  contact_type?: string;
  name?: string;
  email?: string;
  phone?: string;
  phone_extension?: string;
}

interface SiteLocation {
  name: string;
  address?: string;
  address2?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  hours_of_operation?: Record<string, string>;
  is_primary?: boolean;
}

interface SiteCapability {
  category: string;
  name: string;
  description?: string;
  details?: Record<string, any>;
}

interface SiteStaffMember {
  name: string;
  title?: string;
  credentials?: string[];
  specialties?: string[];
}

interface SiteMedia {
  media_type: string;
  title?: string;
  description?: string;
  url: string;
}

interface TherapeuticArea {
  name: string;
  expertise_level?: string;
  years_experience?: number;
  trial_count?: number;
}

interface ClinicalTrial {
  nct_id: string;
  start_date?: string;
  completion_date?: string;
  study_type?: string;
  brief_title?: string;
  official_title?: string;
  overall_status?: string;
  phase?: string;
  conditions?: string[];
  sponsors?: string[];
  central_contacts?: Array<{
    contact_type?: string;
    name?: string;
    phone?: string;
    email?: string;
    role?: string;
  }>;
  investigators?: Array<{
    role?: string;
    name?: string;
  }>;
  facility_contacts?: SiteContact[];
}

export interface ManagedSitedDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  facilityId?: string | number;
  facilityName?: string;
}
