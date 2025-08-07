import * as Yup from "yup";
import apiClient from "../../client";
import {
  GetSiteDetailsData,
  GetSiteSimplifiedDetailsData,
} from "@/types/sites/details";

// GET Site Details - Retrieve site details with pagination and sorting
const GetSiteDetailsSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
  trials_page: Yup.number().min(0).optional(),
  trials_limit: Yup.number().min(1).max(100).optional(),
  trials_sort_by: Yup.string()
    .oneOf(["start_date", "completion_date", "phase", "overall_status"])
    .optional(),
  trials_sort_dir: Yup.string().oneOf(["asc", "desc"]).optional(),
});

const GetSiteSimplifiedDetailsSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

const GetSiteProfileIdSchema = Yup.object().shape({
  site_id: Yup.number().required("Site ID is required"),
});

export const getSiteDetails = async (data: GetSiteDetailsData) => {
  try {
    await GetSiteDetailsSchema.validate(data);

    // Build query parameters exactly as the backend expects them
    const params: Record<string, string | number> = {
      profile_id: data.profile_id,
      trials_page: data.trials_page ?? 0,
      trials_limit: data.trials_limit ?? 10,
      trials_sort_by: data.trials_sort_by ?? "start_date",
      trials_sort_dir: data.trials_sort_dir ?? "desc",
    };

    const response = await apiClient.get("/site/detail", {
      params,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.message || "Failed to fetch site details");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site details"
      );
    }
  }
};

export const getSiteSimplifiedDetails = async (
  data: GetSiteSimplifiedDetailsData
): Promise<any> => {
  try {
    await GetSiteSimplifiedDetailsSchema.validate(data);

    // Build query parameters exactly as the backend expects them
    const params: Record<string, string | number> = {
      profile_id: data.profile_id,
    };

    const response = await apiClient.get("/site/simplified_detail", {
      params,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site simplified details"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site simplified details"
      );
    }
  }
};

export const getSiteProfileId = async (site_id: number): Promise<any> => {
  try {
    await GetSiteProfileIdSchema.validate({ site_id });

    const params: Record<string, number> = { site_id };

    const response = await apiClient.get("/site/profile_id", { params });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.message || "Failed to fetch site profile ID");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site profile ID"
      );
    }
  }
};
