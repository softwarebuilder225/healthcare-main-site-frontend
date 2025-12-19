import * as Yup from "yup";
import apiClient from "../client";
import { ManageSiteFilter } from "@/types/sites/manage-site";

// GET Managed Sites - Retrieve sites managed by the active organization
const GetManagedSiteSchema = Yup.object().shape({
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(100).optional(),

  // Organization site specific filters
  search: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),

  // Location filters
  city: Yup.string().optional(),
  state: Yup.string().optional(),
  zip: Yup.string().optional(),
  country: Yup.string().optional(),

  // Trial-centric filters
  nlq: Yup.string().optional(),
  conditions: Yup.array().of(Yup.string()).optional(),
  sponsors: Yup.array().of(Yup.string()).optional(),
  recruit_status: Yup.string().optional(),
  facility_name: Yup.string().optional(),
  nct_id: Yup.string().optional(),
});

const UpdateSiteContactSchema = Yup.object().shape({
  website_url: Yup.string()
    .max(512, "Website URL must not exceed 512 characters")
    .optional(),
  phone: Yup.string().max(50, "Phone must not exceed 50 characters").optional(),
  email: Yup.string().email("Must be a valid email").optional(),
  primary_contact_info: Yup.object().optional(),
  secondary_contact_info: Yup.object().optional(),
});

// QA Definitions schema
const GetQADefinitionsSchema = Yup.object().shape({
  include_inactive: Yup.boolean().optional(),
});

// Update Site QA schema
const UpdateSiteQASchema = Yup.object().shape({
  answers: Yup.mixed().required("answers is required"),
});

// Trials management schemas
const AddSiteTrialSchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
  nct_id: Yup.string().required("nct_id is required"),
  is_visible: Yup.boolean().optional(),
  recruitment_status: Yup.string().optional(),
});

const DeleteSiteTrialSchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
  trial_id: Yup.number().required("trial_id is required"),
});

const ListTrialsFromSiteSchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(100).optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

// Team Member Management Types
export interface CreateSiteTeamMemberData {
  profile_id: string;
  first_name: string;
  last_name: string;
  role: string;
  middle_name?: string;
  title?: string;
  email?: string;
  phone?: string;
  mobile_phone?: string;
  department?: string;
  job_title?: string;
  is_active?: boolean;
  credentials?: string[];
  qualifications?: Record<string, any>;
  social_profiles?: Record<string, any>;
  cv_url?: string;
  cv_filename?: string;
  cv_info?: string[];
  tags?: string[];
  notes?: string;
  external_references?: Record<string, any>;
}

export interface UpdateSiteTeamMemberData {
  first_name?: string;
  last_name?: string;
  middle_name?: string;
  title?: string;
  email?: string;
  phone?: string;
  mobile_phone?: string;
  department?: string;
  role?: string;
  job_title?: string;
  is_active?: boolean;
  credentials?: string[];
  qualifications?: Record<string, any>;
  social_profiles?: Record<string, any>;
  cv_url?: string;
  cv_filename?: string;
  cv_info?: string[];
  tags?: string[];
  notes?: string;
  external_references?: Record<string, any>;
}

// Team Member Management Schemas
const CreateSiteMemberSchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
  first_name: Yup.string().min(1).max(100).required("first_name is required"),
  last_name: Yup.string().min(1).max(100).required("last_name is required"),
  role: Yup.string().min(1).max(100).required("role is required"),
  middle_name: Yup.string().max(100).optional(),
  title: Yup.string().max(255).optional(),
  email: Yup.string().email("Must be a valid email").optional(),
  phone: Yup.string().max(50).optional(),
  mobile_phone: Yup.string().max(50).optional(),
  department: Yup.string().max(255).optional(),
  job_title: Yup.string().max(255).optional(),
  is_active: Yup.boolean().optional(),
  credentials: Yup.array().of(Yup.string()).optional(),
  qualifications: Yup.object().optional(),
  social_profiles: Yup.object().optional(),
  cv_url: Yup.string().max(512).optional(),
  cv_filename: Yup.string().max(255).optional(),
  cv_info: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  external_references: Yup.object().optional(),
});

const UpdateSiteMemberSchema = Yup.object().shape({
  first_name: Yup.string().min(1).max(100).optional(),
  last_name: Yup.string().min(1).max(100).optional(),
  middle_name: Yup.string().max(100).optional(),
  title: Yup.string().max(255).optional(),
  email: Yup.string().email("Must be a valid email").optional(),
  phone: Yup.string().max(50).optional(),
  mobile_phone: Yup.string().max(50).optional(),
  department: Yup.string().max(255).optional(),
  role: Yup.string().min(1).max(100).optional(),
  job_title: Yup.string().max(255).optional(),
  is_active: Yup.boolean().optional(),
  credentials: Yup.array().of(Yup.string()).optional(),
  qualifications: Yup.object().optional(),
  social_profiles: Yup.object().optional(),
  cv_url: Yup.string().max(512).optional(),
  cv_filename: Yup.string().max(255).optional(),
  cv_info: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  external_references: Yup.object().optional(),
});

// Google Maps schemas
const GetLocationDataGoogleMapsSchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
  place_url: Yup.string().optional(),
  limit: Yup.number().min(1).optional(),
  lat: Yup.number().optional(),
  lng: Yup.number().optional(),
  zoom: Yup.number().min(1).max(20).optional(),
  language: Yup.string().optional(),
  region: Yup.string().optional(),
  extract_emails_and_contacts: Yup.boolean().optional(),
});

const SyncGoogleMapsDataSchema = Yup.object().shape({
  place_id: Yup.string().required("place_id is required"),
  profile_id: Yup.string().required("profile_id is required"),
  photo_ids: Yup.array().of(Yup.string()).optional(),
});

// QR Code Redirect schema
const GetSiteQRRedirectSchema = Yup.object().shape({
  kitsa_id: Yup.string().required("kitsa_id is required"),
});

// Sites List
export const getManagedSites = async (data: ManageSiteFilter = {}) => {
  try {
    await GetManagedSiteSchema.validate(data);

    const params: Record<string, string | number | string[]> = {};

    params.page = data.page ?? 0;
    params.limit = data.limit ?? 20;

    if (data.search) params.search = data.search;
    if (data.tags && data.tags.length > 0) params.org_tags = data.tags;
    if (data.city) params.city = data.city;
    if (data.state) params.state = data.state;
    if (data.zip) params.zip = data.zip;
    if (data.country) params.country = data.country;
    if (data.nlq) params.nlq = data.nlq;
    if (data.conditions && data.conditions.length > 0)
      params.conditions = data.conditions;
    if (data.sponsors && data.sponsors.length > 0)
      params.sponsors = data.sponsors;
    if (data.recruit_status) params.recruit_status = data.recruit_status;
    if (data.facility_name) params.facility_name = data.facility_name;
    if (data.nct_id) params.nct_id = data.nct_id;

    const response = await apiClient.get("/profile/org/sites", { params });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to fetch managed sites"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching managed sites"
      );
    }
  }
};

// Site Data Contact (update)
export const updateSiteContact = async (profile_id: string, data: any) => {
  try {
    await UpdateSiteContactSchema.validate(data);
    const response = await apiClient.put(
      `/profile/sites/${profile_id}/contact`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update site contact information"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site contact information"
      );
    }
  }
};

// QA Definitions (list)
export const getQADefinitions = async (
  profile_id: string,
  params: { include_inactive?: boolean } = {}
) => {
  try {
    await GetQADefinitionsSchema.validate(params);

    const response = await apiClient.get(
      `/profile/sites/${profile_id}/qa/def`,
      {
        params,
      }
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch QA definitions"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching QA definitions"
      );
    }
  }
};

// Update Site Q&A
export const updateSiteQA = async (
  profile_id: string,
  data: { answers: any }
) => {
  try {
    await UpdateSiteQASchema.validate(data);
    const response = await apiClient.put(
      `/profile/sites/${profile_id}/qa`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update site Q&A information"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site Q&A information"
      );
    }
  }
};

// Add Site Trial
export const addSiteTrial = async (data: {
  profile_id: string;
  nct_id: string;
  is_visible?: boolean;
  recruitment_status?: string;
}) => {
  try {
    await AddSiteTrialSchema.validate(data);
    // Backend Pydantic model requires profile_id in the body
    const payload = {
      profile_id: data.profile_id,
      nct_id: data.nct_id,
      is_visible: data.is_visible,
      recruitment_status: data.recruitment_status,
    };
    const response = await apiClient.post(
      `/profile/sites/${data.profile_id}/trials`,
      payload
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to add trial to site");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding trial to site"
      );
    }
  }
};

// Delete/Hide Site Trial
export const deleteSiteTrial = async (data: {
  profile_id: string;
  trial_id: number;
}) => {
  try {
    await DeleteSiteTrialSchema.validate(data);
    const { profile_id, trial_id } = data;
    const response = await apiClient.delete(
      `/profile/sites/${profile_id}/trials/${trial_id}`
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to delete trial from site"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting trial from site"
      );
    }
  }
};

// List Trials From Site
export const listTrialsFromSite = async (data: {
  profile_id: string;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: string;
}) => {
  try {
    await ListTrialsFromSiteSchema.validate(data);
    const { profile_id } = data;
    const params: Record<string, string | number> = {
      page: data.page ?? 0,
      limit: data.limit ?? 20,
    };
    if (data.sort_by) params.sort_by = data.sort_by;
    if (data.sort_dir) params.sort_dir = data.sort_dir;

    const response = await apiClient.get(
      `/profile/sites/${profile_id}/trials`,
      {
        params,
      }
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to list trials from site"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while listing trials from site"
      );
    }
  }
};

// Create Site Team Member
export const createSiteTeamMember = async (data: CreateSiteTeamMemberData) => {
  try {
    await CreateSiteMemberSchema.validate(data);
    const { profile_id, ...payload } = data;
    const response = await apiClient.post(
      `/profile/sites/${profile_id}/team-members`,
      payload
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to create site team member"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while creating site team member"
      );
    }
  }
};

// Update Site Team Member
export const updateSiteTeamMember = async (
  profile_id: string,
  memberId: number,
  data: UpdateSiteTeamMemberData
) => {
  try {
    await UpdateSiteMemberSchema.validate(data);
    const response = await apiClient.put(
      `/profile/sites/${profile_id}/team-members/${memberId}`,
      data
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update site team member"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site team member"
      );
    }
  }
};

// Delete Site Team Member
export const deleteSiteTeamMember = async (
  profile_id: string,
  memberId: number
) => {
  try {
    const response = await apiClient.delete(
      `/profile/sites/${profile_id}/team-members/${memberId}`
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to delete site team member"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting site team member"
      );
    }
  }
};

// Get Location Data from Google Maps
export const getLocationDataGoogleMaps = async (data: {
  profile_id: string;
  place_url?: string;
  limit?: number;
  lat?: number;
  lng?: number;
  zoom?: number;
  language?: string;
  region?: string;
  extract_emails_and_contacts?: boolean;
}) => {
  try {
    await GetLocationDataGoogleMapsSchema.validate(data);
    const response = await apiClient.post(
      "/profile/sites/google-maps/fetch",
      data
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to get location data from Google Maps"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while getting location data from Google Maps"
      );
    }
  }
};

// Sync Site Data with Google Maps
export const syncSiteDataGoogleMaps = async (data: {
  place_id: string;
  profile_id: string;
  photo_ids?: string[];
}) => {
  try {
    await SyncGoogleMapsDataSchema.validate(data);
    const response = await apiClient.post(
      "/profile/sites/google-maps/sync",
      data
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to sync site data with Google Maps"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while syncing site data with Google Maps"
      );
    }
  }
};

// Get Site QR Code Redirect URL
export const getSiteQRRedirect = async (data: { kitsa_id: string }) => {
  try {
    await GetSiteQRRedirectSchema.validate(data);

    // Make request with maxRedirects: 0 to intercept the redirect
    // This allows us to get the Location header without following the redirect
    const response = await apiClient.get(
      `/profile/sites/qrs/${data.kitsa_id}`,
      {
        maxRedirects: 0,
        validateStatus: (status) =>
          status === 301 || status === 302 || status === 200,
      }
    );

    // Extract redirect URL from Location header
    const redirectUrl =
      response.headers?.location ||
      response.headers?.["location"] ||
      response.headers?.["Location"];

    if (!redirectUrl) {
      // If no redirect header, the request might have been followed
      // In that case, check if we got a successful response
      if (response.status === 200) {
        throw new Error(
          "Redirect was followed automatically. Unable to extract redirect URL."
        );
      }
      throw new Error("No redirect URL found in response");
    }

    return {
      status: "success",
      redirect_url: redirectUrl,
      kitsa_id: data.kitsa_id,
    };
  } catch (error: any) {
    // Handle 404 errors
    if (error?.response?.status === 404) {
      throw new Error("Site not found for the given kitsa_id");
    }
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while getting site QR redirect"
      );
    }
  }
};
