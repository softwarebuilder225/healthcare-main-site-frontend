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
  degree: string;
  institution: string;
  start_year?: string;
  end_year?: string;
  is_current?: boolean;
  description?: string;
};

export type PublicationEntry = {
  id: string;
  title: string;
  journal: string;
  year: string;
  authors?: string;
  doi?: string;
  url?: string;
  citations?: number;
  trials_led?: number;
  patients_enrolled?: number;
};

export type AssociatedOrg = {
  id: string;
  name: string;
  role: string;
  department?: string;
  since_year: string;
  is_active: boolean;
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
