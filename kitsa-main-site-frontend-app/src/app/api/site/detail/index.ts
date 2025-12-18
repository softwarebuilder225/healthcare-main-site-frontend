import * as Yup from "yup";
import apiClient from "../../client";
import { GetSiteSimplifiedDetailsData } from "@/types/sites/details";

// GET Site Detail Info - Retrieve site details without trials
const GetSiteDetailInfoSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

// GET Site Detail Trials - Retrieve site trials with pagination and sorting
const GetSiteDetailTrialsSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
  nct_id: Yup.string().optional(),
  show_visible: Yup.boolean().optional(),
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(100).optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

const GetSiteSimplifiedDetailsSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

const GetSiteProfileIdSchema = Yup.object().shape({
  site_id: Yup.number().required("Site ID is required"),
});

// Update Site Profile ID schema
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

// GET Site Detail Q&A - Retrieve site Q&A data organized by groups
const GetSiteDetailQASchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

// GET Site Detail Team Members - Retrieve site team members
const GetSiteDetailTeamMembersSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

// Site Photo Upload schema
const SitePhotoUploadSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
  photos: Yup.object().required("Photos are required"),
});

// Site Photos List schema
const SitePhotosListSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

// Site Photo Delete schema
const SitePhotoDeleteSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
  photo_id: Yup.number().required("Photo ID is required"),
});

// Site Photos Delete All schema
const SitePhotosDeleteAllSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

export const getSiteDetailInfo = async (data: { profile_id: string }) => {
  try {
    await GetSiteDetailInfoSchema.validate(data);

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

export const getSiteDetailTrials = async (data: any) => {
  try {
    await GetSiteDetailTrialsSchema.validate(data);

    const { profile_id, ...queryParams } = data;

    const response = await apiClient.get(
      `/profile/sites/${profile_id}/trials`,
      {
        params: {
          ...queryParams,
        },
      }
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site detail trials"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site detail trials"
      );
    }
  }
};

export const getSiteSimplifiedDetails = async (
  data: GetSiteSimplifiedDetailsData
): Promise<any> => {
  try {
    await GetSiteSimplifiedDetailsSchema.validate(data);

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

export const getSiteDetailQA = async (data: { profile_id: string }) => {
  try {
    await GetSiteDetailQASchema.validate(data);

    const response = await apiClient.get(
      `/profile/sites/${data.profile_id}/detail/qa`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site detail Q&A"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site detail Q&A"
      );
    }
  }
};

export const getSiteDetailTeamMembers = async (data: {
  profile_id: string;
}) => {
  try {
    await GetSiteDetailTeamMembersSchema.validate(data);

    const response = await apiClient.get(
      `/profile/sites/${data.profile_id}/detail/team_members`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site detail team members"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site detail team members"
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

// Upload Site Photos
export const uploadSitePhotos = async (data: {
  profile_id: string;
  photos: FormData;
}) => {
  try {
    // Validate profile_id
    if (!data.profile_id) {
      throw new Error("Profile ID is required");
    }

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

// List Site Photos
export const listSitePhotos = async (data: { profile_id: string }) => {
  try {
    await SitePhotosListSchema.validate(data);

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
    await SitePhotoDeleteSchema.validate(data);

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
    await SitePhotosDeleteAllSchema.validate(data);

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
