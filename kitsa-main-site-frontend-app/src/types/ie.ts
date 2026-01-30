export interface IESourceItem {
  id: number;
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

interface TrialInfo {
  trial_display_name: string;
  trial_title: string;
  conditions: string[];
  sponsors: string[];
  trial_info?: string;
}

export interface IESourceItemDetails extends IESourceItem {
  trial_info?: TrialInfo;
  basic_criteria: BasicCriterion[];
  eligibility_criteria: string;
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

export interface CriteriaQuery {
  query_id: number;
  query_heading: string;
  query_text: string;
  isNew: boolean;
}

export interface Criteria {
  criteria_id: number;
  criteria_text: string;
  criteria_type: "inclusion" | "exclusion" | string;
  criteria_weight: string;
  isNew?: boolean;
  queries?: CriteriaQuery[];
  query_mapping_relation?: string;
  query_mapping_description?: string;
}

export interface CriteriaOperation {
  criteria_type: string;
  criteria_id?: number;
  criteria_text?: string;
  criteria_weight?: string;
  operation: "add" | "update_weight" | "update_text" | "delete";
}

export interface CriteriaQueryOperation {
  criteria_type: "inclusion" | "exclusion";
  criteria_id: number;
  operation: "delete" | "add" | "update_text" | "update_query_relation";
  query_id?: number;
  query_heading?: string;
  query_text?: string;
  query_mapping_relation?: string;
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

export interface IESourceSimple {
  criteria: string;
  gender?: string;
  minimum_age?: string;
  maximum_age?: string;
  query_mapped_yn: boolean;
  split_yn: boolean;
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
