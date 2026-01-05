import * as Yup from "yup";

import apiClient from "@/app/api/client";

const SyncGoogleMapsSchema = Yup.object().shape({
  place_id: Yup.string().required("place_id is required"),
  profile_id: Yup.string().required("profile_id is required"),
  photo_ids: Yup.array().of(Yup.string()).optional(),
});

interface SyncGoogleMapsData {
  place_id: string;
  profile_id: string;
  photo_ids?: string[];
}

export const syncSitesGoogleMaps = async (data: SyncGoogleMapsData) => {
  try {
    await SyncGoogleMapsSchema.validate(data);
    const response = await apiClient.post(
      "/profile/sites/google-maps/sync",
      data
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to sync site data with Google Maps"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while syncing site data with Google Maps"
      );
    }
  }
};

export const syncOrgGoogleMaps = async (data: SyncGoogleMapsData) => {
  try {
    await SyncGoogleMapsSchema.validate(data);
    const response = await apiClient.post(
      "/profile/org/google-maps/sync",
      data
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to sync site data with Google Maps"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while syncing site data with Google Maps"
      );
    }
  }
};
