import * as Yup from "yup";
import apiClient, { createClient } from "../client";
import { AxiosError } from "axios";
import { GetOrgsData } from "@/types/org";
import { getOrgProfileId } from "../org";

const GetOrgsDataSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  org_uq_id: Yup.string().optional(),
  name: Yup.string().optional(),
  org_type: Yup.string().optional(),
  module: Yup.string()
    .required("Module is required")
    .oneOf(["organization_management", "add_user"], "Invalid module specified"),
});

// Update Organization Location Schema
const UpdateOrgLocationSchema = Yup.object().shape({
  address1: Yup.string()
    .max(255, "Address1 must not exceed 255 characters")
    .optional(),
  address2: Yup.string()
    .max(255, "Address2 must not exceed 255 characters")
    .optional(),
  city: Yup.string().max(100, "City must not exceed 100 characters").optional(),
  state: Yup.string()
    .max(100, "State must not exceed 100 characters")
    .optional(),
  postal_code: Yup.string()
    .max(20, "Postal code must not exceed 20 characters")
    .optional(),
  country: Yup.string()
    .max(100, "Country must not exceed 100 characters")
    .optional(),
  latitude: Yup.number()
    .min(-90, "Latitude must be between -90 and 90")
    .max(90, "Latitude must be between -90 and 90")
    .optional(),
  longitude: Yup.number()
    .min(-180, "Longitude must be between -180 and 180")
    .max(180, "Longitude must be between -180 and 180")
    .optional(),
});

// Update Organization Contact Schema
const UpdateOrgContactSchema = Yup.object().shape({
  website_url: Yup.string()
    .max(512, "Website URL must not exceed 512 characters")
    .optional(),
  phone: Yup.string().max(50, "Phone must not exceed 50 characters").optional(),
  email: Yup.string().email("Must be a valid email").optional(),
  primary_contact_info: Yup.object().optional(),
  secondary_contact_info: Yup.object().optional(),
});

// Update Organization Info Schema
const UpdateOrgInfoSchema = Yup.object().shape({
  name: Yup.string().max(255, "Name must not exceed 255 characters").optional(),
  description: Yup.string().optional(),
  logo_url: Yup.string()
    .max(512, "Logo URL must not exceed 512 characters")
    .optional(),
  is_profile_visible: Yup.boolean().optional(),
});

// Get Organization QA Definitions Schema
const GetOrgQADefinitionsSchema = Yup.object().shape({
  include_inactive: Yup.boolean().optional(),
});

// Update Organization QA Schema
const UpdateOrgQASchema = Yup.object().shape({
  answers: Yup.mixed().required("answers is required"),
});

// Organization Photo Delete Schema
const OrgPhotoDeleteSchema = Yup.object().shape({
  photo_id: Yup.number()
    .required("photo_id is required")
    .min(1, "photo_id must be at least 1"),
});

// Google Maps schemas
const GetLocationDataGoogleMapsSchema = Yup.object().shape({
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

const SyncGoogleMapsDataSchema = Yup.object().shape({
  place_id: Yup.string().required("place_id is required"),
  profile_id: Yup.string().required("profile_id is required"),
  photo_ids: Yup.array().of(Yup.string()).optional(),
});

// QR Code Redirect schema
const GetOrgQRRedirectSchema = Yup.object().shape({
  org_uq_id: Yup.string().required("org_uq_id is required"),
});

export const getOrgs = async (data: GetOrgsData) => {
  try {
    await GetOrgsDataSchema.validate(data);
    const response = await apiClient.get("/organization/get_orgs", {
      params: data,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to fetch user orgs");
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail ||
          "Invalid request data for fetching user orgs"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while fetching user orgs"
      );
    }
  }
};

// Update Organization Location
export const updateOrgLocation = async (data: {
  org_id: number;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}) => {
  try {
    const { org_id, ...locationData } = data;
    await UpdateOrgLocationSchema.validate(locationData);

    // Resolve profile_id from org_id
    const profileResponse = await getOrgProfileId({ org_id });
    const profileId =
      profileResponse?.data?.profile_id || profileResponse?.profile_id;

    if (!profileId) {
      throw new Error(
        "Unable to resolve organization profile_id from org_id for location update"
      );
    }

    const response = await apiClient.put(
      `/profile/org/${profileId}/location`,
      locationData
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update organization location"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating organization location"
      );
    }
  }
};

// Update Organization Contact Information
export const updateOrgContact = async (data: {
  org_id: number;
  website_url?: string;
  phone?: string;
  email?: string;
  primary_contact_info?: Record<string, any>;
  secondary_contact_info?: Record<string, any>;
}) => {
  try {
    const { org_id, ...contactData } = data;
    await UpdateOrgContactSchema.validate(contactData);

    // Resolve profile_id from org_id
    const profileResponse = await getOrgProfileId({ org_id });
    const profileId =
      profileResponse?.data?.profile_id || profileResponse?.profile_id;

    if (!profileId) {
      throw new Error(
        "Unable to resolve organization profile_id from org_id for contact update"
      );
    }

    const response = await apiClient.put(
      `/profile/org/${profileId}/contact`,
      contactData
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message ||
          "Failed to update organization contact information"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating organization contact information"
      );
    }
  }
};

// Update Organization Basic Information
export const updateOrgInfo = async (data: {
  org_id: number;
  name?: string;
  description?: string;
  logo_url?: string;
  is_profile_visible?: boolean;
}) => {
  try {
    const { org_id, ...infoData } = data;
    await UpdateOrgInfoSchema.validate(infoData);

    // Resolve profile_id from org_id
    const profileResponse = await getOrgProfileId({ org_id });
    const profileId =
      profileResponse?.data?.profile_id || profileResponse?.profile_id;

    if (!profileId) {
      throw new Error(
        "Unable to resolve organization profile_id from org_id for info update"
      );
    }

    const response = await apiClient.put(
      `/profile/org/${profileId}/info`,
      infoData
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update organization information"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating organization information"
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

// List Organization Photos
export const listOrgPhotos = async (data: { profile_id: string }) => {
  try {
    if (!data.profile_id) {
      throw new Error("profile_id is required");
    }

    const response = await apiClient.get(
      `/profile/org/${data.profile_id}/photos`
    );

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

// List Organization Profile Photos
export const listOrgProfilePhotos = async (data: { profile_id: string }) => {
  try {
    if (!data.profile_id || typeof data.profile_id !== "string") {
      throw new Error("profile_id is required and must be a string");
    }

    const response = await apiClient.get(
      `/profile/org/${data.profile_id}/profile-photo`
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch organization profile photos"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching organization profile photos"
      );
    }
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

    if (response.status === 200) {
      if (response.data.status === "success") {
        return response.data;
      } else {
        throw new Error(
          response.data.message || "Failed to upload organization profile photo"
        );
      }
    } else {
      throw new Error(
        response.data.message || "Failed to upload organization profile photo"
      );
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(error.response?.data?.details?.detail || "Invalid data");
    } else {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      throw new Error(errorMessage);
    }
  }
};

// Delete Organization Profile Photo
export const deleteOrgProfilePhoto = async (org_id: number) => {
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
        "Unable to resolve organization profile_id from org_id for profile photo delete"
      );
    }

    const response = await apiClient.delete(
      `/profile/org/${profileId}/profile-photo`
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to delete organization profile photo"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting organization profile photo"
      );
    }
  }
};

// Get Location Data from Google Maps
export const getLocationDataGoogleMaps = async (data: {
  profile_id: string;
  place_url?: string;
  limit?: number;
  lat?: number;
  lng?: number;
  zoom?: number;
  language?: string;
  region?: string;
  extract_emails_and_contacts?: boolean;
}) => {
  try {
    await GetLocationDataGoogleMapsSchema.validate(data);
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

// Sync Site Data with Google Maps
export const syncSiteDataGoogleMaps = async (data: {
  place_id: string;
  profile_id: string;
  photo_ids?: string[];
}) => {
  try {
    await SyncGoogleMapsDataSchema.validate(data);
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

// Get Organization QR Code Redirect URL
export const getOrgQRRedirect = async (data: { org_uq_id: string }) => {
  try {
    await GetOrgQRRedirectSchema.validate(data);

    // Make request with maxRedirects: 0 to intercept the redirect
    // This allows us to get the Location header without following the redirect
    const response = await apiClient.get(`/profile/org/qro/${data.org_uq_id}`, {
      maxRedirects: 0,
      validateStatus: (status) =>
        status === 301 || status === 302 || status === 200,
    });

    // Extract redirect URL from Location header
    const redirectUrl =
      response.headers?.location ||
      response.headers?.["location"] ||
      response.headers?.["Location"];

    if (!redirectUrl) {
      // If no redirect header, the request might have been followed
      // In that case, check if we got a successful response
      if (response.status === 200) {
        throw new Error(
          "Redirect was followed automatically. Unable to extract redirect URL."
        );
      }
      throw new Error("No redirect URL found in response");
    }

    return {
      status: "success",
      redirect_url: redirectUrl,
      org_uq_id: data.org_uq_id,
    };
  } catch (error: any) {
    // Handle 404 errors
    if (error?.response?.status === 404) {
      throw new Error("Organization not found for the given org_uq_id");
    }
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while getting organization QR redirect"
      );
    }
  }
};
