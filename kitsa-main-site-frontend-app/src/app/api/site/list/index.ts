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
  site_tags: Yup.array().of(Yup.string()).optional(),
  affiliated_groups: Yup.array().of(Yup.string()).optional(),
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

    // Use URLSearchParams so array fields are sent as repeated keys
    // (e.g. affiliated_groups=camp&affiliated_groups=devid)
    // which FastAPI correctly parses as List[str].
    // Axios default array serialization adds brackets (field[]=val) which FastAPI does NOT recognise.
    const urlParams = new URLSearchParams();

    urlParams.set("page", String(data.page ?? 0));
    urlParams.set("limit", String(data.limit ?? 20));
    urlParams.set("sort_by", data.sort_by ?? "name");
    urlParams.set("sort_dir", data.sort_dir ?? "asc");

    // Scalar optional params
    if (data.nlq) urlParams.set("nlq", data.nlq);
    if (data.conditions) urlParams.set("conditions", data.conditions);
    if (data.sponsors) urlParams.set("sponsors", data.sponsors);
    if (data.facility_name) urlParams.set("facility_name", data.facility_name);
    if (data.nct_id) urlParams.set("nct_id", data.nct_id);
    if (data.profile_id) urlParams.set("profile_id", data.profile_id);
    if (data.kitsa_id) urlParams.set("kitsa_id", data.kitsa_id);
    if (data.city) urlParams.set("city", data.city);
    if (data.state) urlParams.set("state", data.state);
    if (data.zip) urlParams.set("zip", data.zip);
    if (data.country) urlParams.set("country", data.country);
    if (data.org_id) urlParams.set("org_id", data.org_id);
    if (data.recruit_status) urlParams.set("recruit_status", data.recruit_status);

    // Array params — each value appended as its own repeated key
    if (data.site_tags?.length) {
      data.site_tags.forEach((tag) => urlParams.append("site_tags", tag));
    }
    if (data.affiliated_groups?.length) {
      data.affiliated_groups.forEach((group) =>
        urlParams.append("affiliated_groups", group)
      );
    }

    // Map bounds — only sent when all four are provided
    if (data.west !== undefined) urlParams.set("west", String(data.west));
    if (data.south !== undefined) urlParams.set("south", String(data.south));
    if (data.east !== undefined) urlParams.set("east", String(data.east));
    if (data.north !== undefined) urlParams.set("north", String(data.north));

    const response = await apiClient.get(
      `/site/site_list_table?${urlParams.toString()}`
    );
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
