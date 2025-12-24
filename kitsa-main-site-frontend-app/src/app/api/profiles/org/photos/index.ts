import * as Yup from "yup";

import apiClient from "@/app/api/client";
import { getOrgProfileId } from "@/app/api/profiles/org/info";

const OrgPhotoDeleteSchema = Yup.object().shape({
  photo_id: Yup.number()
    .required("photo_id is required")
    .min(1, "photo_id must be at least 1"),
});

// Get Organization Photos
export const getOrgPhotos = async (profile_id: string) => {
  try {
    const response = await apiClient.get(`/profile/org/${profile_id}/photos`);

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch organization photos"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching organization photos"
      );
    }
  }
};

// Upload Organization Photos
export const uploadOrgPhotos = async (data: {
  org_id: number;
  photos: Record<
    number,
    {
      file: File;
      title?: string;
      description?: string;
      is_primary?: boolean;
    }
  >;
}) => {
  try {
    // Validate org_id
    if (!data.org_id || typeof data.org_id !== "number") {
      throw new Error("org_id is required and must be a number");
    }

    // Validate that photos object is provided and not empty
    if (!data.photos || Object.keys(data.photos).length === 0) {
      throw new Error("At least one photo is required");
    }

    // Validate photo IDs are between 1 and 10
    const photoIds = Object.keys(data.photos).map(Number);
    for (const photoId of photoIds) {
      if (photoId < 1 || photoId > 10) {
        throw new Error(`Photo ID must be between 1 and 10, got ${photoId}`);
      }
    }

    // Validate max 10 photos
    if (photoIds.length > 10) {
      throw new Error("Maximum of 10 photos allowed");
    }

    // Validate only one primary photo
    const primaryCount = Object.values(data.photos).filter(
      (photo) => photo.is_primary === true
    ).length;
    if (primaryCount > 1) {
      throw new Error("Only one photo can be marked as primary");
    }

    // Create FormData for file upload
    const formData = new FormData();

    // Add photos to FormData
    Object.entries(data.photos).forEach(([photoId, photoInfo]) => {
      formData.append(`photos[${photoId}][file]`, photoInfo.file);
      if (photoInfo.title) {
        formData.append(`photos[${photoId}][title]`, photoInfo.title);
      }
      if (photoInfo.description) {
        formData.append(
          `photos[${photoId}][description]`,
          photoInfo.description
        );
      }
      if (photoInfo.is_primary !== undefined) {
        formData.append(
          `photos[${photoId}][is_primary]`,
          photoInfo.is_primary.toString()
        );
      }
    });

    // Resolve profile_id from org_id
    const profileResponse = await getOrgProfileId({ org_id: data.org_id });
    const profileId =
      profileResponse?.data?.profile_id || profileResponse?.profile_id;

    if (!profileId) {
      throw new Error(
        "Unable to resolve organization profile_id from org_id for photo upload"
      );
    }

    const response = await apiClient.post(
      `/profile/org/${profileId}/photos`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to upload organization photos"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while uploading organization photos"
      );
    }
  }
};

// Delete Organization Photo
export const deleteOrgPhoto = async (data: {
  org_id: number;
  photo_id: number;
}) => {
  try {
    await OrgPhotoDeleteSchema.validate({ photo_id: data.photo_id });

    // Resolve profile_id from org_id
    const profileResponse = await getOrgProfileId({ org_id: data.org_id });
    const profileId =
      profileResponse?.data?.profile_id || profileResponse?.profile_id;

    if (!profileId) {
      throw new Error(
        "Unable to resolve organization profile_id from org_id for photo delete"
      );
    }

    const response = await apiClient.delete(
      `/profile/org/${profileId}/photos/${data.photo_id}`
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to delete organization photo"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting organization photo"
      );
    }
  }
};

// Delete All Organization Photos
export const deleteAllOrgPhotos = async (org_id: number) => {
  try {
    if (!org_id || typeof org_id !== "number") {
      throw new Error("org_id is required and must be a number");
    }

    // Resolve profile_id from org_id
    const profileResponse = await getOrgProfileId({ org_id });
    const profileId =
      profileResponse?.data?.profile_id || profileResponse?.profile_id;

    if (!profileId) {
      throw new Error(
        "Unable to resolve organization profile_id from org_id for deleting all photos"
      );
    }

    const response = await apiClient.delete(`/profile/org/${profileId}/photos`);

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to delete all organization photos"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting all organization photos"
      );
    }
  }
};
