import * as Yup from "yup";
import apiClient from "../client";

const GeneralFilterValuesSchema = Yup.object().shape({
  module: Yup.string().required(),
  org_id: Yup.number().optional(),
  selected_org_ids: Yup.array().of(Yup.string()).optional(),
  active_org_id: Yup.number().optional(),
  active_org_type: Yup.string().optional(),
});

interface GeneralFilterValuesData {
  module: string;
  org_id?: number;
  selected_org_ids?: string[];
  active_org_id?: number;
  active_org_type?: string;
}

export const generalFilterValues = async (data: GeneralFilterValuesData) => {
  try {
    await GeneralFilterValuesSchema.validate(data);
    const response = await apiClient.get("/general/filter_values", {
      params: data,
    });
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to fetch filter values");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching filter values"
      );
    }
  }
};
