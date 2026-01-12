import * as Yup from "yup";

import apiClient, { createClient } from "@/app/api/client";
import { getOrgProfileId } from "@/app/api/profiles/org/info";
import { handleApiResponse, handleApiError } from "@/app/api/util";

// Get Organization Profile Photo
export const getOrgProfilePhoto = async (data: { profile_id: string }) => {
  try {
    const response = await apiClient.get(
      `/profile/org/${data.profile_id}/profile-photo`
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to fetch organization profile photos",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching organization profile photos"
    );
  }
};

// Upload Organization Profile Photo
export const uploadOrgProfilePhoto = async (data: {
  org_id: number;
  photo: Blob;
}) => {
  try {
    if (!data.org_id || typeof data.org_id !== "number") {
      throw new Error("org_id is required and must be a number");
    }
    if (!data.photo) {
      throw new Error("Profile photo is required");
    }

    // Use custom client for multipart/form-data (same pattern as user profile photo)
    const customClient = createClient("website", "multipart/form-data");

    // Create FormData for file upload
    const formData = new FormData();
    formData.append("profile_photo", data.photo, "org-profile-photo.webp");

    // Resolve profile_id from org_id
    const profileResponse = await getOrgProfileId({ org_id: data.org_id });
    const profileId =
      profileResponse?.data?.profile_id || profileResponse?.profile_id;

    if (!profileId) {
      throw new Error(
        "Unable to resolve organization profile_id from org_id for profile photo upload"
      );
    }

    const response = await customClient.put(
      `/profile/org/${profileId}/profile-photo`,
      formData
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to upload organization profile photo",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while uploading organization profile photo"
    );
  }
};

// Delete Organization Profile Photo
export const deleteOrgProfilePhoto = async (org_id: number) => {
  try {
    // Resolve profile_id from org_id
    const profileResponse = await getOrgProfileId({ org_id });
    const profileId =
      profileResponse?.data?.profile_id || profileResponse?.profile_id;

    if (!profileId) {
      throw new Error(
        "Unable to resolve organization profile_id from org_id for profile photo delete"
      );
    }

    const response = await apiClient.delete(
      `/profile/org/${profileId}/profile-photo`
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to delete organization profile photo",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while deleting organization profile photo"
    );
  }
};
