import * as Yup from "yup";
import apiClient from "../../client";
import { AxiosError } from "axios";

// Type definitions for requests and responses
export interface LayerListRequest {
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: string;
  org_id?: number;
  is_public?: boolean;
  layer_id?: string;
}

export interface OrgListRequest {
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: string;
  org_id?: number;
  is_public?: boolean;
  layer_id?: string;
}

export interface OrgLayersRequest {
  org_id: number;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: string;
}

export interface OrganizationInfo {
  org_id: number;
  org_uq_id?: string;
  org_name?: string;
  org_type?: string;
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

export interface OrganizationWithLayersResponse {
  org_id: number;
  org_uq_id?: string;
  org_name?: string;
  org_type?: string;
  layers: LayerInfo[];
  layer_count: number;
}

export interface AdminLayersListResponse {
  layers: LayerWithOrgsResponse[];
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

export interface AdminOrgLayersListResponse {
  orgs: OrganizationWithLayersResponse[];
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

export interface AdminOrgSpecificLayersResponse {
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

// Validation schemas
const LayerListRequestSchema = Yup.object().shape({
  page: Yup.number().min(0, "Page must be 0 or greater").optional().default(0),
  limit: Yup.number().min(1, "Limit must be at least 1").max(100, "Limit cannot exceed 100").optional().default(20),
  sort_by: Yup.string().oneOf(["name", "layer_id", "is_public"], "Invalid sort field").optional().default("name"),
  sort_dir: Yup.string().oneOf(["asc", "desc"], "Sort direction must be asc or desc").optional().default("asc"),
  org_id: Yup.number().min(1, "Organization ID must be positive").optional(),
  is_public: Yup.boolean().optional(),
  layer_id: Yup.string().optional(),
});

const OrgListRequestSchema = Yup.object().shape({
  page: Yup.number().min(0, "Page must be 0 or greater").optional().default(0),
  limit: Yup.number().min(1, "Limit must be at least 1").max(100, "Limit cannot exceed 100").optional().default(20),
  sort_by: Yup.string().oneOf(["name", "layer_id", "is_public"], "Invalid sort field").optional().default("name"),
  sort_dir: Yup.string().oneOf(["asc", "desc"], "Sort direction must be asc or desc").optional().default("asc"),
  org_id: Yup.number().min(1, "Organization ID must be positive").optional(),
  is_public: Yup.boolean().optional(),
  layer_id: Yup.string().optional(),
});

const OrgLayersRequestSchema = Yup.object().shape({
  org_id: Yup.number().min(1, "Organization ID must be positive").required("Organization ID is required"),
  page: Yup.number().min(0, "Page must be 0 or greater").optional().default(0),
  limit: Yup.number().min(1, "Limit must be at least 1").max(100, "Limit cannot exceed 100").optional().default(20),
  sort_by: Yup.string().oneOf(["name", "layer_id", "is_public", "is_added"], "Invalid sort field").optional().default("name"),
  sort_dir: Yup.string().oneOf(["asc", "desc"], "Sort direction must be asc or desc").optional().default("asc"),
});

/**
 * Get all layers with their associated organizations (layer-centric view)
 * Requires Kitsa admin or superadmin permissions
 */
export const getAdminLayersList = async (data: LayerListRequest = {}): Promise<AdminLayersListResponse> => {
  try {
    // Validate the request data
    const validatedData = await LayerListRequestSchema.validate(data);

    // Build query parameters, filtering out undefined values
    const params: Record<string, any> = {};
    
    if (validatedData.page !== undefined) params.page = validatedData.page;
    if (validatedData.limit !== undefined) params.limit = validatedData.limit;
    if (validatedData.sort_by !== undefined) params.sort_by = validatedData.sort_by;
    if (validatedData.sort_dir !== undefined) params.sort_dir = validatedData.sort_dir;
    if (validatedData.org_id !== undefined) params.org_id = validatedData.org_id;
    if (validatedData.is_public !== undefined) params.is_public = validatedData.is_public;
    if (validatedData.layer_id !== undefined) params.layer_id = validatedData.layer_id;

    const response = await apiClient.get("/layers/admin/list_layers", {
      params,
    });

    if (response.status === 200) {
      return response.data.data; // Assuming the response follows StandardResponse format
    } else {
      throw new Error(response.data.exception || "Failed to fetch layers list");
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(error.response?.data?.details?.detail || "Invalid request data for fetching layers list");
    } else {
      throw new Error(error instanceof Error ? error.message : "An unexpected error occurred while fetching layers list");
    }
  }
};

/**
 * Get all organizations with their accessible layers (org-centric view)
 * Requires Kitsa admin or superadmin permissions
 */
export const getAdminOrgsList = async (data: OrgListRequest = {}): Promise<AdminOrgLayersListResponse> => {
  try {
    // Validate the request data
    const validatedData = await OrgListRequestSchema.validate(data);

    // Build query parameters, filtering out undefined values
    const params: Record<string, any> = {};
    
    if (validatedData.page !== undefined) params.page = validatedData.page;
    if (validatedData.limit !== undefined) params.limit = validatedData.limit;
    if (validatedData.sort_by !== undefined) params.sort_by = validatedData.sort_by;
    if (validatedData.sort_dir !== undefined) params.sort_dir = validatedData.sort_dir;
    if (validatedData.org_id !== undefined) params.org_id = validatedData.org_id;
    if (validatedData.is_public !== undefined) params.is_public = validatedData.is_public;
    if (validatedData.layer_id !== undefined) params.layer_id = validatedData.layer_id;

    const response = await apiClient.get("/layers/admin/list_orgs", {
      params,
    });

    if (response.status === 200) {
      return response.data.data; // Assuming the response follows StandardResponse format
    } else {
      throw new Error(response.data.exception || "Failed to fetch organizations list");
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(error.response?.data?.details?.detail || "Invalid request data for fetching organizations list");
    } else {
      throw new Error(error instanceof Error ? error.message : "An unexpected error occurred while fetching organizations list");
    }
  }
};

/**
 * Get all private layers with access status for a specific organization
 * Requires Kitsa admin or superadmin permissions
 */
export const getAdminOrgLayers = async (data: OrgLayersRequest): Promise<AdminOrgSpecificLayersResponse> => {
  try {
    // Validate the request data
    const validatedData = await OrgLayersRequestSchema.validate(data);

    // Build query parameters, filtering out undefined values
    const params: Record<string, any> = {};
    
    if (validatedData.page !== undefined) params.page = validatedData.page;
    if (validatedData.limit !== undefined) params.limit = validatedData.limit;
    if (validatedData.sort_by !== undefined) params.sort_by = validatedData.sort_by;
    if (validatedData.sort_dir !== undefined) params.sort_dir = validatedData.sort_dir;

    const response = await apiClient.get(`/layers/admin/get_org_layers/${validatedData.org_id}`, {
      params,
    });

    if (response.status === 200) {
      return response.data.data; // Assuming the response follows StandardResponse format
    } else {
      throw new Error(response.data.exception || "Failed to fetch organization layers");
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(error.response?.data?.details?.detail || "Invalid request data for fetching organization layers");
    } else {
      throw new Error(error instanceof Error ? error.message : "An unexpected error occurred while fetching organization layers");
    }
  }
};