import * as Yup from "yup";
import apiClient from "@/app/api/client";

// Schema definitions
const listAppsSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  name: Yup.string().optional(),
  description: Yup.string().optional(),
  category: Yup.array().of(Yup.string()).optional(),
  type: Yup.array().of(Yup.string()).optional(),
  vendor: Yup.string().optional(),
  is_featured: Yup.boolean().optional(),
  is_active: Yup.boolean().optional(),
  is_verified: Yup.boolean().optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

const addAppSchema = Yup.object().shape({
  app_uq_name_id: Yup.string().required().min(1).max(50).trim().lowercase(),
  name: Yup.string().required(),
  description: Yup.string().optional(),
  category: Yup.array().of(Yup.string()).optional(),
  type: Yup.array().of(Yup.string()).optional(),
  vendor: Yup.string().optional(),
  vendor_website: Yup.string().optional(),
  documentation_url: Yup.string().optional(),
  support_email: Yup.string().optional(),
  support_phone: Yup.string().optional(),
  version: Yup.string().optional(),
  is_featured: Yup.boolean().optional().default(false),
  is_active: Yup.boolean().optional().default(true),
  is_verified: Yup.boolean().optional().default(false),
  pricing_model: Yup.object().optional().default({}),
  app_info: Yup.object().optional().default({}),
  app_config: Yup.object().optional().default({}),
});

const deleteAppSchema = Yup.object().shape({
  app_id: Yup.number().required(),
});

// Organization App Access Schemas
const listOrgAppAccessSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  app_id: Yup.number().optional(),
  app_uq_name_id: Yup.string().optional(),
  org_id: Yup.number().optional(),
  is_active: Yup.boolean().optional(),
  access_level: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

const updateOrgAppAccessSchema = Yup.object().shape({
  target_org_id: Yup.number().required(),
  target_apps: Yup.array().of(Yup.object()).required(),
});

// List apps with filtering and pagination
export const listApps = async (data: any) => {
  try {
    await listAppsSchema.validate(data);
    const { ...queryParams } = data;
    const response = await apiClient.get(`/manage/apps/list`, {
      params: {
        ...queryParams,
        sort_by: queryParams.sort_by || "name",
        sort_dir: queryParams.sort_dir || "asc",
      },
    });

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to fetch apps");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while fetching apps");
    }
  }
};

// Add a new app
export const addApp = async (data: any) => {
  try {
    const validated = await addAppSchema.validate(data);

    // Match backend defaults and normalization
    const body: Record<string, any> = {
      ...validated,
      app_uq_name_id: String(validated.app_uq_name_id || "")
        .toLowerCase()
        .trim(),
      category: Array.isArray(validated.category) ? validated.category : [],
      type: Array.isArray(validated.type) ? validated.type : [],
      is_featured:
        typeof validated.is_featured === "boolean" ? validated.is_featured : false,
      is_active: typeof validated.is_active === "boolean" ? validated.is_active : true,
      is_verified:
        typeof validated.is_verified === "boolean" ? validated.is_verified : false,
      pricing_model: validated.pricing_model || {},
      app_info: validated.app_info || {},
      app_config: validated.app_config || {},
    };

    const response = await apiClient.post(`/manage/apps/add`, body);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to add app");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while adding app");
    }
  }
};

// Delete an app
export const deleteApp = async (data: any) => {
  try {
    await deleteAppSchema.validate(data);
    const { app_id } = data;
    const response = await apiClient.delete(`/manage/apps/delete/${app_id}`);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to delete app");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting app");
    }
  }
};

// List organization app access with filtering and pagination
export const listOrgAppAccess = async (data: any) => {
  try {
    await listOrgAppAccessSchema.validate(data);
    const { ...queryParams } = data;
    const response = await apiClient.get(`/manage/apps/org-access/list`, {
      params: {
        ...queryParams,
        sort_by: queryParams.sort_by || "org_name",
        sort_dir: queryParams.sort_dir || "asc",
      },
    });

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch organization app access"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching organization app access"
      );
    }
  }
};

// Update organization app access
export const updateOrgAppAccess = async (data: any) => {
  try {
    await updateOrgAppAccessSchema.validate(data);
    const response = await apiClient.post(
      `/manage/apps/org-access/update`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update organization app access"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating organization app access"
      );
    }
  }
};
