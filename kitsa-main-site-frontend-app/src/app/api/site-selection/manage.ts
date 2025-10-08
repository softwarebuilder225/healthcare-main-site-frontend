import * as Yup from "yup";
import { apbApiClient } from "../client";

// Validation Schemas
const createSiteSelectionSchema = Yup.object().shape({
  org_id: Yup.number().required("Organization is required"),
  trial_id: Yup.string().required("Trial ID is required"),
  version_name: Yup.string().required("Version name is required"),
  status: Yup.string()
    .oneOf(["draft", "in_progress", "completed", "archived"])
    .optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

const updateSiteSelectionSchema = Yup.object().shape({
  org_id: Yup.number().required("Organization is required"),
  site_selection_id: Yup.number().required(),
  trial_id: Yup.string().optional(),
  version_name: Yup.string().optional(),
  status: Yup.string()
    .oneOf(["draft", "in_progress", "completed", "archived"])
    .optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

const listSiteSelectionsSchema = Yup.object().shape({
  org_id: Yup.number().optional(),
  trial_id: Yup.string().optional(),
  status: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  page: Yup.number().min(0).default(0),
  limit: Yup.number().min(1).max(100).default(20),
  sort_by: Yup.string().default("created_at"),
  sort_dir: Yup.string().oneOf(["asc", "desc"]).default("desc"),
});

// API Functions

/**
 * Create a new site selection
 */
export const createSiteSelection = async (data: {
  org_id: number;
  trial_id: string;
  version_name: string;
  status?: "draft" | "in_progress" | "completed" | "archived";
  tags?: string[];
  notes?: string;
}) => {
  try {
    await createSiteSelectionSchema.validate(data);

    const response = await apbApiClient.post(
      "/manage/site-selection/add",
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to create site selection"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while creating site selection"
      );
    }
  }
};

/**
 * Update an existing site selection
 */
export const updateSiteSelection = async (
  siteSelectionId: number,
  data: {
    org_id: number;
    trial_id?: string;
    version_name?: string;
    status?: "draft" | "in_progress" | "completed" | "archived";
    tags?: string[];
    notes?: string;
  }
) => {
  try {
    const updateData = { site_selection_id: siteSelectionId, ...data };
    await updateSiteSelectionSchema.validate(updateData);

    const response = await apbApiClient.put(
      `/manage/site-selection/update/${siteSelectionId}`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update site selection"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site selection"
      );
    }
  }
};

/**
 * Delete a site selection by ID
 */
export const deleteSiteSelection = async (siteSelectionId: number) => {
  try {
    const response = await apbApiClient.delete(
      `/manage/site-selection/delete/${siteSelectionId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to delete site selection"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting site selection"
      );
    }
  }
};

/**
 * List site selections with optional filters and pagination
 */
export const filterSiteSelections = async (params: {
  org_id?: number;
  trial_id?: string;
  status?: string[];
  tags?: string[];
  notes?: string;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
}) => {
  try {
    await listSiteSelectionsSchema.validate(params);

    // Convert array parameters to the format FastAPI expects
    const queryParams: any = { ...params };

    // Handle array parameters - FastAPI expects them as repeated query params
    if (params.status && params.status.length > 0) {
      delete queryParams.status;
      queryParams["status[]"] = params.status;
    }

    if (params.tags && params.tags.length > 0) {
      delete queryParams.tags;
      queryParams["tags[]"] = params.tags;
    }

    const response = await apbApiClient.get("/manage/site-selection/list", {
      params: queryParams,
    });

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch site selections"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site selections"
      );
    }
  }
};

/**
 * Get a single site selection by ID
 */
export const getSiteSelection = async (siteSelectionId: number) => {
  try {
    const response = await apbApiClient.get(
      `/manage/site-selection/${siteSelectionId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch site selection"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site selection"
      );
    }
  }
};

// Export all functions
export default {
  createSiteSelection,
  updateSiteSelection,
  deleteSiteSelection,
  filterSiteSelections,
  getSiteSelection,
};
