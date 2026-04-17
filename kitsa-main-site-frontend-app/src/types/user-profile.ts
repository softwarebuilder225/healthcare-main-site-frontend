export type SocialProfile = {
  website?: string;
  linkedIn_page_url?: string;
  twitter?: string;
};

export type ExperienceEntry = {
  id: string;
  title: string;
  organization: string;
  department?: string;
  start_year: string;
  end_year?: string;
  is_current?: boolean;
  description?: string;
};

export type EducationEntry = {
  id: string;
  institution: string;
  degree?: string;
  field_of_study?: string;
  start_year?: string;
  end_year?: string;
  grade?: string;
  activities?: string;
  description?: string;
  skills?: string[];
  media?: string[];
};

export type PublicationEntry = {
  id: string;
  title: string;
  publisher?: string;
  year?: string;
  authors?: string[];
  url?: string;
  description?: string;
};

export type CertificationEntry = {
  id: string;
  name: string;
  issuer?: string;
  issue_date?: string;
  expiry_date?: string;
  credential_id?: string;
  credential_url?: string;
  skills?: string[];
  media?: string[];
};

export type AssociatedOrg = {
  id: string;
  name: string;
  role: string;
  department?: string;
  since_year: string;
  is_active: boolean;
  /** Whether this affiliation is shown on the user's public profile */
  is_public: boolean;
  /** URL slug for linking to the org public profile page */
  profile_id?: string;
};

export type ResearchImpact = {
  publications: number;
  trials_led: number;
  patients_enrolled: number;
};

export type UserInfoProfile = {
  job_title?: string;
  about?: string;
  social_profiles?: SocialProfile;
  experience?: ExperienceEntry[];
  education?: EducationEntry[];
  specializations?: string[];
  certifications?: string[];
  languages?: string[];
  skills?: string[];
  research_impact?: ResearchImpact;
  publications?: PublicationEntry[];
  associated_orgs?: AssociatedOrg[];
};

export type NotificationPreferences = {
  email_trial_invitations: boolean;
  weekly_digest: boolean;
  push_messages: boolean;
  protocol_updates: boolean;
};
