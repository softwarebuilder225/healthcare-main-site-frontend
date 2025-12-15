import apiClient from "../../client";

interface adminSaveIEGlobalQueryData {
  trial_id: number;
  query_id?: number;
  query_title?: string;
  query_display?: string;
  query: {
    conditions: any[];
    leftBrackets: number[];
    rightBrackets: number[];
    operators: string[];
  };
}

export const adminGetIEGlobalQueries = async (trialId: number) => {
  try {
    const response = await apiClient.get(
      `/manage/ie/${trialId}/interim/details`
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to fetch interim global query detail"
      );
    }

    return responseData.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching interim global query detail"
      );
    }
  }
};

export const adminSaveIEGlobalQueries = async (
  data: adminSaveIEGlobalQueryData
) => {
  try {
    const { trial_id, ...others } = data;
    const response = await apiClient.patch(
      `/manage/ie/${trial_id}/interim/edit`,
      others
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData.message || "Failed to edit interim global query."
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while editing interim global query."
      );
    }
  }
};
