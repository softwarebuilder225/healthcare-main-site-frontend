import * as Yup from "yup";
import apiClient from "../../client";
import {
  UpdateSavedSiteData,
  GetSavedSitesData,
} from "@/types/sites/saved-site";

// PUT Saved Sites - Save/Update a site for user
const UpdateSavedSiteSchema = Yup.object().shape({
  user_id: Yup.number().required(),
  site_id: Yup.number().required(),
});

export const updateSavedSite = async (data: UpdateSavedSiteData) => {
  try {
    await UpdateSavedSiteSchema.validate(data);
    const response = await apiClient.put("/user/saved-sites", data);

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to update saved site");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while updating saved site");
    }
  }
};

// GET Saved Sites - Retrieve saved sites with filters
const GetSavedSitesSchema = Yup.object().shape({
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(100).optional(),
  group_id: Yup.string().optional(),
  tag_ids: Yup.string().optional(),
  search: Yup.string().optional(),
  conditions: Yup.string().optional(),
  sponsors: Yup.string().optional(),
  facility_name: Yup.string().optional(),
  nct_id: Yup.string().optional(),
  location_type: Yup.string().optional(),
  location_value: Yup.string().optional(),
});

export const getSavedSites = async (data: GetSavedSitesData = {}) => {
  try {
    console.log(data);
    await GetSavedSitesSchema.validate(data);

    // Build query parameters - only include defined values
    const params: Record<string, string | number> = {};

    // Set defaults for page and limit
    params.page = data.page ?? 0;
    params.limit = data.limit ?? 20;

    // Add optional parameters if they exist
    if (data.group_id) params.group_id = data.group_id;
    if (data.tag_ids) params.tag_ids = data.tag_ids;
    if (data.search) params.search = data.search;
    if (data.conditions) params.conditions = data.conditions;
    if (data.sponsors) params.sponsors = data.sponsors;
    if (data.facility_name) params.facility_name = data.facility_name;
    if (data.nct_id) params.nct_id = data.nct_id;

    // Handle location parameters (special case from the original code)
    if (data.location_type && data.location_value) {
      params[data.location_type] = data.location_value;
    }

    const response = await apiClient.get("/user/saved-sites", {
      params,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to fetch saved sites");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching saved sites"
      );
    }
  }
};
