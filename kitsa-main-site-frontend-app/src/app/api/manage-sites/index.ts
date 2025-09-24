import * as Yup from "yup";
import apiClient from "../client";
import { ManageSiteFilter } from "@/types/sites/manage-site";

// GET Managed Sites - Retrieve sites managed by the active organization
const FilterManagedSiteSchema = Yup.object().shape({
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

// Trial management schemas
const AddSiteTrialSchema = Yup.object().shape({
  site_id: Yup.number().required(),
  nct_id: Yup.string().required(),
  trial_title: Yup.string().optional(),
  conditions: Yup.array().of(Yup.string()).optional(),
  sponsors: Yup.array().of(Yup.string()).optional(),
  recruit_status: Yup.string().optional(),
  phase: Yup.string().optional(),
  study_type: Yup.string().optional(),
  start_date: Yup.string().optional(),
  completion_date: Yup.string().optional(),
  enrollment: Yup.number().optional(),
  description: Yup.string().optional(),
});

const DeleteSiteTrialSchema = Yup.object().shape({
  site_id: Yup.number().required(),
  nct_id: Yup.string().required(),
});

const ListTrialsFromSiteSchema = Yup.object().shape({
  site_id: Yup.number().required(),
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(100).optional(),
  search: Yup.string().optional(),
  conditions: Yup.array().of(Yup.string()).optional(),
  sponsors: Yup.array().of(Yup.string()).optional(),
  recruit_status: Yup.string().optional(),
  phase: Yup.string().optional(),
  study_type: Yup.string().optional(),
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

export const FilterManagedSites = async (data: ManageSiteFilter = {}) => {
  try {
    console.log(data);
    await FilterManagedSiteSchema.validate(data);

    // Build query parameters - only include defined values
    const params: Record<string, string | number | string[]> = {};

    // Set defaults for page and limit
    params.page = data.page ?? 0;
    params.limit = data.limit ?? 20;

    // Add optional parameters if they exist
    if (data.search) params.search = data.search;
    if (data.tags && data.tags.length > 0) params.tags = data.tags;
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

    const response = await apiClient.get("/manage-sites/list", { params });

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

// Trial management functions
export const addSiteTrial = async (data: any) => {
  try {
    await AddSiteTrialSchema.validate(data);
    const response = await apiClient.post("/manage-sites/trials/add", data);

    const responseData = response.data;

    if (responseData?.status === "error") {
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

export const deleteSiteTrial = async (data: any) => {
  try {
    await DeleteSiteTrialSchema.validate(data);
    const response = await apiClient.post("/manage-sites/trials/delete", data);

    const responseData = response.data;

    if (responseData?.status === "error") {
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

export const ListTrialsFromSite = async (data: any) => {
  try {
    await ListTrialsFromSiteSchema.validate(data);
    const response = await apiClient.get("/manage-sites/trials/list", {
      params: data,
    });

    const responseData = response.data;

    if (responseData?.status === "error") {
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

export const UpdateSiteContact = async (siteId: number, data: any) => {
  try {
    await UpdateSiteContactSchema.validate(data);
    const response = await apiClient.put(
      `/manage-sites/contact/${siteId}`,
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
