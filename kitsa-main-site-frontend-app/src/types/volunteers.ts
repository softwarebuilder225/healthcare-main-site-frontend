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

  clinical_notes: any[];
  med_results: any[];
  con_results: any[];
  dig_results: any[];
  obs_results: any[];
  lab_results: any[];
  care_plan_results: CarePlanItem[];
  doc_results: any[];
  procedure_results: any[];
  allergy_results: any[];
};
