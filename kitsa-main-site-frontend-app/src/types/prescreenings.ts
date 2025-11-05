export interface PreScreening {
  id: number;
  pre_screening_uq_id: string;
  trial_id: string;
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
  trial_id: string;
  protocol_version_name: string;
  status: string;
  trial_title?: string;
  conditions?: string[];
  trial_info?: string;
  sponsors?: string[];
  notes?: string;
  tags?: string[];
}
