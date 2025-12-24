import * as Yup from "yup";

import apiClient from "@/app/api/client";

const GetSiteQADefinitionsSchema = Yup.object().shape({
  include_inactive: Yup.boolean().optional(),
});

const UpdateSiteQASchema = Yup.object().shape({
  answers: Yup.mixed().required("answers is required"),
});

const GetSiteDetailQASchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

export const getSiteDetailQA = async (data: { profile_id: string }) => {
  try {
    await GetSiteDetailQASchema.validate(data);

    const response = await apiClient.get(
      `/profile/sites/${data.profile_id}/detail/qa`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site detail Q&A"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site detail Q&A"
      );
    }
  }
};

export const getSiteQADefinitions = async (
  profile_id: string,
  params: { include_inactive?: boolean } = {}
) => {
  try {
    await GetSiteQADefinitionsSchema.validate(params);

    const response = await apiClient.get(
      `/profile/sites/${profile_id}/qa/def`,
      {
        params,
      }
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch QA definitions"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching QA definitions"
      );
    }
  }
};

export const updateSiteQA = async (
  profile_id: string,
  data: { answers: any }
) => {
  try {
    await UpdateSiteQASchema.validate(data);
    const response = await apiClient.put(
      `/profile/sites/${profile_id}/qa`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update site Q&A information"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site Q&A information"
      );
    }
  }
};
