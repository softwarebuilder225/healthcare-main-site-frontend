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
  site_id: Yup.number().required("site_id is required"),
  nct_id: Yup.string().required("nct_id is required"),
  is_visible: Yup.boolean().optional(),
  recruitment_status: Yup.string().optional(),
});

const DeleteSiteTrialSchema = Yup.object().shape({
  site_id: Yup.number().required("site_id is required"),
  nct_id: Yup.string().required("nct_id is required"),
});

const ListTrialsFromSiteSchema = Yup.object().shape({
  site_id: Yup.number().required("site_id is required"),
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(100).optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

// Sites List
export const filterManagedSites = async (data: ManageSiteFilter = {}) => {
  try {
    await FilterManagedSiteSchema.validate(data);

    const params: Record<string, string | number | string[]> = {};

    params.page = data.page ?? 0;
    params.limit = data.limit ?? 20;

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

// Site Data Contact (update)
export const updateSiteContact = async (siteId: number, data: any) => {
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

// QA Definitions (list)
export const getQADefinitions = async (
  params: { include_inactive?: boolean } = {}
) => {
  try {
    await GetQADefinitionsSchema.validate(params);

    const response = await apiClient.get("/manage-sites/qa/definitions", {
      params,
    });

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
export const updateSiteQA = async (siteId: number, data: { answers: any }) => {
  try {
    await UpdateSiteQASchema.validate(data);
    const response = await apiClient.put(`/manage-sites/qa/${siteId}`, data);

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
  site_id: number;
  nct_id: string;
  is_visible?: boolean;
  recruitment_status?: string;
}) => {
  try {
    await AddSiteTrialSchema.validate(data);
    const response = await apiClient.post("/manage-sites/trials/add", data);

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
  site_id: number;
  nct_id: string;
}) => {
  try {
    await DeleteSiteTrialSchema.validate(data);
    const response = await apiClient.post("/manage-sites/trials/delete", data);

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
export const ListTrialsFromSite = async (data: {
  site_id: number;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: string;
}) => {
  try {
    await ListTrialsFromSiteSchema.validate(data);
    const params: Record<string, string | number> = {
      site_id: data.site_id,
      page: data.page ?? 0,
      limit: data.limit ?? 20,
    };
    if (data.sort_by) params.sort_by = data.sort_by;
    if (data.sort_dir) params.sort_dir = data.sort_dir;

    const response = await apiClient.get("/manage-sites/trials/list", {
      params,
    });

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
