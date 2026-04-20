import * as Yup from "yup";
import apiClient, { createClient, publicApiClient } from "../../client";
import { GetUserData, UpdateUserData } from "@/types/user";
import { handleApiResponse, handleApiError } from "@/app/api/util";

const UpdateUserDataSchema = Yup.object().shape({
  // user_id now comes from auth context on the backend; treat it as optional here
  user_id: Yup.mixed().optional(),
  email: Yup.string().required(),
  name: Yup.string().required("Name is required"),
  company_name: Yup.string().optional(),
  date_of_birth: Yup.string().nullable().optional(),
  is_profile_visible: Yup.boolean().optional(),
  phone_primary: Yup.string().optional(),
  address_line1: Yup.string().optional(),
  address_line2: Yup.string().optional(),
  city: Yup.string().optional(),
  state: Yup.string().optional(),
  postal_code: Yup.string().optional(),
  country: Yup.string().nullable().optional(),
});

export const getMyProfile = async () => {
  try {
    const response = await apiClient.get("/profile/user/info");
    const responseData = handleApiResponse<{ status: string; data: any }>(
      response,
      {
        defaultErrorMessage: "Failed to fetch my profile",
      }
    );
    return responseData.data;
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching profile"
    );
  }
};

export const getUserProfile = async (profileId: string) => {
  try {
    const response = await apiClient.get(
      `/profile/user/${profileId}/detail/info`
    );
    const responseData = handleApiResponse<{ status: string; data: any }>(
      response,
      {
        defaultErrorMessage: "Failed to fetch user",
      }
    );
    return responseData.data;
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while fetching user");
  }
};

export const updateMyProfile = async (data: UpdateUserData) => {
  try {
    await UpdateUserDataSchema.validate(data);

    // /profile/user/info only handles identity fields — location goes to updateMyLocation
    const payload = {
      user_id: data.user_id,
      name: data.name,
      email: data.email,
      company_name: data.company_name || null,
      date_of_birth: data.date_of_birth || null,
      is_profile_visible: data.is_profile_visible || false,
    };

    const response = await apiClient.put("/profile/user/info", payload);
    const responseData = handleApiResponse<{ status: string; data: any }>(
      response,
      {
        defaultErrorMessage: "Failed to update user",
      }
    );
    return responseData.data;
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating user profile"
    );
  }
};

export const updateMyLocation = async (
  profileId: string,
  data: {
    phone_primary?: string | null;
    address_line1?: string | null;
    address_line2?: string | null;
    city?: string | null;
    state?: string | null;
    postal_code?: string | null;
    country?: string | null;
  }
) => {
  try {
    const payload = {
      phone_primary: data.phone_primary || null,
      address_line1: data.address_line1 || null,
      address_line2: data.address_line2 || null,
      city: data.city || null,
      state: data.state || null,
      postal_code: data.postal_code || null,
      country: data.country || null,
    };
    const response = await apiClient.put(
      `/profile/user/${profileId}/location`,
      payload
    );
    const responseData = handleApiResponse<{ status: string; data: any }>(
      response,
      { defaultErrorMessage: "Failed to update location" }
    );
    return responseData.data;
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating location"
    );
  }
};

export const updateMyProfileID = async (
  currentTProfileID: string,
  newProfileID: string
) => {
  try {
    const payload = {
      profile_id: newProfileID,
    };

    const response = await apiClient.put(
      `/profile/user/${currentTProfileID}/profile-id`,
      payload
    );
    const responseData = handleApiResponse<{ status: string; data: any }>(
      response,
      {
        defaultErrorMessage: "Failed to update profile ID",
      }
    );
    return responseData.data;
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating profile ID"
    );
  }
};

export const updateMyProfileVisibility = async (
  userId: string,
  visible: boolean
) => {
  try {
    const response = await apiClient.put("/profile/user/info", {
      user_id: userId,
      is_profile_visible: visible,
    });
    const responseData = handleApiResponse<{ status: string; data: any }>(
      response,
      {
        defaultErrorMessage: "Failed to update user",
      }
    );
    return responseData.data;
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating user profile"
    );
  }
};

export const updateUserPhoto = async (photo: Blob) => {
  const customClient = createClient("website", "multipart/form-data");
  const formData = new FormData();
  formData.append("file", photo, "profile-photo.jpg");

  try {
    const response = await customClient.put("/profile/user/photo", formData);
    const responseData = handleApiResponse<{ status: string; data: any }>(
      response,
      {
        defaultErrorMessage: "Failed to update user profile",
      }
    );
    return responseData.data;
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating user profile photo"
    );
  }
};

export const getQADefinitions = async () => {
  try {
    const response = await apiClient.get("/profile/user/qa/def");
    const responseData = handleApiResponse<{ status: string; data: any }>(
      response,
      {
        defaultErrorMessage: "Failed to fetch Q&A definitions",
      }
    );
    return responseData.data;
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching Q&A definitions"
    );
  }
};

export const getUserQA = async (profileId: string) => {
  try {
    const response = await apiClient.get(`/profile/user/qa/${profileId}`);
    const responseData = handleApiResponse<{ status: string; data: any }>(
      response,
      {
        defaultErrorMessage: "Failed to fetch user Q&A data",
      }
    );
    return responseData.data;
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching user Q&A data"
    );
  }
};

/**
 * Fetch a public user profile without requiring authentication.
 * Throws on error — callers should handle silently for unauthenticated pages.
 */
export const getPublicUserProfile = async (profileId: string) => {
  const response = await publicApiClient.get(
    `/profile/user/${profileId}/detail/info`
  );
  const responseData = handleApiResponse<{ status: string; data: any }>(
    response,
    { defaultErrorMessage: "Failed to fetch user profile" }
  );
  return responseData.data;
};

/**
 * Fetch public user Q&A without requiring authentication.
 * Throws on error — callers should handle silently for unauthenticated pages.
 */
export const getPublicUserQA = async (profileId: string) => {
  const response = await publicApiClient.get(`/profile/user/qa/${profileId}`);
  const responseData = handleApiResponse<{ status: string; data: any }>(
    response,
    { defaultErrorMessage: "Failed to fetch user Q&A data" }
  );
  return responseData.data;
};

/**
 * Fetch public org affiliations for a user profile without authentication.
 */
export const getPublicUserOrgs = async (profileId: string) => {
  const response = await publicApiClient.get(
    `/profile/user/${profileId}/orgs`
  );
  const responseData = handleApiResponse<{ status: string; data: any }>(
    response,
    { defaultErrorMessage: "Failed to fetch public org memberships" }
  );
  return responseData.data;
};

export const getMyQA = async () => {
  try {
    const response = await apiClient.get("/profile/user/qa");
    const responseData = handleApiResponse<{ status: string; data: any }>(
      response,
      {
        defaultErrorMessage: "Failed to fetch user Q&A data",
      }
    );
    return responseData.data;
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching user Q&A data"
    );
  }
};

export const updateMyQA = async (answers: Record<string, any>) => {
  try {
    const payload = {
      answers,
    };
    const response = await apiClient.put("/profile/user/qa", payload);
    const responseData = handleApiResponse<{ status: string; data: any }>(
      response,
      {
        defaultErrorMessage: "Failed to update user Q&A data",
      }
    );
    return responseData.data;
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating user Q&A data"
    );
  }
};
