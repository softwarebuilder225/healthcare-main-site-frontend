import * as Yup from "yup";
import { apbApiClient } from "../../client";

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

const siteSelectionTeamMemberSchema = Yup.object().shape({
  org_id: Yup.number().required(),
  site_selection_id: Yup.number().required(),
  team_members: Yup.array()
    .of(
      Yup.object()
        .shape({
          user_id: Yup.number().required(),
          role: Yup.string().required(),
          can_edit: Yup.boolean().required(),
          can_manage_team: Yup.boolean().required(),
        })
        .required()
    )
    .required(),
});

const deleteSiteSelectionTeamMemberSchema = Yup.object().shape({
  org_id: Yup.number().required(),
  site_selection_id: Yup.number().required(),
  user_ids: Yup.array().of(Yup.number().required()),
});

// API Functions

/**
 * Create a new site selection
 */
export const adminCreateSiteSelection = async (data: {
  org_id: number;
  user_id: number;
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
export const adminUpdateSiteSelection = async (data: {
  org_id: number;
  site_selection_id: number;
  trial_id?: string;
  version_name?: string;
  status?: "draft" | "in_progress" | "completed" | "archived";
  tags?: string[];
  notes?: string;
}) => {
  try {
    await updateSiteSelectionSchema.validate(data);

    const { org_id, site_selection_id } = data;

    const response = await apbApiClient.patch(
      `/manage/site-selection/update/${org_id}/${site_selection_id}`,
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
export const adminDeleteSiteSelection = async (
  orgId: number,
  siteSelectionId: number
) => {
  try {
    const response = await apbApiClient.delete(
      `/manage/site-selection/delete/${orgId}/${siteSelectionId}`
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
export const adminFilterSiteSelections = async (params: {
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
export const adminGetSiteSelectionDetails = async (
  orgId: number,
  siteSelectionId: number
) => {
  try {
    const response = await apbApiClient.get(
      `/manage/site-selection/detail/${orgId}/${siteSelectionId}`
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

// Team Management APIs
export const adminGetSiteSelectionTeamMembers = async (
  orgId: number,
  siteSelectionId: number
) => {
  try {
    const response = await apbApiClient.get(
      `/manage/site-selection/team/${orgId}/${siteSelectionId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch site selection team members");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site selection team members"
      );
    }
  }
};

export const adminAddSiteSelectionTeamMembers = async (data: any) => {
  try {
    await siteSelectionTeamMemberSchema.validate(data);
    const { org_id, site_selection_id, team_members } = data;
    const response = await apbApiClient.post(
      `/manage/site-selection/team/${org_id}/${site_selection_id}/add`,
      {
        org_id,
        site_selection_id,
        team_members,
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to add team members to site selection");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding team members to site selection"
      );
    }
  }
};

export const adminUpdateSiteSelectionTeamMembers = async (data: any) => {
  try {
    await siteSelectionTeamMemberSchema.validate(data);
    const { org_id, site_selection_id, team_members } = data;
    const response = await apbApiClient.put(
      `/manage/site-selection/team/${org_id}/${site_selection_id}/update`,
      {
        org_id,
        site_selection_id,
        team_members,
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to update team members for site selection");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating team members for site selection"
      );
    }
  }
};

export const adminDeleteSiteSelectionTeamMembers = async (data: any) => {
  try {
    await deleteSiteSelectionTeamMemberSchema.validate(data);
    const { org_id, site_selection_id, user_ids } = data;
    const response = await apbApiClient.put(
      `/manage/site-selection/team/${org_id}/${site_selection_id}/delete`,
      {
        org_id,
        site_selection_id,
        user_ids,
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to delete team members from site selection");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting team members from site selection"
      );
    }
  }
};

export const adminDeleteSingleSiteSelectionTeamMember = async (
  orgId: number,
  siteSelectionId: number,
  userIdToDelete: number
) => {
  try {
    const response = await apbApiClient.delete(
      `/manage/site-selection/team/${orgId}/${siteSelectionId}/members/${userIdToDelete}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to delete team member from site selection");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting team member from site selection"
      );
    }
  }
};
