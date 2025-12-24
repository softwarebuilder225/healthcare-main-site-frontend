import * as Yup from "yup";

import apiClient from "@/app/api/client";
import { getOrgProfileId } from "@/app/api/profiles/org/info";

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

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch organization Q&A data"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching organization Q&A data"
      );
    }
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

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch organization QA definitions"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching organization QA definitions"
      );
    }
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

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update organization Q&A information"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating organization Q&A information"
      );
    }
  }
};
