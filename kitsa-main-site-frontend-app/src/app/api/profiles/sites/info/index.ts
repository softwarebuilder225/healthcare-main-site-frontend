import * as Yup from "yup";

import apiClient from "@/app/api/client";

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
    .max(512, "Website URL must not exceed 512 characters")
    .optional(),
  phone: Yup.string().max(50, "Phone must not exceed 50 characters").optional(),
  email: Yup.string().email("Must be a valid email").optional(),
  primary_contact_info: Yup.object().optional(),
  secondary_contact_info: Yup.object().optional(),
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
      "Profile ID can only contain alphanumeric characters (a-z, A-Z, 0-9), hyphens (-), and underscores (_)"
    ),
});

export const getSiteInfo = async (data: { profile_id: string }) => {
  try {
    await GetSiteInfoSchema.validate(data);

    const response = await apiClient.get(
      `/profile/sites/${data.profile_id}/detail/info`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site detail info"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site detail info"
      );
    }
  }
};

export const getSiteProfileId = async (site_id: number): Promise<any> => {
  try {
    await GetSiteProfileIdSchema.validate({ site_id });

    const response = await apiClient.get(
      `/profile/sites/${site_id}/profile_id`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site profile ID"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site profile ID"
      );
    }
  }
};

export const getSiteSimplified = async (
  data: GetSiteSimplifiedDetailsData
): Promise<any> => {
  try {
    await GetSiteSimplifiedSchema.validate(data);

    // Build query parameters exactly as the backend expects them
    const response = await apiClient.get(
      `/profile/sites/${data.profile_id}/simplified`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site simplified details"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site simplified details"
      );
    }
  }
};

export const updateSiteContact = async (profile_id: string, data: any) => {
  try {
    await UpdateSiteContactSchema.validate(data);
    const response = await apiClient.put(
      `/profile/sites/${profile_id}/contact`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update site contact information"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site contact information"
      );
    }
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
      }
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to update site profile ID"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site profile ID"
      );
    }
  }
};
