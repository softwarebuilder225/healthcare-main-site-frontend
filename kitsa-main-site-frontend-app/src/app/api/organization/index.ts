import * as Yup from "yup";
import apiClient from "@/app/api/client";

import { AddUserForm, UpdateUserAPIForm, OrgUserRoleData } from "@/types/org";
import { handleApiResponse, handleApiError } from "@/app/api/util";

export interface OrgAppAccessConfigRequest {
  app_id: number;
  is_active?: boolean;
  access_level?: string;
  subscription_start?: string | Date | null;
  subscription_end?: string | Date | null;
  tags?: string[];
  notes?: string | null;
  additional_config?: Record<string, any>;
  usage_metrics?: Record<string, any>;
}

export interface UpdateOrganizationAppAccessRequest {
  // Multi-org batch add/merge (backend validates >0)
  target_org_ids: number[];
  // Single app config to add to all target orgs
  target_app: OrgAppAccessConfigRequest;
}

interface CustomOrgUsersRequest {
  page: number;
  limit: number;
  email?: string;
  role?: string;
  name?: string;
}

const GetOrgUsersDataSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  role: Yup.string().optional(),
  email: Yup.string().optional(),
  name: Yup.string().optional(),
});

const AddUserDataSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  role: Yup.string().required("Role is required"),
  user_id: Yup.number().required("User ID is required"),
  org_id: Yup.string().required("Organization ID is required"),
});

const OrgUserProfileDataSchema = Yup.object().shape({
  name: Yup.string().required("Organization name is required"),
  date_of_birth: Yup.string().nullable(),
  company_name: Yup.string().nullable(),
  phone_primary: Yup.string().nullable(),
  address_line1: Yup.string().nullable(),
  address_line2: Yup.string().nullable(),
  city: Yup.string().nullable(),
  state: Yup.string().nullable(),
  postal_code: Yup.string().nullable(),
  country: Yup.string().nullable(),
});

const OrgUserRoleDataSchema = Yup.object().shape({
  role: Yup.string().required("User role is required"),
});

// Get Organization Info Schema
const GetOrgInfoSchema = Yup.object().shape({
  org_id: Yup.number().required("org_id is required").min(1),
});

// Organization App Access Schemas (Org-admin additive merge)
const OrgAppAccessConfigSchema = Yup.object().shape({
  app_id: Yup.number().required().min(1),
  is_active: Yup.boolean().optional().default(true),
  access_level: Yup.string().optional().default("basic"),
  subscription_start: Yup.mixed().optional().nullable(),
  subscription_end: Yup.mixed().optional().nullable(),
  tags: Yup.array().of(Yup.string()).optional().default([]),
  notes: Yup.string().optional().nullable(),
  additional_config: Yup.object().optional().default({}),
  usage_metrics: Yup.object().optional().default({}),
});

const UpdateOrganizationAppAccessSchema = Yup.object().shape({
  target_org_ids: Yup.array()
    .of(Yup.number().required().min(1))
    .required()
    .min(1),
  target_app: OrgAppAccessConfigSchema.required(),
});

export const getOrgInfo = async (data: { org_id: number }) => {
  try {
    await GetOrgInfoSchema.validate(data);

    const response = await apiClient.get(
      `/organization/get_org_info/${data.org_id}`
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to fetch organization information",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching organization information"
    );
  }
};

export const addOrgUser = async (data: AddUserForm) => {
  try {
    await AddUserDataSchema.validate(data);
    const response = await apiClient.post(`/organization/add_user`, data);
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to add user to organization",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while adding user to organization"
    );
  }
};

export const getCustomerOrgUsers = async (data: CustomOrgUsersRequest) => {
  try {
    await GetOrgUsersDataSchema.validate(data);
    const response = await apiClient.get("/organization/get_org_users", {
      params: data,
    });
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to fetch org users",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching org users"
    );
  }
};

export const getOrgUserProfile = async (target_user_id: string | number) => {
  try {
    const response = await apiClient.get(
      `/organization/get_user_profile/${target_user_id}`
    );
    const responseData = handleApiResponse<{ status: string; data: any }>(
      response,
      {
        defaultErrorMessage: "Failed to fetch user",
      }
    );
    return responseData.data;
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching user profile"
    );
  }
};

export const updateOrgUserProfile = async (
  target_user_id: string | number,
  data: UpdateUserAPIForm
) => {
  try {
    await OrgUserProfileDataSchema.validate(data);
    const response = await apiClient.put(
      `/organization/update_user_profile/${target_user_id}`,
      data
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to update user profile",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating user profile"
    );
  }
};

export const updateOrgUserRole = async (data: OrgUserRoleData) => {
  try {
    await OrgUserRoleDataSchema.validate(data);
    const target_user_id = data.target_user_id;

    const response = await apiClient.put(
      `/organization/update_user_role/${target_user_id}`,
      data
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to update user role",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating user role"
    );
  }
};

export const deleteOrgUser = async (target_user_id: string | number) => {
  try {
    const response = await apiClient.delete(
      `/organization/remove_user/${target_user_id}`
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to delete user",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while deleting user");
  }
};

// ---------------------------------------------------------------------------
// Organization App Access
// ---------------------------------------------------------------------------

export const updateOrganizationAppAccess = async (
  data: UpdateOrganizationAppAccessRequest
) => {
  try {
    const validated = await UpdateOrganizationAppAccessSchema.validate(data, {
      stripUnknown: true,
    });

    const toIso = (value: unknown) => {
      if (value == null) return null;
      if (value instanceof Date) return value.toISOString();
      if (typeof value === "string" && value.trim().length > 0) return value;
      return null;
    };

    const normalizedOrgIds = Array.from(
      new Set(
        (validated.target_org_ids || [])
          .map((n: any) => Number(n))
          .filter((n: number) => Number.isFinite(n) && n > 0)
      )
    );

    const a: any = validated.target_app || {};

    const body = {
      target_org_ids: normalizedOrgIds,
      target_app: {
        app_id: a.app_id,
        is_active: typeof a.is_active === "boolean" ? a.is_active : true,
        access_level: a.access_level || "basic",
        subscription_start: toIso(a.subscription_start),
        subscription_end: toIso(a.subscription_end),
        tags: Array.isArray(a.tags) ? a.tags : [],
        notes: a.notes ?? null,
        additional_config: a.additional_config || {},
        usage_metrics: a.usage_metrics || {},
      },
    };

    if (!body.target_org_ids || body.target_org_ids.length < 1) {
      throw new Error("target_org_ids must include at least one org id");
    }

    const response = await apiClient.post(
      `/organization/app_access/update`,
      body
    );

    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to update organization app access",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating organization app access"
    );
  }
};
