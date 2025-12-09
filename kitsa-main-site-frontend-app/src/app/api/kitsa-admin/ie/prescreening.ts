import * as Yup from "yup";
import apiClient from "../../client";

const filterPrescreeningSchema = Yup.object().shape({
  page: Yup.number().default(0).required(),
  limit: Yup.number().default(10).required(),
  org_id: Yup.number().optional(),
  status: Yup.array().optional().nullable(),
  trial_name: Yup.string().optional().nullable(),
  tags: Yup.array().optional().nullable(),
  notes: Yup.string().optional().nullable(),
});

export const adminFilterPrescreenings = async (data: any) => {
  try {
    await filterPrescreeningSchema.validate(data);

    const params: Record<string, string | number | undefined> = {
      page: data.page,
      limit: data.limit,
      status: data?.status,
      trial_name: data?.trial_name,
      tags: data?.tags,
      notes: data?.notes,
    };
    const response = await apiClient.get("/manage/ie/prescreening/list", {
      params,
    });
    const responseData = response.data;

    if (responseData.status !== "success") {
      throw new Error(responseData.message || "Failed to add organization");
    }

    return responseData.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching prescreenings"
      );
    }
  }
};
