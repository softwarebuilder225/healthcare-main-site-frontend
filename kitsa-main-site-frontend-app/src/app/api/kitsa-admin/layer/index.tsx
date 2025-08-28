import * as Yup from "yup";
import apiClient from "../../client";
import { OrganizationInfo } from "@/types/org";

// Type definitions for layer group requests and responses
export interface ListGroupCentricRequest {
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: string;
  org_id_list?: number[]; // Changed from org_id to org_id_list (array)
  group_id?: number; // Added group_id filter
}

export interface ListOrgCentricRequest {
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: string;
  org_id?: number;
  is_public?: boolean;
  layer_id?: string;
}

export interface GetAllPrivateLayersRequest {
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
  is_added?: boolean; // Only for org layers endpoint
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

// New interfaces for group-centric responses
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

export interface OrgWithLayersResponse {
  org_id: number;
  org_uq_id?: string;
  org_name?: string;
  org_type?: string;
  layers: LayerInfo[];
  layer_count: number;
}

export interface GetOrgCentricLayersResponse {
  orgs: OrgWithLayersResponse[];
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

export interface GetAllPrivateLayersResponse {
  layers: LayerInfo[];
  layer_count: number;
  pagination: {
    total_items: number;
    total_pages: number;
    current_page: number;
    page_size: number;
    has_next: boolean;
    has_previous: boolean;
  };
}

export interface UpdateOrgLayerAccessRequest {
  target_org_id: number;
  target_layer_ids: number[];
}

export interface UpdateLayerOrgAccessRequest {
  target_group_id: number;
  target_org_ids: number[];
}

export interface AccessUpdateResponse {
  group_id?: number;
  created_org_ids?: number[];
  existing_org_ids?: number[];
  invalid_org_ids?: number[];
  deleted_org_ids?: number[];
  status: string;
  message: string;
}

// Updated validation schema for group-centric requests
const ListGroupCentricSchema = Yup.object().shape({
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

const ListOrgCentricSchema = Yup.object().shape({
  page: Yup.number().min(0, "Page must be 0 or greater").optional().default(0),
  limit: Yup.number()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit cannot exceed 100")
    .optional()
    .default(20),
  sort_by: Yup.string()
    .oneOf(["name", "layer_id", "is_public"], "Invalid sort field")
    .optional()
    .default("name"),
  sort_dir: Yup.string()
    .oneOf(["asc", "desc"], "Sort direction must be asc or desc")
    .optional()
    .default("asc"),
  org_id: Yup.number().optional(),
  is_public: Yup.boolean().optional(),
  layer_id: Yup.string().optional(),
});

const GetAllPrivateLayersRequestSchema = Yup.object().shape({
  org_id: Yup.number()
    .min(1, "Organization ID must be positive")
    .required("Organization ID is required"),
  page: Yup.number().min(0, "Page must be 0 or greater").optional().default(0),
  limit: Yup.number()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit cannot exceed 100")
    .optional()
    .default(20),
  sort_by: Yup.string()
    .oneOf(["name", "layer_id", "is_public", "is_added"], "Invalid sort field")
    .optional()
    .default("name"),
  sort_dir: Yup.string()
    .oneOf(["asc", "desc"], "Sort direction must be asc or desc")
    .optional()
    .default("asc"),
});

const UpdateOrgLayerAccessRequestSchema = Yup.object().shape({
  target_org_id: Yup.number().required("Organization ID is required"),
  target_layer_ids: Yup.array().required("Layer IDs are required"),
});

const UpdateLayerOrgAccessRequestSchema = Yup.object().shape({
  target_group_id: Yup.number().required("Group ID is required"),
  target_org_ids: Yup.array().required("Organization IDs are required"),
});

/**
 * Get all layer groups with their associated organizations (group-centric view)
 * Requires Kitsa admin or superadmin permissions
 */
export const getLayerCentricLayers = async (
  data: ListGroupCentricRequest = {}
): Promise<GetGroupCentricGroupsResponse> => {
  try {
    // Validate the request data
    const validatedData = await ListGroupCentricSchema.validate(data);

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

    const response = await apiClient.get("/manage/layers/list_group_centric", {
      params,
    });
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch layer groups"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching layer groups"
      );
    }
  }
};

/**
 * Get all organizations with their accessible layers (org-centric view)
 * Requires Kitsa admin or superadmin permissions
 */
export const getOrgCentricLayers = async (
  data: ListOrgCentricRequest = {}
): Promise<GetOrgCentricLayersResponse> => {
  try {
    // Validate the request data
    const validatedData = await ListOrgCentricSchema.validate(data);

    // Build query parameters, filtering out undefined values
    const params: Record<string, any> = {};

    if (validatedData.page !== undefined) params.page = validatedData.page;
    if (validatedData.limit !== undefined) params.limit = validatedData.limit;
    if (validatedData.sort_by !== undefined)
      params.sort_by = validatedData.sort_by;
    if (validatedData.sort_dir !== undefined)
      params.sort_dir = validatedData.sort_dir;
    if (validatedData.org_id !== undefined)
      params.org_id = validatedData.org_id;
    if (validatedData.is_public !== undefined)
      params.is_public = validatedData.is_public;
    if (validatedData.layer_id !== undefined)
      params.layer_id = validatedData.layer_id;

    const response = await apiClient.get("/manage/layers/list_org_centric", {
      params,
    });
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch org centric layers"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching org centric layers"
      );
    }
  }
};

/**
 * Get all private layers with access status for a specific organization
 * Requires Kitsa admin or superadmin permissions
 */
export const getAllPrivateLayers = async (
  data: GetAllPrivateLayersRequest
): Promise<GetAllPrivateLayersResponse> => {
  try {
    // Validate the request data
    const validatedData = await GetAllPrivateLayersRequestSchema.validate(data);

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
        responseData?.message || "Failed to fetch organization layers"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching organization layers"
      );
    }
  }
};

/**
 * Update organization access to multiple layers (org-centric access management)
 * Requires Kitsa admin or superadmin permissions
 *
 * This function will:
 * - Grant access to private layers that don't already have access
 * - Remove access to layers not in the target list
 * - Skip public layers (no access needed)
 * - Validate all layer IDs exist in the system
 */
export const updateOrgLayerAccess = async (
  data: UpdateOrgLayerAccessRequest
): Promise<AccessUpdateResponse> => {
  try {
    // Validate the request data
    const validatedData = await UpdateOrgLayerAccessRequestSchema.validate(
      data
    );

    const response = await apiClient.post("/manage/layers/access_org_centric", {
      target_org_id: validatedData.target_org_id,
      target_layer_ids: validatedData.target_layer_ids,
    });
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update organization layer access"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating organization layer access"
      );
    }
  }
};

/**
 * Update layer group access for multiple organizations (group-centric access management)
 * Requires Kitsa admin or superadmin permissions
 *
 * This function will:
 * - Grant access to organizations that don't already have access
 * - Remove access for organizations not in the target list
 * - Synchronize access to match exactly the target organization list
 * - Validate the group and all organization IDs exist in the system
 */
export const updateLayerOrgAccess = async (
  data: UpdateLayerOrgAccessRequest
): Promise<AccessUpdateResponse> => {
  try {
    // Validate the request data
    await UpdateLayerOrgAccessRequestSchema.validate(data);

    const response = await apiClient.post(
      "/manage/layers/access_layer_centric",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update layer group organization access"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating layer group organization access"
      );
    }
  }
};