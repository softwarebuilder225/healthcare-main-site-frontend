export interface IESourceItem {
  trial_id: string;
  version_id: number;
  version_name: string;
  split_yn: boolean;
  query_mapped_yn: boolean;
  query_registered_yn: boolean;
  interim_yn: boolean;
  source: string;
  notes: string | null;
  tags: string[];
  trial_display_name: string;
  org_ids: {
    id: number;
    name: string;
  }[];
}

export interface SponsorInfo {
  name: string;
  agency_class?: string | null;
  lead_or_collaborator?: string | null;
}

export interface BasicCriterion {
  criteria_id: number;
  criteria_type: "minimum_age" | "maximum_age" | "gender";
  criteria_text: string;
}

export interface IESource {
  id?: number;
  trial_id: string;
  version_id?: number | null;
  version_name: string;
  trial_display_name?: string | null;
  trial_title?: string | null;
  conditions?: string[];
  sponsors?: SponsorInfo[];
  eligibility_criteria: string;
  basic_criteria?: BasicCriterion[];
  tags?: string[];
  notes?: string | null;
}

export interface IESourceResponse {
  ie_source: {
    id: number;
    trial_id: string;
    version_id: number;
    version_name: string;
    gender?: string;
    minimum_age?: string;
    maximum_age?: string;
    tags: string[];
    notes?: string;
  };
  trial_info: {
    trial_title?: string;
    trial_display_name?: string;
    conditions: string[];
    sponsors: SponsorInfo[];
  };
  operation: "created" | "updated";
  version_id: number;
}
