export interface PreScreening {
  id: number;
  org_id: number;
  pre_screening_uq_id: string;
  trial_identifier: string;
  protocol_version_name: string;
  status: string;
  notes?: string;
  tags?: string[];
  trial_title?: string;
  sponsors?: string[];
  conditions?: string[];
}

export interface PreScreeningDetails {
  id: number;
  pre_screening_uq_id: string;
  org_id: number;
  trial_identifier: string;
  protocol_version_name: string;
  status: string;
  trial_title?: string;
  trial_display?: string;
  conditions?: string[];
  trial_info?: string;
  sponsors?: string[];
  notes?: string;
  tags?: string[];
}

export interface SmartMatchVolunteerDetails {
  org_id: number;
  volunteer_id: number;
  volunteer_source_id: string;
  job_id: number;
  version_id: number;
  smart_match_score: number | null;
  current_stage_id: string;
  current_stage_status_id: string | null;
  age: number;
  gender: string;
  key_trial: string | null;
  display_name: string;
  display_race: string;
  display_ethnicity: string;
  last_seen_datetime: string;
  closest_facility: string | null;
  notes: string;
  volunteer_list_names: string[];
  tags: string[];
}

export type SmartMatchStageStatus = {
  stage_status_order: number;
  stage_status_id: string;
  stage_status_title: string;
  stage_status_type: "in_process";
};

export interface SmartMatchWorkflow {
  stage_order: number;
  stage_title: string;
  stage_count: number;
  stage_status: SmartMatchStageStatus[];
}
