import * as Yup from "yup";
import { apbApiClient } from "../client";

// Schema definitions
const siteSelectionListSchema = Yup.object().shape({
  org_id: Yup.number().optional(),
  trial_id: Yup.string().optional(),
  status: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  page: Yup.number().required(),
  limit: Yup.number().required(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

const siteSelectionDetailSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
});

const siteSelectionEditSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
  trial_id: Yup.string().nullable(),
  protocol_version_name: Yup.string().nullable(),
  status: Yup.string().nullable(),
  tags: Yup.array().of(Yup.string()).nullable(),
  notes: Yup.string().nullable(),
  trial_title: Yup.string().nullable(),
  conditions: Yup.array().of(Yup.string()).nullable(),
  trial_info: Yup.string().nullable(),
  primary_indication: Yup.string().nullable(),
  study_phase: Yup.string().nullable(),
  study_type: Yup.string().nullable(),
  intervention_model: Yup.string().nullable(),
  primary_purpose: Yup.string().nullable(),
  study_design: Yup.object().nullable(),
});

const siteSelectionUpdateSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  status: Yup.string().optional(),
});

const siteSelectionTeamMemberSchema = Yup.object().shape({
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
  org_id: Yup.number().optional(), // Added - set server-side
  user_id: Yup.number().optional(), // Added - set server-side
});

const deleteSiteSelectionTeamMemberSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
  user_ids: Yup.array().of(Yup.number().required()),
});

const addSiteToSiteSelectionSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
  site_id: Yup.number().required(),
  status: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  org_id: Yup.number().optional(), // Added
  user_id: Yup.number().optional(), // Added
});

const siteSelectionSitesListSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
  status: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  city: Yup.string().optional(),
  state: Yup.string().optional(),
  country: Yup.string().optional(),
  conditions: Yup.array().of(Yup.string()).optional(),
  sponsors: Yup.array().of(Yup.string()).optional(),
  facility_name: Yup.string().optional(),
  page: Yup.number().required(),
  limit: Yup.number().required(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

const updateSiteSelectionSiteSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
  site_selection_site_id: Yup.number().required(),
  tags: Yup.array().of(Yup.string()).optional(),
  status: Yup.string().optional(),
  notes: Yup.string().optional(),
});

const deleteSiteSelectionSiteSchema = Yup.object().shape({
  site_selection_id: Yup.number().required(),
  site_selection_site_ids: Yup.array().of(Yup.number().required()).required(),
});

const addSiteSelectionActivitySchema = Yup.object().shape({
  site_selection_site_id: Yup.number().required(),
  activity_type: Yup.string().required(),
  activity_detail: Yup.string().required(),
  activity_info: Yup.object().optional(),
  priority: Yup.string()
    .oneOf(["low", "medium", "high", "urgent"])
    .optional()
    .default("medium"),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  files: Yup.array().optional(),
  file_descriptions: Yup.array().of(Yup.string()).optional(),
});

const deleteSiteSelectionActivitySchema = Yup.object().shape({
  site_selection_site_id: Yup.number().required(),
  activity_id: Yup.number().required(),
});

const getSiteSelectionActivitiesSchema = Yup.object().shape({
  site_selection_site_id: Yup.number().required(),
  page: Yup.number().optional().default(0),
  page_size: Yup.number().optional().default(25),
  activity_type: Yup.string().optional(), // Changed from string to match backend expectation
  priority: Yup.string().optional(), // Changed from string to match backend expectation
  tags: Yup.array().of(Yup.string()).optional(),
  search: Yup.string().optional(),
});

const updateSiteSelectionActivitySchema = Yup.object().shape({
  site_selection_site_id: Yup.number().required(),
  activity_id: Yup.number().required(),
  priority: Yup.string().oneOf(["low", "medium", "high", "urgent"]).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

const editSiteSelectionActivitySchema = Yup.object().shape({
  site_selection_site_id: Yup.number().required(),
  activity_id: Yup.number().required(),
  activity_detail: Yup.string().optional(),
  activity_info: Yup.object().optional(),
  priority: Yup.string().oneOf(["low", "medium", "high", "urgent"]).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  files: Yup.array().optional(),
  file_descriptions: Yup.array().of(Yup.string()).optional(),
  delete_document_ids: Yup.array().of(Yup.number()).optional(),
});

// Interface definitions
interface SiteSelectionListData {
  org_id?: number;
  trial_id?: string;
  status?: string[];
  tags?: string[];
  notes?: string;
  page: number;
  limit: number;
  sort_by?: string;
  sort_dir?: string;
}

interface SiteSelectionDetailData {
  site_selection_id: number;
}

interface SiteSelectionEditData {
  site_selection_id: number;
  trial_id?: string;
  protocol_version_name?: string;
  status?: string;
  tags?: string[];
  notes?: string;
  trial_title?: string;
  conditions?: string[];
  trial_info?: string;
  primary_indication?: string;
  study_phase?: string;
  study_type?: string;
  intervention_model?: string;
  primary_purpose?: string;
  study_design?: Record<string, any>;
}

interface SiteSelectionUpdateData {
  site_selection_id: number;
  tags?: string[];
  notes?: string;
  status?: string;
}

interface SiteSelectionTeamMemberData {
  site_selection_id: number;
  team_members: {
    user_id: number;
    role: string;
    can_edit: boolean;
    can_manage_team: boolean;
  }[];
  org_id?: number; // Added - set server-side
  user_id?: number; // Added - set server-side
}

interface DeleteSiteSelectionTeamMemberData {
  site_selection_id: number;
  user_ids: number[];
}

interface AddSiteToSiteSelectionData {
  site_selection_id: number;
  site_id: number;
  status?: string;
  tags?: string[];
  notes?: string;
  org_id?: number;
  user_id?: number;
}

interface SiteSelectionSitesListData {
  site_selection_id: number;
  status?: string[];
  tags?: string[];
  notes?: string;
  city?: string;
  state?: string;
  country?: string;
  conditions?: string[];
  sponsors?: string[];
  facility_name?: string;
  page: number;
  limit: number;
  sort_by?: string;
  sort_dir?: string;
}

interface UpdateSiteSelectionSiteData {
  site_selection_id: number;
  site_selection_site_id: number;
  tags?: string[];
  status?: string;
  notes?: string;
}

interface DeleteSiteSelectionSiteData {
  site_selection_id: number;
  site_selection_site_ids: number[];
}

interface AddSiteSelectionActivityData {
  site_selection_site_id: number;
  activity_type: string;
  activity_detail: string;
  activity_info?: Record<string, any>;
  priority?: "low" | "medium" | "high" | "urgent";
  tags?: string[];
  notes?: string;
  files?: File[];
  file_descriptions?: string[];
}

interface DeleteSiteSelectionActivityData {
  site_selection_site_id: number;
  activity_id: number;
}

interface GetSiteSelectionActivitiesData {
  site_selection_site_id: number;
  page?: number;
  page_size?: number;
  activity_type?: string;
  priority?: string;
  tags?: string[];
  search?: string;
  sort_by?: string;
  sort_dir?: string;
}

interface UpdateSiteSelectionActivityData {
  site_selection_site_id: number;
  activity_id: number;
  priority?: "low" | "medium" | "high" | "urgent";
  tags?: string[];
  notes?: string;
}

interface EditSiteSelectionActivityData {
  site_selection_site_id: number;
  activity_id: number;
  activity_detail?: string;
  activity_info?: Record<string, any>;
  priority?: "low" | "medium" | "high" | "urgent";
  tags?: string[];
  notes?: string;
  files?: File[];
  file_descriptions?: string[];
  delete_document_ids?: number[];
}

// Helper function to build FormData
const buildActivityFormData = (
  data: AddSiteSelectionActivityData
): FormData => {
  const formData = new FormData();

  // Required fields
  formData.append(
    "site_selection_site_id",
    data.site_selection_site_id.toString()
  );
  formData.append("activity_type", data.activity_type);

  // Activity detail - required field, send even if empty string
  formData.append("activity_detail", data.activity_detail || "");

  // Optional fields
  if (data.activity_info && Object.keys(data.activity_info).length > 0) {
    formData.append("activity_info", JSON.stringify(data.activity_info));
  }

  if (data.priority) {
    formData.append("priority", data.priority);
  }

  if (data.tags && data.tags.length > 0) {
    formData.append("tags", JSON.stringify(data.tags));
  }

  if (data.notes) {
    formData.append("notes", data.notes);
  }

  // Files and descriptions
  if (data.files && data.files.length > 0) {
    // Append all files
    data.files.forEach((file) => {
      formData.append("files", file);
    });

    // Create descriptions array - one per file
    // If file_descriptions is provided, use it; otherwise, create empty descriptions
    const descriptions: string[] = [];
    if (data.file_descriptions && data.file_descriptions.length > 0) {
      // Use provided descriptions, pad with empty strings if needed
      for (let i = 0; i < data.files.length; i++) {
        descriptions.push(data.file_descriptions[i] || "");
      }
    } else {
      // Create empty descriptions for all files
      descriptions.push(...new Array(data.files.length).fill(""));
    }

    // Send as JSON array string
    formData.append("file_descriptions", JSON.stringify(descriptions));
  }

  return formData;
};

// Helper function to build FormData for editing activity
const buildEditActivityFormData = (
  data: EditSiteSelectionActivityData
): FormData => {
  const formData = new FormData();

  // Required fields
  formData.append(
    "site_selection_site_id",
    data.site_selection_site_id.toString()
  );
  formData.append("activity_id", data.activity_id.toString());

  // Optional fields
  if (data.activity_detail !== undefined) {
    formData.append("activity_detail", data.activity_detail);
  }

  if (data.activity_info && Object.keys(data.activity_info).length > 0) {
    formData.append("activity_info", JSON.stringify(data.activity_info));
  }

  if (data.priority) {
    formData.append("priority", data.priority);
  }

  if (data.tags && data.tags.length > 0) {
    formData.append("tags", JSON.stringify(data.tags));
  }

  if (data.notes !== undefined) {
    formData.append("notes", data.notes);
  }

  // Files and descriptions
  if (data.files && data.files.length > 0) {
    // Append all files
    data.files.forEach((file) => {
      formData.append("files", file);
    });

    // Create descriptions array - one per file
    const descriptions: string[] = [];
    if (data.file_descriptions && data.file_descriptions.length > 0) {
      // Use provided descriptions, pad with empty strings if needed
      for (let i = 0; i < data.files.length; i++) {
        descriptions.push(data.file_descriptions[i] || "");
      }
    } else {
      // Create empty descriptions for all files
      descriptions.push(...new Array(data.files.length).fill(""));
    }

    // Send as JSON array string
    formData.append("file_descriptions", JSON.stringify(descriptions));
  }

  // Document deletion IDs
  if (data.delete_document_ids && data.delete_document_ids.length > 0) {
    formData.append(
      "delete_document_ids",
      JSON.stringify(data.delete_document_ids)
    );
  }

  return formData;
};

// API functions
export const getSiteSelections = async (data: SiteSelectionListData) => {
  try {
    await siteSelectionListSchema.validate(data);
    const { ...queryParams } = data;
    const response = await apbApiClient.get("/site-selection/list", {
      params: {
        ...queryParams,
        sort_by: queryParams.sort_by || "created_at",
        sort_dir: queryParams.sort_dir || "desc",
      },
    });

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch site selections");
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

export const getSiteSelectionDetail = async (data: SiteSelectionDetailData) => {
  try {
    await siteSelectionDetailSchema.validate(data);
    const { site_selection_id } = data;
    const response = await apbApiClient.get(
      `/site-selection/detail/${site_selection_id}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch site selection details");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site selection details"
      );
    }
  }
};

export const editSiteSelection = async (data: SiteSelectionEditData) => {
  try {
    await siteSelectionEditSchema.validate(data);
    const { site_selection_id, ...editData } = data;
    const response = await apbApiClient.put(
      `/site-selection/edit/${site_selection_id}`,
      editData
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to edit site selection");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while editing site selection"
      );
    }
  }
};

export const updateSiteSelection = async (data: SiteSelectionUpdateData) => {
  try {
    await siteSelectionUpdateSchema.validate(data);
    const { site_selection_id, ...updateData } = data;
    const response = await apbApiClient.patch(
      `/site-selection/update/${site_selection_id}`,
      updateData
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to update site selection");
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

// Team Management APIs
export const getSiteSelectionTeamMembers = async (siteSelectionId: number) => {
  try {
    const response = await apbApiClient.get(
      `/site-selection/team/${siteSelectionId}`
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

export const addSiteSelectionTeamMembers = async (
  data: SiteSelectionTeamMemberData
) => {
  try {
    await siteSelectionTeamMemberSchema.validate(data);
    const { site_selection_id, team_members } = data;
    const response = await apbApiClient.post(
      `/site-selection/team/${site_selection_id}/add`,
      {
        site_selection_id,
        team_members,
        // These will be overridden by backend from user_context
        org_id: 0,
        user_id: 0,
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

export const updateSiteSelectionTeamMembers = async (
  data: SiteSelectionTeamMemberData
) => {
  try {
    await siteSelectionTeamMemberSchema.validate(data);
    const { site_selection_id, team_members } = data;
    const response = await apbApiClient.put(
      `/site-selection/team/${site_selection_id}/update`,
      {
        site_selection_id,
        team_members,
        // These will be overridden by backend from user_context
        org_id: 0,
        user_id: 0,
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

export const deleteSiteSelectionTeamMembers = async (
  data: DeleteSiteSelectionTeamMemberData
) => {
  try {
    await deleteSiteSelectionTeamMemberSchema.validate(data);
    const { site_selection_id, user_ids } = data;
    const response = await apbApiClient.put(
      `/site-selection/team/${site_selection_id}/delete`,
      {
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

export const deleteSingleSiteSelectionTeamMember = async (
  siteSelectionId: number,
  userIdToDelete: number
) => {
  try {
    const response = await apbApiClient.delete(
      `/site-selection/team/${siteSelectionId}/members/${userIdToDelete}`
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

// Site Management APIs
export const addSiteToSiteSelection = async (
  data: AddSiteToSiteSelectionData
) => {
  try {
    await addSiteToSiteSelectionSchema.validate(data);
    const { site_selection_id, ...addData } = data;
    const response = await apbApiClient.post(
      `/site-selection/sites/add/${site_selection_id}`,
      {
        ...addData,
        site_selection_id,
        // The backend expects these fields in the body even though they're set server-side
        org_id: 0, // Will be overridden by backend
        user_id: 0, // Will be overridden by backend
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to add site to site selection");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding site to site selection"
      );
    }
  }
};

export const getSiteSelectionSites = async (
  data: SiteSelectionSitesListData
) => {
  try {
    await siteSelectionSitesListSchema.validate(data);
    const { site_selection_id, ...queryParams } = data;
    const response = await apbApiClient.get(
      `/site-selection/sites/list/${site_selection_id}`,
      {
        params: {
          ...queryParams,
          sort_by: queryParams.sort_by || "created_at",
          sort_dir: queryParams.sort_dir || "desc",
        },
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch site selection sites");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site selection sites"
      );
    }
  }
};

export const updateSiteSelectionSite = async (
  data: UpdateSiteSelectionSiteData
) => {
  try {
    await updateSiteSelectionSiteSchema.validate(data);
    const { site_selection_id, site_selection_site_id, ...updateData } = data;
    const response = await apbApiClient.patch(
      `/site-selection/sites/update/${site_selection_id}/${site_selection_site_id}`,
      {
        site_selection_id,
        site_selection_site_id,
        ...updateData,
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to update site selection site");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site selection site"
      );
    }
  }
};

export const deleteSiteFromSiteSelection = async (
  data: DeleteSiteSelectionSiteData
) => {
  try {
    await deleteSiteSelectionSiteSchema.validate(data);
    const { site_selection_id, site_selection_site_ids } = data;

    const response = await apbApiClient.post(
      // Changed from .request to .post
      `/site-selection/delete/${site_selection_id}`,
      {
        site_selection_site_ids,
        user_id: 0,
        org_id: 0,
        site_selection_id: site_selection_id,
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to delete site(s) from site selection"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting site(s) from site selection"
      );
    }
  }
};

// Site Feasibility Management APIs
export const addSiteSelectionActivity = async (
  data: AddSiteSelectionActivityData
) => {
  try {
    console.log("**************************:::", data);
    // Validate the data
    await addSiteSelectionActivitySchema.validate(data);

    // Build FormData
    const formData = buildActivityFormData(data);

    // Send request without manually setting Content-Type
    const response = await apbApiClient.post(
      "/site-selection/activity/add",
      formData
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to add site selection activity"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding site selection activity"
      );
    }
  }
};

export const deleteSiteSelectionActivity = async (
  data: DeleteSiteSelectionActivityData
) => {
  try {
    await deleteSiteSelectionActivitySchema.validate(data);
    const { site_selection_site_id, activity_id } = data;
    const response = await apbApiClient.delete(
      `/site-selection/activity/delete/${site_selection_site_id}/${activity_id}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to delete site selection activity");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting site selection activity"
      );
    }
  }
};

export const getSiteSelectionActivities = async (
  data: GetSiteSelectionActivitiesData
) => {
  try {
    await getSiteSelectionActivitiesSchema.validate(data);
    const {
      site_selection_site_id,
      page = 0,
      page_size = 25,
      sort_by = "created_at",
      sort_dir = "desc",
      activity_type,
      priority,
      tags,
    } = data;

    // Build params object, using array params for activity_type, priority, tags[]
    const params: Record<string, any> = {
      page,
      page_size,
      sort_by,
      sort_dir,
    };

    if (activity_type && activity_type.length > 0) {
      params.activity_type = activity_type; // Axios will serialize as repeated params
    }
    if (priority && priority.length > 0) {
      params.priority = priority;
    }
    if (tags && tags.length > 0) {
      params["tags[]"] = tags; // Use brackets for tags[]
    }

    const response = await apbApiClient.get(
      `/site-selection/activity/list/${site_selection_site_id}`,
      { params }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch site selection activities"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site selection activities"
      );
    }
  }
};

export const updateSiteSelectionActivity = async (
  data: UpdateSiteSelectionActivityData
) => {
  try {
    await updateSiteSelectionActivitySchema.validate(data);
    const { site_selection_site_id, activity_id, ...updateData } = data;
    const response = await apbApiClient.patch(
      `/site-selection/activity/update/${site_selection_site_id}/${activity_id}`,
      {
        site_selection_site_id,
        activity_id,
        ...updateData,
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update site selection activity"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site selection activity"
      );
    }
  }
};

// Update the editSiteSelectionActivity function with debugging
export const editSiteSelectionActivity = async (
  data: EditSiteSelectionActivityData
) => {
  try {
    // Validate the data
    await editSiteSelectionActivitySchema.validate(data);

    const { site_selection_site_id, activity_id } = data;

    // Build FormData
    const formData = buildEditActivityFormData(data);

    // Debug: Log FormData contents
    console.log("FormData contents:");
    const entries = Array.from(formData.entries());
    entries.forEach(([key, value]) => {
      console.log(`${key}:`, value);
    });

    // Send request without manually setting Content-Type
    const response = await apbApiClient.put(
      `/site-selection/activity/edit/${site_selection_site_id}/${activity_id}`,
      formData
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to edit site selection activity"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while editing site selection activity"
      );
    }
  }
};
