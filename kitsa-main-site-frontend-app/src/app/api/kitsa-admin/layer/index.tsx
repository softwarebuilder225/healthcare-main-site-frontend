import * as Yup from "yup";
import apiClient from "../../client";
import { OrganizationInfo } from "@/types/org";

// Type definitions for layer group requests and responses
export interface ListGroupCentricRequest {
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: string;
  org_id_list?: number[];
  group_id?: number;
}

export interface ListOrgCentricRequest {
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: string;
  org_id_list?: number[];
  group_id?: number;
}

export interface GetAllPrivateLayerGroupsRequest {
  org_id: number;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: string;
}

export interface LayerInfo {
  id: number;
  layer_id: string;
  name: string;
  is_active: boolean;
  is_public: boolean;
  l1_id?: string;
  l1_name?: string;
  l1_v_value?: string;
  l1_v_label?: string;
  l2_id?: string;
  l2_name?: string;
  l2_v_value?: string;
  l2_v_label?: string;
  l3_id?: string;
  l3_name?: string;
  l3_v_value?: string;
  l3_v_label?: string;
  is_added?: boolean;
}

export interface LayerGroupInfo {
  id: number;
  layer_group_name: string;
  is_added?: boolean;
}

export interface LayerWithOrgsResponse {
  id: number;
  layer_id: string;
  name: string;
  is_active: boolean;
  is_public: boolean;
  l1_id?: string;
  l1_name?: string;
  l1_v_value?: string;
  l1_v_label?: string;
  l2_id?: string;
  l2_name?: string;
  l2_v_value?: string;
  l2_v_label?: string;
  l3_id?: string;
  l3_name?: string;
  l3_v_value?: string;
  l3_v_label?: string;
  organizations: OrganizationInfo[];
  organization_count: number;
}

export interface GroupWithOrgsResponse {
  group_id: number;
  layer_group_name: string;
  organizations: OrganizationInfo[];
  organization_count: number;
}

export interface GetGroupCentricGroupsResponse {
  groups: GroupWithOrgsResponse[];
  pagination: {
    total_items: number;
    total_pages: number;
    current_page: number;
    page_size: number;
    has_next: boolean;
    has_previous: boolean;
  };
  filters?: Record<string, any>;
}

export interface OrgWithLayerGroupsResponse {
  org_id: number;
  org_uq_id?: string;
  org_name?: string;
  org_type?: string;
  layer_groups: LayerGroupInfo[];
  layer_group_count: number;
}

export interface GetOrgCentricLayerGroupsResponse {
  orgs: OrgWithLayerGroupsResponse[];
  pagination: {
    total_items: number;
    total_pages: number;
    current_page: number;
    page_size: number;
    has_next: boolean;
    has_previous: boolean;
  };
  filters?: Record<string, any>;
}

export interface GetAllPrivateLayerGroupsResponse {
  layer_groups: LayerGroupInfo[];
  layer_group_count: number;
  pagination: {
    total_items: number;
    total_pages: number;
    current_page: number;
    page_size: number;
    has_next: boolean;
    has_previous: boolean;
  };
}

export interface UpdateOrgLayerGroupAccessRequest {
  target_org_id: number;
  target_group_ids: number[];
}

export interface UpdateLayerOrgAccessRequest {
  target_group_id: number;
  target_org_ids: number[];
}

export interface AccessUpdateResponse {
  org_id?: number;
  created_group_ids?: number[];
  existing_group_ids?: number[];
  invalid_group_ids?: number[];
  deleted_group_ids?: number[];
  status: string;
  message: string;
}

const ListGroupOrgCentricSchema = Yup.object().shape({
  page: Yup.number().min(0, "Page must be 0 or greater").optional().default(0),
  limit: Yup.number()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit cannot exceed 100")
    .optional()
    .default(20),
  sort_by: Yup.string()
    .oneOf(["name", "group_id"], "Invalid sort field")
    .optional()
    .default("name"),
  sort_dir: Yup.string()
    .oneOf(["asc", "desc"], "Sort direction must be asc or desc")
    .optional()
    .default("asc"),
  org_id_list: Yup.array().of(Yup.number().positive("Organization ID must be positive")).optional(),
  group_id: Yup.number().positive("Group ID must be positive").optional(),
});

const UpdateOrgLayerGroupAccessRequestSchema = Yup.object().shape({
  target_org_id: Yup.number().required("Organization ID is required"),
  target_group_ids: Yup.array().required("Layer group IDs are required"),
});

const GetAllPrivateLayerGroupsRequestSchema = Yup.object().shape({
  org_id: Yup.number().required("Organization ID is required"),
  page: Yup.number().min(0, "Page must be 0 or greater").optional().default(0),
  limit: Yup.number()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit cannot exceed 100")
    .optional()
    .default(20),
  sort_by: Yup.string()
    .oneOf(["name", "group_id"], "Invalid sort field")
    .optional()
    .default("name"),
  sort_dir: Yup.string()
    .oneOf(["asc", "desc"], "Sort direction must be asc or desc")
    .optional()
    .default("asc"),
});

/**
 * Get all organizations with their accessible layer groups (org-centric view)
 * Requires Kitsa admin or superadmin permissions
 */
export const getOrgCentricLayers = async (
  data: ListOrgCentricRequest = {}
): Promise<GetOrgCentricLayerGroupsResponse> => {
  try {
    // Validate the request data
    const validatedData = await ListGroupOrgCentricSchema.validate(data);

    // Build query parameters, filtering out undefined values
    const params: Record<string, any> = {};

    if (validatedData.page !== undefined) params.page = validatedData.page;
    if (validatedData.limit !== undefined) params.limit = validatedData.limit;
    if (validatedData.sort_by !== undefined)
      params.sort_by = validatedData.sort_by;
    if (validatedData.sort_dir !== undefined)
      params.sort_dir = validatedData.sort_dir;
    if (validatedData.org_id_list !== undefined && validatedData.org_id_list.length > 0)
      params.org_id_list = validatedData.org_id_list;
    if (validatedData.group_id !== undefined)
      params.group_id = validatedData.group_id;

    const response = await apiClient.get("/manage/layers/list_org_centric", {
      params,
      paramsSerializer: {
        indexes: null, // This will serialize arrays as org_id_list=3&org_id_list=21 instead of org_id_list[]=3&org_id_list[]=21
      },
    });
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch org centric layer groups"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching org centric layer groups"
      );
    }
  }
};

/**
 * Get all organizations with their accessible layers (org-centric view)
 * Requires Kitsa admin or superadmin permissions
 *
 * This function will:
 * - Grant access to layer groups that don't already have access
 * - Remove access to groups not in the target list
 * - Validate all group IDs exist in the system
 */
export const updateOrgLayerAccess = async (
  data: UpdateOrgLayerGroupAccessRequest
): Promise<AccessUpdateResponse> => {
  try {
    // Validate the request data
    const validatedData = await UpdateOrgLayerGroupAccessRequestSchema.validate(
      data
    );

    const response = await apiClient.post("/manage/layers/access_org_centric", {
      target_org_id: validatedData.target_org_id,
      target_group_ids: validatedData.target_group_ids, // Changed from target_layer_ids
    });
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update organization layer group access"
      );
    }

    return responseData?.data || responseData; // Handle both response formats
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating organization layer group access"
      );
    }
  }
};

/**
 * Get all layer-centric groups with their associated organizations (layer-centric view)
 * Requires Kitsa admin or superadmin permissions
 */
export const getLayerCentricLayers = async (
  data: ListGroupCentricRequest = {}
): Promise<GetGroupCentricGroupsResponse> => {
  const validatedData = await ListGroupOrgCentricSchema.validate(data);


  const params: Record<string, any> = {};

  if (validatedData.page !== undefined) params.page = validatedData.page;
  if (validatedData.limit !== undefined) params.limit = validatedData.limit;
  if (validatedData.sort_by !== undefined)
    params.sort_by = validatedData.sort_by;
  if (validatedData.sort_dir !== undefined)
    params.sort_dir = validatedData.sort_dir;
  if (validatedData.org_id_list !== undefined && validatedData.org_id_list.length > 0)
    params.org_id_list = validatedData.org_id_list;
  if (validatedData.group_id !== undefined)
    params.group_id = validatedData.group_id;

  try {
    const response = await apiClient.get("/manage/layers/list_group_centric", {
      params,
      paramsSerializer: {
        indexes: null, // This will serialize arrays as org_id_list=3&org_id_list=21 instead of org_id_list[]=3&org_id_list[]=21
      },
    });
    return response.data?.data;
  } catch (error) {
    throw new Error("Failed to fetch layer centric groups");
  }
};

/**
 * Get all layer groups with access status for a specific organization
 * Requires Kitsa admin or superadmin permissions
 */
export const getAllPrivateLayerGroups = async (
  data: GetAllPrivateLayerGroupsRequest
): Promise<GetAllPrivateLayerGroupsResponse> => {
  try {
    // Validate the request data
    const validatedData = await GetAllPrivateLayerGroupsRequestSchema.validate(data);

    // Build query parameters, filtering out undefined values
    const params: Record<string, any> = {};

    if (validatedData.page !== undefined) params.page = validatedData.page;
    if (validatedData.limit !== undefined) params.limit = validatedData.limit;
    if (validatedData.sort_by !== undefined)
      params.sort_by = validatedData.sort_by;
    if (validatedData.sort_dir !== undefined)
      params.sort_dir = validatedData.sort_dir;

    const response = await apiClient.get(
      `/manage/layers/get_org_layers/${validatedData.org_id}`,
      {
        params,
      }
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch organization layer groups"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching organization layer groups"
      );
    }
  }
};

export const updateLayerOrgAccess = async (
  data: UpdateLayerOrgAccessRequest
): Promise<AccessUpdateResponse> => {
  try {
    const response = await apiClient.post(
      "/manage/layers/access_layer_centric",
      data
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to update layer organization access");
  }
};