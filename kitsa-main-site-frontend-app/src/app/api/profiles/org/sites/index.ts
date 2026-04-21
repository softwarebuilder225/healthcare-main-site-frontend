import * as Yup from "yup";

import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

interface ManageSiteFilter {
  page?: number;
  limit?: number;

  // Organization site specific filters
  search?: string;
  tags?: string[];

  // Location filters
  city?: string;
  state?: string;
  zip?: string;
  country?: string;

  // Trial-centric filters
  nlq?: string;
  conditions?: string[];
  sponsors?: string[];
  recruit_status?: string;
  facility_name?: string;
  nct_id?: string;
}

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

// Get Organization Sites List Schema
const GetOrgSitesListSchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(100).optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

// Get Organization Sites List
export const getOrgSitesList = async (data: {
  profile_id: string;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: string;
}) => {
  try {
    await GetOrgSitesListSchema.validate(data);

    const { profile_id } = data;

    const params: Record<string, string | number> = {
      page: data.page ?? 0,
      limit: data.limit ?? 20,
    };

    if (data.sort_by) params.sort_by = data.sort_by;
    if (data.sort_dir) params.sort_dir = data.sort_dir;

    const response = await apiClient.get(`/profile/org/${profile_id}/sites`, {
      params,
    });
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to fetch organization sites list",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching organization sites list"
    );
  }
};

// Toggle is_public for an org-site association
export const toggleOrgSiteIsPublic = async (data: {
  org_id: number;
  profile_id: string;
  is_public: boolean;
}) => {
  try {
    const response = await apiClient.patch(
      "/profile/org/sites/association_is_public",
      data
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to update site visibility",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating site visibility"
    );
  }
};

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
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to fetch managed sites",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching managed sites"
    );
  }
};
