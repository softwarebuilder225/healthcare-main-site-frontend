import * as Yup from "yup";

import apiClient from "@/app/api/client";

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

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to upload site photos");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while uploading site photos"
      );
    }
  }
};

// Get Site Photos
export const getSitePhotos = async (data: { profile_id: string }) => {
  try {
    await GetSitePhotosSchema.validate(data);

    const response = await apiClient.get(
      `/profile/sites/${data.profile_id}/photos`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.message || "Failed to fetch site photos");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site photos"
      );
    }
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

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.message || "Failed to delete site photo");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting site photo");
    }
  }
};

// Delete All Site Photos
export const deleteAllSitePhotos = async (data: { profile_id: string }) => {
  try {
    await DeleteAllSitePhotosSchema.validate(data);

    const response = await apiClient.delete(
      `/profile/sites/${data.profile_id}/photos`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to delete all site photos"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting all site photos"
      );
    }
  }
};
