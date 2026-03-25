import * as Yup from "yup";
import apiClient from "../../client";
import { GetSiteListData, SiteListResponse, Site } from "@/types/sites/list";
import { handleApiResponse, handleApiError } from "@/app/api/util";

// GET Site List - Retrieve site list with filters, pagination, and sorting
const GetSiteListSchema = Yup.object().shape({
  nlq: Yup.string().optional(),
  conditions: Yup.string().optional(),
  sponsors: Yup.string().optional(),
  facility_name: Yup.string().optional(),
  nct_id: Yup.string().optional(),
  profile_id: Yup.string().optional(),
  kitsa_id: Yup.string().optional(),
  city: Yup.string().optional(),
  state: Yup.string().optional(),
  zip: Yup.string().optional(),
  country: Yup.string().optional(),
  org_id: Yup.string().optional(),
  site_tags: Yup.string().optional(),
  affiliated_groups: Yup.string().optional(),
  recruit_status: Yup.string().optional(),
  west: Yup.number().optional(),
  south: Yup.number().optional(),
  east: Yup.number().optional(),
  north: Yup.number().optional(),
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(100).optional(),
  sort_by: Yup.string()
    .oneOf(["name", "date", "status", "location", "distance"])
    .optional(),
  sort_dir: Yup.string().oneOf(["asc", "desc"]).optional(),
});

export const getSiteList = async (
  data: GetSiteListData = {}
): Promise<SiteListResponse> => {
  try {
    await GetSiteListSchema.validate(data);

    // Build query parameters with defaults
    const params: Record<string, string | number> = {
      page: data.page ?? 0,
      limit: data.limit ?? 20,
      sort_by: data.sort_by ?? "name",
      sort_dir: data.sort_dir ?? "asc",
    };

    // Add optional filter parameters if they exist
    if (data.nlq) params.nlq = data.nlq;
    if (data.conditions) params.conditions = data.conditions;
    if (data.sponsors) params.sponsors = data.sponsors;
    if (data.facility_name) params.facility_name = data.facility_name;
    if (data.nct_id) params.nct_id = data.nct_id;
    if (data.profile_id) params.profile_id = data.profile_id;
    if (data.kitsa_id) params.kitsa_id = data.kitsa_id;
    if (data.city) params.city = data.city;
    if (data.state) params.state = data.state;
    if (data.zip) params.zip = data.zip;
    if (data.country) params.country = data.country;
    if (data.org_id) params.org_id = data.org_id;
    if (data.site_tags) params.site_tags = data.site_tags;
    if (data.affiliated_groups) params.affiliated_groups = data.affiliated_groups;
    if (data.recruit_status) params.recruit_status = data.recruit_status;

    // Add map coordinates if all bounds are provided
    if (
      data.west !== undefined &&
      data.south !== undefined &&
      data.east !== undefined &&
      data.north !== undefined
    ) {
      params.west = data.west;
      params.south = data.south;
      params.east = data.east;
      params.north = data.north;
    }

    console.log('data', data);
    console.log('params', params);

    const response = await apiClient.get("/site/site_list_table", {
      params,
    });
    const responseData = handleApiResponse<SiteListResponse>(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to fetch site list data",
    });

    // Apply data transformation like in the original route
    if (responseData.data && responseData.data.sites) {
      responseData.data.sites = responseData.data.sites.map((site: Site) => ({
        ...site,
        // Add formatted location for convenience
        formattedLocation: `${site.city || ""}${
          site.city && site.state ? ", " : ""
        }${site.state || ""}`,
        // Format other fields as needed
      }));
    }

    return responseData;
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching site list"
    );
  }
};
