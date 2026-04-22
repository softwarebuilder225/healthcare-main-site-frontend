import * as Yup from "yup";

import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

const GetOrgProfileIdSchema = Yup.object().shape({
  org_id: Yup.number().required("org_id is required").min(1),
});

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

const UpdateOrgContactSchema = Yup.object().shape({
  website_url: Yup.string()
    .max(100, "Website URL must not exceed 100 characters")
    .optional(),
  phone: Yup.string()
    .max(15, "Phone must not exceed 15 digits")
    .matches(/^\d*$/, "Phone must contain numbers only")
    .optional(),
  email: Yup.string()
    .nullable()
    .max(50, "Email must not exceed 50 characters")
    .optional()
    .test("email-format", "Must be a valid email", function (value) {
      if (value === null || value === undefined || value === "") return true;
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }),
  // Accept array of contacts or single object (legacy) for backward compatibility
  primary_contact_info: Yup.mixed().optional(),
  secondary_contact_info: Yup.mixed().optional(),
});

const UpdateOrgInfoSchema = Yup.object().shape({
  name: Yup.string().max(255, "Name must not exceed 255 characters").optional(),
  description: Yup.string().optional(),
  logo_url: Yup.string()
    .max(512, "Logo URL must not exceed 512 characters")
    .optional(),
  is_profile_visible: Yup.boolean().optional(),
});

const UpdateOrgProfileIdSchema = Yup.object().shape({
  current_profile_id: Yup.string().required("current_profile_id is required"),
  profile_id: Yup.string()
    .required("profile_id is required")
    .matches(
      /^[a-zA-Z0-9_-]+$/i,
      "Only alphanumeric, hyphen (-), underscore (_)"
    ),
});

export const getOrgInfo = async (profile_id: string) => {
  try {
    const response = await apiClient.get(
      `/profile/org/${profile_id}/detail/info`
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to fetch organization detail information",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching organization detail information"
    );
  }
};

export const getOrgProfileId = async (data: { org_id: number }) => {
  try {
    await GetOrgProfileIdSchema.validate(data);

    const response = await apiClient.get(
      `/profile/org/${data.org_id}/profile_id`
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to fetch organization profile ID",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching organization profile ID"
    );
  }
};

export const getOrgSimplified = async (profile_id: string) => {
  try {
    const response = await apiClient.get(
      `/profile/org/${profile_id}/simplified`
    );
    return handleApiResponse(response, {
      defaultErrorMessage:
        "Failed to fetch simplified organization information",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching simplified organization information"
    );
  }
};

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
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to update organization location",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating organization location"
    );
  }
};

export const updateOrgContact = async (data: {
  org_id: number;
  profile_id?: string;
  website_url?: string;
  phone?: string;
  email?: string | null;
  // JSON object with numeric keys only, e.g. { "0": { name, role, email, phone }, "1": {...} }
  primary_contact_info?: Record<string, { name?: string; role?: string; email?: string | null; phone?: string }>;
  secondary_contact_info?: Record<string, { name?: string; role?: string; email?: string | null; phone?: string }>;
}) => {
  try {
    const { org_id, profile_id: directProfileId, ...contactData } = data;
    await UpdateOrgContactSchema.validate(contactData);

    // Use provided profile_id directly if available to skip an extra API call
    let profileId = directProfileId;
    if (!profileId) {
      const profileResponse = await getOrgProfileId({ org_id });
      profileId =
        profileResponse?.data?.profile_id || profileResponse?.profile_id;
    }

    if (!profileId) {
      throw new Error(
        "Unable to resolve organization profile_id from org_id for contact update"
      );
    }

    const response = await apiClient.put(
      `/profile/org/${profileId}/contact`,
      contactData
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to update organization contact information",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating organization contact information"
    );
  }
};

export const updateOrgInfo = async (data: {
  org_id: number;
  profile_id?: string;
  name?: string;
  description?: string;
  logo_url?: string;
  is_profile_visible?: boolean;
}) => {
  try {
    const { org_id, profile_id: directProfileId, ...infoData } = data;
    await UpdateOrgInfoSchema.validate(infoData);

    // Use provided profile_id directly if available to skip an extra API call
    let profileId = directProfileId;
    if (!profileId) {
      const profileResponse = await getOrgProfileId({ org_id });
      profileId =
        profileResponse?.data?.profile_id || profileResponse?.profile_id;
    }

    if (!profileId) {
      throw new Error(
        "Unable to resolve organization profile_id from org_id for info update"
      );
    }

    const response = await apiClient.put(
      `/profile/org/${profileId}/info`,
      infoData
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to update organization information",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating organization information"
    );
  }
};

export const updateOrgProfileId = async (data: {
  current_profile_id: string;
  profile_id: string;
}) => {
  try {
    await UpdateOrgProfileIdSchema.validate(data);

    const response = await apiClient.put(
      `/profile/org/${data.current_profile_id}/profile-id`,
      {
        profile_id: data.profile_id,
      }
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to update organization profile ID",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating organization profile ID"
    );
  }
};
