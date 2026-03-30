import * as Yup from "yup";

import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

interface GetSiteSimplifiedDetailsData {
  profile_id: string;
}

const GetSiteInfoSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

const GetSiteSimplifiedSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

const GetSiteProfileIdSchema = Yup.object().shape({
  site_id: Yup.number().required("Site ID is required"),
});

const UpdateSiteContactSchema = Yup.object().shape({
  website_url: Yup.string()
    .max(100, "Website URL must not exceed 100 characters")
    .optional(),
  phone: Yup.string().max(15, "Phone must not exceed 15 digits").optional(),
  email: Yup.string()
    .nullable()
    .max(50, "Email must not exceed 50 characters")
    .optional()
    .test("email-format", "Must be a valid email", function (value) {
      if (value === null || value === undefined || value === "") return true;
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }),
  // JSON object with numeric keys only, e.g. { "0": { name, role, email, phone }, "1": {...} }
  primary_contact_info: Yup.mixed().optional(),
  secondary_contact_info: Yup.mixed().optional(),
});

const ToggleOrgAssociationIsPublicSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
  org_id: Yup.number().required("Org ID is required"),
  is_public: Yup.boolean().required("is_public is required"),
});

const UpdateSiteProfileIdSchema = Yup.object().shape({
  current_profile_id: Yup.string()
    .required("Current profile ID is required")
    .min(1, "Current profile ID cannot be empty")
    .max(255, "Current profile ID cannot exceed 255 characters"),
  new_profile_id: Yup.string()
    .required("New profile ID is required")
    .min(1, "New profile ID cannot be empty")
    .max(255, "New profile ID cannot exceed 255 characters")
    .matches(
      /^[a-zA-Z0-9_-]+$/,
      "Profile ID can only contain alphanumeric characters (a-z, A-Z, 0-9), hyphens (-), and underscores (_)",
    ),
});

export const getSiteInfo = async (data: { profile_id: string }) => {
  try {
    await GetSiteInfoSchema.validate(data);

    const response = await apiClient.get(
      `/profile/sites/${data.profile_id}/detail/info`,
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to fetch site detail info",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching site detail info",
    );
  }
};

export const getSiteProfileId = async (site_id: number): Promise<any> => {
  try {
    await GetSiteProfileIdSchema.validate({ site_id });

    const response = await apiClient.get(
      `/profile/sites/${site_id}/profile_id`,
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to fetch site profile ID",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching site profile ID",
    );
  }
};

export const getSiteSimplified = async (
  data: GetSiteSimplifiedDetailsData,
): Promise<any> => {
  try {
    await GetSiteSimplifiedSchema.validate(data);

    // Build query parameters exactly as the backend expects them
    const response = await apiClient.get(
      `/profile/sites/${data.profile_id}/simplified`,
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to fetch site simplified details",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching site simplified details",
    );
  }
};

export const updateSiteContact = async (profile_id: string, data: any) => {
  try {
    await UpdateSiteContactSchema.validate(data);
    const response = await apiClient.put(
      `/profile/sites/${profile_id}/contact`,
      data,
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to update site contact information",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating site contact information",
    );
  }
};

export const toggleOrgAssociationIsPublic = async (data: {
  profile_id: string;
  org_id: number;
  is_public: boolean;
}): Promise<any> => {
  try {
    await ToggleOrgAssociationIsPublicSchema.validate(data);

    const response = await apiClient.patch(
      `/profile/sites/${data.profile_id}/org_association_is_public`,
      null,
      {
        params: {
          org_id: data.org_id,
          is_public: data.is_public,
        },
      },
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to toggle org association is_public",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while toggling org association is_public",
    );
  }
};

export const updateSiteProfileId = async (data: {
  current_profile_id: string;
  new_profile_id: string;
}): Promise<any> => {
  try {
    await UpdateSiteProfileIdSchema.validate(data);

    const response = await apiClient.put(
      `/profile/sites/${data.current_profile_id}/profile-id`,
      {
        profile_id: data.new_profile_id,
      },
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to update site profile ID",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating site profile ID",
    );
  }
};
