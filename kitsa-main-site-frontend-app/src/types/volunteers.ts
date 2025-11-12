export type Volunteer = {
  id: number;
  org_id: number;
  source_id: string;
  display_name: string;
  gender: "male" | "female" | "other" | string;
  age: number;
  display_race: string;
  display_ethnicity: string;
  key_trial: string | null;
  display_enrollment_status: Record<string, any>;
  last_seen_datetime: string;
  closest_facility: string | null;
  notes: string | null;
  tags: string[];
  volunteer_list_names: string[];
};

export type CarePlanItem = {
  care_plan_category: string;
  care_plan_intent: string;
  care_plan_status: string;
  care_plan_text: string;
  created_date: string;
};

export type ClinicalNoteItem = {
  clinical_notes_date: string | null;
  clinical_notes_display_id: number;
  clinical_notes_text: string;
};

export type DiagnosticReportItem = {
  report_category: string;
  report_end_date: string | null;
  report_name: string;
  report_start_date: string;
  report_status: string;
  report_type: string | null;
};

export type MedicationResultItem = {
  med_category: string | null;
  med_code: string;
  med_dosage: string;
  med_end_date: string | null;
  med_frequency: string | null;
  med_intent: string | null;
  med_name: string;
  med_other_name: string | null;
  med_reason: string | null;
  med_reference: string | null;
  med_route: string | null;
  med_start_date: string;
  med_status: string;
};

export type VitalSignItem = {
  vs_category: string;
  vs_code: string;
  vs_name: string;
  vs_result_unit: string;
  vs_result_value: string;
  vs_start_date: string;
  vs_status: string;
};

export type LabResultItem = {
  lb_category: string;
  lb_code: string;
  lb_name: string;
  lb_result_unit: string;
  lb_result_value: string;
  lb_start_date: string;
  lb_status: string;
};

export type ConditionResultItem = {
  condition_category: string;
  condition_code: string;
  condition_end_date: string | null;
  condition_name: string;
  condition_severity: string | null;
  condition_start_date: string;
  condition_status: string;
};

export type DocumentResultItem = {
  doc_category: string;
  doc_date: string | null;
  doc_filetype: string;
  doc_status: string;
  doc_title: string;
  doc_type: string;
  ocr_status: object;
  s3_key: string;
  source: string;
};

export type ProcedureResultItem = {
  proc_category: string;
  proc_code: string;
  proc_name: string;
  proc_start_date: string;
  proc_status: string;
};

export type AllergyIntoleranceItem = {
  alrgint_category: string | null;
  alrgint_code: string;
  alrgint_name: string | null;
  alrgint_reaction: string;
  alrgint_severity: string;
  alrgint_start_date: string | null;
  alrgint_status: string | null;
};

export type VolunteerComment = {
  display: boolean;
  display_date: string;
  id: string;
  text: string;
  timestamp: number;
  user_name: string;
};

export type VolunteerDetails = {
  id: number;
  source_id: string;
  gender: "male" | "female" | "other" | string;
  birth_date: string;
  age: number;
  name: Array<{
    use: string;
    given: string[];
    family: string;
  }>;
  display_demographic_details: {
    display_name: string;
    display_race: string;
    display_ethnicity: string;
  };
  key_trial: string | null;
  display_enrollment_status: Record<string, any>;
  last_seen_datetime: string;
  closest_facility: string | null;
  notes: string | null;
  tags: string[];
  volunteer_list_names: string[];
  observations: VolunteerComment[];

  clinical_notes: ClinicalNoteItem[];
  med_results: MedicationResultItem[];
  con_results: ConditionResultItem[];
  dig_results: DiagnosticReportItem[];
  obs_results: VitalSignItem[];
  lab_results: LabResultItem[];
  vs_results: VitalSignItem[];
  care_plan_results: CarePlanItem[];
  doc_results: DocumentResultItem[];
  procedure_results: ProcedureResultItem[];
  allergy_results: AllergyIntoleranceItem[];
};
