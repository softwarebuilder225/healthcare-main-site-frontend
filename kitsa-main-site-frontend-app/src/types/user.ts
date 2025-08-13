export interface User {
  id?: string;
  user_id?: string;
  name: string;
  email: string;
  date_of_birth?: string; // Optional
  company_name?: string; // Optional
}

export interface ActiveOrgUser {
  id: number;
  member_id: number;
  email: string;
  name: string;
  role: string;
  hasAccess?: boolean;
}

export interface ProtocolMember {
  user_id: number;
  protcol_id: number;
  email: string;
  name: string;
  role: string;
  can_edit: boolean;
  can_manage_team: boolean;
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
  user_id: string;
}

export interface UpdateUserActiveOrgData {
  org_id: number | null; // org_id can be null if no organization is selected
  user_id: number;
}

export interface UpdateUserData {
  user_id: string;
  email: string;
  name: string;
  company_name?: string;
  date_of_birth?: string;
  phone_primary: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

// Types for form data and validation
export type PersonalInfoFormData = {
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
};
