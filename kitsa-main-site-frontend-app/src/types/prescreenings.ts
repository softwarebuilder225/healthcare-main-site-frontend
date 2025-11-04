export interface PreScreening {
  id: number;
  pre_screening_uq_id: string;
  trial_id: string;
  protocol_version_name: string;
  status: string;
  notes?: string;
  tags?: string[];
  trial_info?: {
    trial_title?: string;
    sponsors?: string[];
  };
}
