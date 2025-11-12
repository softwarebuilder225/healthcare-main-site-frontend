export interface StageStatus {
  stage_status_order: number;
  stage_status_id: string;
  stage_status_title: string;
  stage_status_type: "in_process" | "error" | "success";
  exit_stage?: "Y" | "N";
}

export interface Stage {
  stage_order: number;
  stage_title: string;
  stage_count: number;
  stage_status: StageStatus[];
}

export interface SmartMatchWorkflow {
  [stageKey: string]: Stage;
}

export interface CriteriaItem {
  criteria_display_id: number;
  criteria_id: number;
  criteria_text: string;
  criteria_weight: string;
  match: string;
  match_reference: string;
  match_detail: string[];
  exclusion_met: boolean | null;
  verified: string | null;
  notes: string | null;
  rating: number | null;
  feedback: string | null;
  query_map: any | null;
  queries: any[];
}

export interface SimpleCriteria {
  criteria_text: string;
  match: string;
  match_reference: string;
  match_detail: string[];
  exclusion_met: boolean | null;
  verified: string | null;
  notes: string | null;
}

export interface SmartMatchDetails {
  volunteer_id: number;
  volunteer_age: number;
  volunteer_gender: string;
  display_name: string;
  smart_match_score: number | null;
  stage_status_id: string;
  stage_status_title: string;
  stage_status_type: "in_process" | "error" | "success";
  smart_match_workflow: SmartMatchWorkflow;
  last_updated_display_date: string;
  last_updated_user_id: string | null;
  inclusion: CriteriaItem[];
  exclusion: CriteriaItem[];
  gender?: SimpleCriteria;
  maximum_age?: SimpleCriteria;
  minimum_age?: SimpleCriteria;
}
