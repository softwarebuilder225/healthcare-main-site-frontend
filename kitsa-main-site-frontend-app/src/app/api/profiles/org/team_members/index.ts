import * as Yup from "yup";

import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

// Get Organization Detail Team Members
export const getOrgTeamMembers = async (profile_id: string) => {
  try {
    const response = await apiClient.get(
      `/profile/org/${profile_id}/detail/team_members`
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to fetch organization team members",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching organization team members"
    );
  }
};
