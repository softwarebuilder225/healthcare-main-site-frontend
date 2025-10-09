export interface SponsorTrial {
  trial_id: string;
  trial_title?: string;
  protocol_version_name?: string;
  conditions: string[];
  background_scientific?: string;
  trial_rationale?: string;
  trial_constraints?: string | null | undefined;
  target_demographic?: { value?: string[] };
  trial_documentation: any[];
}
