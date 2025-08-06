import * as Yup from "yup";
import apiClient from "../client";
import { ManageSiteFilter } from "@/types/sites/manage-site";

// GET Saved Sites - Retrieve saved sites with filters
const FilterManagedSiteSchema = Yup.object().shape({
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(100).optional(),
  group_id: Yup.string().optional(),
  tag_ids: Yup.string().optional(),
  search: Yup.string().optional(),
  conditions: Yup.string().optional(),
  sponsors: Yup.string().optional(),
  facility_name: Yup.string().optional(),
  nct_id: Yup.string().optional(),
  city: Yup.string().optional(),
  state: Yup.string().optional(),
  zip_code: Yup.string().optional(),
});

export const FilterManagedSites = async (data: ManageSiteFilter = {}) => {
  try {
    console.log(data);
    await FilterManagedSiteSchema.validate(data);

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
    if (data.city) params.city = data.city;
    if (data.state) params.state = data.state;
    if (data.zip_code) params.zip_code = data.zip_code;

    const response = await apiClient.get("/manage-sites/list", { params });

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
