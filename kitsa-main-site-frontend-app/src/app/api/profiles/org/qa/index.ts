import * as Yup from "yup";

import apiClient from "@/app/api/client";
import { getOrgProfileId } from "@/app/api/profiles/org/info";
import { handleApiResponse, handleApiError } from "@/app/api/util";

// Get Organization QA Definitions Schema
const GetOrgQADefinitionsSchema = Yup.object().shape({
  include_inactive: Yup.boolean().optional(),
});

// Update Organization QA Schema
const UpdateOrgQASchema = Yup.object().shape({
  answers: Yup.mixed().required("answers is required"),
});

// Get Organization Detail QA
export const getOrgDetailQA = async (profile_id: string) => {
  try {
    const response = await apiClient.get(
      `/profile/org/${profile_id}/detail/qa`
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to fetch organization Q&A data",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching organization Q&A data"
    );
  }
};

// Get Organization QA Definitions
export const getOrgQADefinitions = async (params: {
  org_id: number;
  include_inactive?: boolean;
}) => {
  try {
    const { org_id, ...queryParams } = params;
    await GetOrgQADefinitionsSchema.validate(queryParams);

    // Resolve profile_id from org_id
    const profileResponse = await getOrgProfileId({ org_id });
    const profileId =
      profileResponse?.data?.profile_id || profileResponse?.profile_id;

    if (!profileId) {
      throw new Error(
        "Unable to resolve organization profile_id from org_id for QA definitions"
      );
    }

    const response = await apiClient.get(`/profile/org/${profileId}/qa/def`, {
      params: queryParams,
    });
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to fetch organization QA definitions",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching organization QA definitions"
    );
  }
};

// Update Organization QA
export const updateOrgQA = async (data: {
  org_id: number;
  answers: Record<string, any>;
}) => {
  try {
    const { org_id, ...qaData } = data;
    await UpdateOrgQASchema.validate(qaData);

    // Resolve profile_id from org_id
    const profileResponse = await getOrgProfileId({ org_id });
    const profileId =
      profileResponse?.data?.profile_id || profileResponse?.profile_id;

    if (!profileId) {
      throw new Error(
        "Unable to resolve organization profile_id from org_id for QA update"
      );
    }

    const response = await apiClient.put(
      `/profile/org/${profileId}/qa`,
      qaData
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to update organization Q&A information",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating organization Q&A information"
    );
  }
};
