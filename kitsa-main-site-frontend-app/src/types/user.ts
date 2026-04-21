export interface User {
  id?: string;
  user_id?: string;
  name: string;
  email: string;
  date_of_birth?: string; // Optional
  company_name?: string; // Optional
}

export interface ActiveOrgUser {
  user_id: number;
  name: string;
  email: string;
  role: string;
  is_email_verified: boolean;
}

export interface AdminOrganization {
  name: string;
  org_id: number;
  org_uq_id: string;
  org_type: string;
}

// Define interfaces for our state objects
export interface PersonalInfo {
  user_id: string;
  name: string;
  email: string;
  date_of_birth: string;
  company_name: string;
}

// Add country option interface
export interface CountryOption {
  label: string;
  value: string;
}

export interface ContactInfo {
  phone_primary: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: CountryOption | null;
}

// Define the complete user profile interface that matches the API response
export interface UserProfile {
  user_id: string | number;
  name: string;
  email: string;
  date_of_birth?: string;
  company_name?: string;
  phone_primary?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
}

/***
 * This interface is used for changing user passwords.
 * It includes the current password and the new password fields.
 ***/
export interface ChangePasswordData {
  current_password: string;
  new_password: string;
}

export interface SetPasswordData {
  new_password: string;
}

export interface ChangePasswordResponse {
  success: boolean;
  message?: string;
  [key: string]: any; // Allow for other response properties
}

export interface GetUserData {
  user_id: string | number;
}

export interface UpdateUserActiveOrgData {
  org_id: number | null; // org_id can be null if no organization is selected
  user_id: number;
}

export interface UpdateUserData {
  user_id: string;
  email?: string;
  name?: string;
  company_name?: string;
  date_of_birth?: string | null;
  is_profile_visible?: boolean;
  phone_primary?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string | null;
}

export type Profile = {
  name: string;
  email: string;
  company_name: string;
  date_of_birth: string;
  phone_primary: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  profile_photo_original_url: string | null;
  profile_photo_thumbnail_url: string | null;
  profile_photo_medium_url: string | null;
};

export type SimplifiedUserDetails = {
  email: string;
  name?: string;
  profile_photo_thumbnail_url?: string;
};

// Types for form data and validation
export type PersonalInfoFormData = {
  name: string;
  user_id?: number;
  user_uq_id: string;
  profile_id: string;
  profile_photo_medium_url: string;
  email: string;
  company_name: string;
  date_of_birth: string;
  is_profile_visible?: boolean;
  phone_primary: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  qr_code_url?: string;
  personal_job_title?: string;
};

export interface UserQADefinition {
  question_id: string;
  label: string;
  category: string;
  subcategory: string;
  form_field_type:
    | "text"
    | "textarea"
    | "number"
    | "select"
    | "multiselect"
    | "multiselect_with_other"
    | "checkbox"
    | "radio"
    | "date"
    | "time"
    | "datetime"
    | "email"
    | "phone"
    | "url"
    | "file"
    | "image"
    | "signature"
    | "address"
    | "boolean"
    | "json"
    | "richtext";
  answer_data_type:
    | "array"
    | "boolean"
    | "date"
    | "datetime"
    | "time"
    | "string"
    | "float"
    | "integer"
    | "json"
    | "string";
  is_required: boolean;
  allow_multiple: boolean;
  default_value: any;
  allowed_values: string[] | null;
  is_active: boolean;
}

export interface PersonalCertification {
  name: string;
}

export interface PersonalExperience {
  id: string;
  title: string;
  is_current: boolean;
  organization: string;
  start_year: string;
  end_year?: string;
  description?: string;
}

export interface PersonalEducation {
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
}

export interface ResearchAndPublication {
  title: string;
  publisher?: string;
  year?: string;
  authors?: string[];
  url?: string;
  description?: string;
}

export interface UserAnswer {
  basic_information?: {
    personal_job_title?: string;
    personal_bio?: string;
  };

  social_profiles?: {
    facebook_profile_url?: string;
    github_profile_url?: string;
    instagram_profile_url?: string;
    linkedin_profile_url?: string;
    pinterest_profile_url?: string;
    tiktok_profile_url?: string;
    twitter_profile_url?: string;
    website_url?: string;
  };

  team_expertise?: {
    personal_research_publications?: ResearchAndPublication[];
    personal_certifications?: import('@/types/user-profile').CertificationEntry[];
    personal_experience?: PersonalExperience[];
    personal_education?: PersonalEducation[];
    personal_languages?: string[];
    personal_specializations?: string[];
    personal_skills?: string[];
  };
}
