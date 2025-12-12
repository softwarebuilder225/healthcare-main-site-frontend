import * as Yup from "yup";
import apiClient from "@/app/api/client";

// Schema definitions
const claimSitesAddSchema = Yup.object().shape({
  site_id: Yup.string().required(),
  name: Yup.string().required(),
  contact_email: Yup.string().required(),
  contact_phone: Yup.string().optional(),
  role: Yup.string().optional(),
  comments: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

const claimSitesUpdateSchema = Yup.object().shape({
  claim_site_id: Yup.string().required(),
  tags: Yup.array().of(Yup.string()).optional(),
  status: Yup.string().optional(),
  notes: Yup.string().optional(),
});

const claimSitesDeleteSchema = Yup.object().shape({
  claim_site_id: Yup.string().required(),
});

const claimSitesDashboardSchema = Yup.object().shape({
  page: Yup.number().required(),           // 1-based from UI; will convert to 0-based
  limit: Yup.number().required(),
  name: Yup.string().optional(),
  status: Yup.string().optional(),         // new
  tags: Yup.array().of(Yup.string()).optional(), // new
  notes: Yup.string().optional(),          // new
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

// API functions
export const claimSitesAdd = async (data: any) => {
  try {
    await claimSitesAddSchema.validate(data);
    const response = await apiClient.post("/manage/claim-site/add", data);
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to add claim site");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while adding claim site");
    }
  }
};

export const claimSitesUpdate = async (data: any) => {
  try {
    await claimSitesUpdateSchema.validate(data);
    const { claim_site_id } = data;
    const response = await apiClient.put(
      `/manage/claim-site/update/${claim_site_id}`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to update claim site");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while updating claim site");
    }
  }
};

export const claimSitesDelete = async (data: any) => {
  try {
    await claimSitesDeleteSchema.validate(data);
    const { claim_site_id } = data;
    const response = await apiClient.delete(
      `/manage/claim-site/delete/${claim_site_id}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to delete claim site");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting claim site");
    }
  }
};

export const claimSitesDashboard = async (data: any) => {
  try {
    await claimSitesDashboardSchema.validate(data);
    const { ...queryParams } = data;

    // Convert UI 1-based page to API 0-based page
    const page0 = Math.max(0, (queryParams.page ?? 1) - 1);

    // Build params
    const params: Record<string, any> = {
      name: queryParams.name ?? undefined,
      status: queryParams.status ?? undefined,
      tags: queryParams.tags ?? undefined, // will be serialized with "repeat" format
      notes: queryParams.notes ?? undefined,
      page: page0,
      limit: queryParams.limit ?? 20,
      sort_by: queryParams.sort_by || "created_at",
      sort_dir: queryParams.sort_dir || "desc",
    };

    // Ensure arrays are serialized as repeated keys: tags=a&tags=b
    const paramsSerializer = (p: Record<string, any>) => {
      const usp = new URLSearchParams();
      Object.entries(p).forEach(([key, val]) => {
        if (val === undefined || val === null) return;
        if (Array.isArray(val)) {
          val.forEach((v) => usp.append(key, String(v)));
        } else {
          usp.append(key, String(val));
        }
      });
      return usp.toString();
    };

    const response = await apiClient.get(`/manage/claim-site/list`, {
      params,
      paramsSerializer,
    });

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to fetch claim sites");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching claim sites"
      );
    }
  }
};
