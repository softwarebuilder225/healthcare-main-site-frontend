import * as Yup from "yup";
import apiClient from "../../client";
import { GetSiteDetailsData } from "@/types/sites/details";

// GET Site Details - Retrieve site details with pagination and sorting
const GetSiteDetailsSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(100).optional(),
  sort_by: Yup.string().oneOf(['name', 'date', 'status', 'location']).optional(),
  sort_dir: Yup.string().oneOf(['asc', 'desc']).optional(),
});

export const getSiteDetails = async (data: GetSiteDetailsData) => {
  try {
    await GetSiteDetailsSchema.validate(data);

    // Build query parameters with defaults and parameter name transformations
    const params: Record<string, string | number> = {
      profile_id: data.profile_id,
      trials_page: data.page ?? 0,
      trials_limit: data.limit ?? 20,
      trials_sort_by: data.sort_by ?? "name",
      trials_sort_dir: data.sort_dir ?? "asc",
    };

    console.log(`Fetching site details for Profile ID: ${data.profile_id}`);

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
      throw new Error("An unexpected error occurred while fetching site details");
    }
  }
};