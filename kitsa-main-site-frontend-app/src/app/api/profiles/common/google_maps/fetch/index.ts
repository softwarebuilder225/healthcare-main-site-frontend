import * as Yup from "yup";

import apiClient from "@/app/api/client";

const FetchGoogleMapsSchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
  place_url: Yup.string().optional(),
  limit: Yup.number().min(1).optional(),
  lat: Yup.number().optional(),
  lng: Yup.number().optional(),
  zoom: Yup.number().min(1).max(20).optional(),
  language: Yup.string().optional(),
  region: Yup.string().optional(),
  extract_emails_and_contacts: Yup.boolean().optional(),
});

interface FetchGoogleMapsData {
  profile_id: string;
  place_url?: string;
  limit?: number;
  lat?: number;
  lng?: number;
  zoom?: number;
  language?: string;
  region?: string;
  extract_emails_and_contacts?: boolean;
}

export const fetchSitesGoogleMaps = async (data: FetchGoogleMapsData) => {
  try {
    await FetchGoogleMapsSchema.validate(data);
    const response = await apiClient.post(
      "/profile/sites/google-maps/fetch",
      data
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to get location data from Google Maps"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while getting location data from Google Maps"
      );
    }
  }
};

export const fetchOrgGoogleMaps = async (data: FetchGoogleMapsData) => {
  try {
    await FetchGoogleMapsSchema.validate(data);
    const response = await apiClient.post(
      "/profile/org/google-maps/fetch",
      data
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to get location data from Google Maps"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while getting location data from Google Maps"
      );
    }
  }
};
