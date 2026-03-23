// Define the organization type based on the actual API response
export interface GetOrgUsersData {
  page: number;
  limit: number;
  org_id?: number;
  org_uq_id?: string;
  kitsa_admin?: boolean; // Optional field to filter by Kitsa admin users
}

export interface GetOrgsData {
  page: number;
  limit: number;
  org_uq_id?: string;
  name?: string;
  org_type?: string;
  admin_only?: boolean;
  module: string;
  kitsa_admin?: boolean;
}

export type OrganizationData = {
  id: number;
  org_uq_id: string;
  profile_id: string;
  name: string;
  org_type: string;
  description: string | null;
  website: string | null;
  logo_url: string | null;
  is_profile_visible: boolean | null;
  address: {
    address1: string | null;
    address2: string | null;
    city: string | null;
    state: string | null;
    postal_code: string | null;
    country: string | null;
  };
  contact: {
    phone: string | null;
    email: string | null;
  };
};

// Form data type for the modal
export type AdminOrganizationFormData = {
  name: string;
  website: string;
  phone: string;
  email: string;
  description: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  org_type: string;
  user_id: string;
  // Optional organization profile photo to upload
  profile_photo?: File | null;
};

export type OrganizationAPIData = {
  name: string;
  website: string;
  phone: string;
  email: string;
  description: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  org_type: string;
  user_id: number | undefined;
  org_id: number | undefined;
};

export type OrganizationFormData = {
  name: string;
  website: string;
  phone: string;
  email: string;
  description: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  org_type: string;
  // Optional organization profile photo to upload
  profile_photo?: File | null;
  // Photo upload/delete data
  croppedPhotoBlob?: Blob | null;
  shouldDeletePhoto?: boolean;
};

export type OrgUserData = {
  user_id: number;
  name: string;
  email: string;
  role: string | null;
  is_email_verified: boolean;
  org_name: string;
  org_id: string | number;
  org_uq_id?: string;
};

export type UpdateOrgUserData = {
  user_id: number;
  name: string;
  email: string;
  role: string | null;
  is_email_verified: boolean;
  org_name: string;
  org_id: string | number;
  // Profile fields that may come from detailed user data
  date_of_birth?: string;
  company_name?: string;
  phone_primary?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
};

export type AdminAddUserForm = {
  org_id: number;
  name: string;
  email: string;
  role: string;
};

export type AddUserForm = {
  name: string;
  email: string;
  role: string;
  user_id?: number;
  org_id?: string | number;
};

export type AdminUpdateUserForm = {
  name?: string | null;
  date_of_birth?: string | null;
  company_name?: string | null;
  phone_primary?: string | null;
  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state?: string | null;
  postal_code?: string | null;
  country?: string | null;
};

export type UpdateUserForm = {
  name: string;
  date_of_birth: string;
  company_name: string;
  phone_primary: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
};

export type UpdateUserAPIForm = {
  name: string;
  date_of_birth: string | null;
  company_name: string | null;
  phone_primary: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string | null;
};

export type OrgUserRoleData = {
  role: string;
  user_id: number; // Optional if not needed in the request
  org_id: number; // Optional if not needed in the request
  target_user_id: number;
};

export interface FilterValuesRequest {
  module: string;
  org_uq_id?: string;
  selected_org_ids?: string[];
  active_org_id?: number;
  active_org_type?: string;
  kitsa_admin?: boolean;
}

export interface OrgInfo {
  org_id: string;
  org_name: string;
  org_type?: string;
}

export interface OrganizationInfo {
  id: number;
  org_uq_id: string;
  name: string;
  org_type: string;
}

export interface FilterValuesResponse {
  tags?: string[];
  status?: Array<{ [key: string]: string }>;
  list_names?: string[];
  org_ids?: OrgInfo[];
  organizations?: OrganizationInfo[];
  display_races?: string[];
  display_ethnicities?: string[];
  nct_ids?: string[];
  active_version_ids?: string[];
  study_phases?: string[];
  study_types?: string[];
  trial_statuses?: string[];
  countries?: string[];
  date_range?: {
    min?: string;
    max?: string;
  };
  ehrs?: string[];
  resources?: Array<{ [key: string]: any }>;
  status_values?: string[];
}
