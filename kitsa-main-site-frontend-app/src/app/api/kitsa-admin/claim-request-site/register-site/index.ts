import * as Yup from "yup";
import apiClient from "@/app/api/client";

const filterSiteRegisterRequestsSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  status: Yup.array().of(Yup.string()).optional(),
  site_name: Yup.string().optional(),
  contact_name: Yup.string().optional(),
  site_city: Yup.string().optional(),
  site_state: Yup.string().optional(),
  site_country: Yup.string().optional(),
  searcH_query: Yup.string().optional(),
});

export const filterSiteRegisterRequests = async (data: any) => {
  try {
    await filterSiteRegisterRequestsSchema.validate(data);
    const response = await apiClient.get("/manage/register-site/list", data);
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to add claim site");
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
