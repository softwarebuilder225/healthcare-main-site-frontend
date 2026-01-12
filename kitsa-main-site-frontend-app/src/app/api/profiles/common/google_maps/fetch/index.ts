import * as Yup from "yup";

import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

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
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to get location data from Google Maps",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while getting location data from Google Maps"
    );
  }
};

export const fetchOrgGoogleMaps = async (data: FetchGoogleMapsData) => {
  try {
    await FetchGoogleMapsSchema.validate(data);
    const response = await apiClient.post(
      "/profile/org/google-maps/fetch",
      data
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to get location data from Google Maps",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while getting location data from Google Maps"
    );
  }
};
