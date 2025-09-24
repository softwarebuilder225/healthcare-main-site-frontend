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
  is_featured: Yup.boolean().optional(),
  is_active: Yup.boolean().optional(),
  is_verified: Yup.boolean().optional(),
  pricing_model: Yup.object().optional(),
  app_info: Yup.object().optional(),
  app_config: Yup.object().optional(),
});

const deleteAppSchema = Yup.object().shape({
  app_id: Yup.number().required(),
});

// Organization App Access Schemas
const listOrgAppAccessSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  app_id: Yup.number().optional(),
  org_id: Yup.number().optional(),
  is_active: Yup.boolean().optional(),
  access_level: Yup.string().optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

const addOrgAppAccessSchema = Yup.object().shape({
  app_id: Yup.number().required(),
  org_ids: Yup.array().of(Yup.number()).min(1).required(),
  access_level: Yup.string().optional(),
  subscription_start: Yup.string().optional(),
  subscription_end: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  additional_config: Yup.object().optional(),
  usage_metrics: Yup.object().optional(),
});

const removeOrgAppAccessSchema = Yup.object().shape({
  app_id: Yup.number().required(),
  org_ids: Yup.array().of(Yup.number()).min(1).required(),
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
    await addAppSchema.validate(data);
    const response = await apiClient.post(`/manage/apps/add`, data);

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

// Add organization app access
export const addOrgAppAccess = async (data: any) => {
  try {
    await addOrgAppAccessSchema.validate(data);
    const response = await apiClient.post(`/manage/apps/org-access/add`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to add organization app access"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding organization app access"
      );
    }
  }
};

// Remove organization app access
export const removeOrgAppAccess = async (data: any) => {
  try {
    await removeOrgAppAccessSchema.validate(data);
    const response = await apiClient.post(
      `/manage/apps/org-access/remove`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to remove organization app access"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while removing organization app access"
      );
    }
  }
};
