import * as Yup from "yup";

import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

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
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to fetch site detail Q&A",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching site detail Q&A"
    );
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
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to fetch QA definitions",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching QA definitions"
    );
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
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to update site Q&A information",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating site Q&A information"
    );
  }
};
