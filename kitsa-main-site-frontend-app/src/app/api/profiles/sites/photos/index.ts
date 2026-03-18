import * as Yup from "yup";

import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

// Site Photos List schema
const GetSitePhotosSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

// Site Photo Delete schema
const DeleteSitePhotoSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
  photo_id: Yup.number().required("Photo ID is required"),
});

// Site Photos Delete All schema
const DeleteAllSitePhotosSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

// Site Photo Set Primary schema
const SetSitePhotoPrimarySchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
  photo_id: Yup.number()
    .required("Photo ID is required")
    .min(1, "Photo ID must be between 1 and 10")
    .max(10, "Photo ID must be between 1 and 10"),
});

// Upload Site Photos
export const uploadSitePhotos = async (data: {
  profile_id: string;
  photos: FormData;
}) => {
  try {
    const response = await apiClient.post(
      `/profile/sites/${data.profile_id}/photos`,
      data.photos,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to upload site photos",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while uploading site photos"
    );
  }
};

// Get Site Photos
export const getSitePhotos = async (data: { profile_id: string }) => {
  try {
    await GetSitePhotosSchema.validate(data);

    const response = await apiClient.get(
      `/profile/sites/${data.profile_id}/photos`
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to fetch site photos",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching site photos"
    );
  }
};

export const reorderSitePhotos = async (data: {
  profile_id: string;
  photo_ids: number[];
}) => {
  try {
    const response = await apiClient.put(
      `/profile/sites/${data.profile_id}/photos/reorder`,
      { photo_ids: data.photo_ids }
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to reorder site photos",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while reordering site photos"
    );
  }
};

// Delete Site Photo
export const deleteSitePhoto = async (data: {
  profile_id: string;
  photo_id: number;
}) => {
  try {
    await DeleteSitePhotoSchema.validate(data);

    const response = await apiClient.delete(
      `/profile/sites/${data.profile_id}/photos/${data.photo_id}`
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to delete site photo",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while deleting site photo"
    );
  }
};

// Delete All Site Photos
export const deleteAllSitePhotos = async (data: { profile_id: string }) => {
  try {
    await DeleteAllSitePhotosSchema.validate(data);

    const response = await apiClient.delete(
      `/profile/sites/${data.profile_id}/photos`
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to delete all site photos",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while deleting all site photos"
    );
  }
};

// Set Site Photo as Primary
export const setSitePhotoPrimary = async (data: {
  profile_id: string;
  photo_id: number;
}) => {
  try {
    await SetSitePhotoPrimarySchema.validate(data);

    const response = await apiClient.put(
      `/profile/sites/${data.profile_id}/photos/${data.photo_id}/primary`,
      {}
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to set photo as primary",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while setting photo as primary"
    );
  }
};
