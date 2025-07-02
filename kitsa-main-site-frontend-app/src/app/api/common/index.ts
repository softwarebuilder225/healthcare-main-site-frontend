import * as Yup from "yup";
import apiClient from "../client";

const GeneralFilterValuesSchema = Yup.object().shape({
  module: Yup.string().required(),
});

interface GeneralFilterValuesData {
  module: string;
}

export const generalFilterValues = async (data: GeneralFilterValuesData) => {
  try {
    await GeneralFilterValuesSchema.validate(data);
    const response = await apiClient.post("/general/filter_values", data);
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to fetch filter values");
    }

    return responseData;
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
