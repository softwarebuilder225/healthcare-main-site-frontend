import * as Yup from "yup";
import apiClient from "../../client";
import { GetUserData, UpdateUserActiveOrgData } from "@/types/user";
import { handleApiResponse, handleApiError } from "@/app/api/util";

const UserIDSchema = Yup.object().shape({
  user_id: Yup.string().required(),
});

const UpdateUserActiveOrgSchema = Yup.object().shape({
  org_id: Yup.number().nullable().notRequired(), // org_id can be null if no organization is selected
  user_id: Yup.number().required("User ID is required"),
});

export const getUserOrgs = async (data: GetUserData) => {
  try {
    await UserIDSchema.validate(data);
    const response = await apiClient.get("/user/orgs", {
      params: data,
    });
    const responseData = handleApiResponse<{ status: string; data: any }>(
      response,
      {
        defaultErrorMessage: "Failed to fetch user organizations",
      }
    );
    return responseData.data;
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching user organizations"
    );
  }
};

export const getUserActiveOrg = async (data: GetUserData) => {
  try {
    await UserIDSchema.validate(data);
    const response = await apiClient.get("/user/org/get_active", {
      params: data,
    });
    const responseData = handleApiResponse<{ status: string; data: any }>(
      response,
      {
        defaultErrorMessage: "Failed to fetch active organization",
      }
    );
    return responseData.data;
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching active organization"
    );
  }
};

export const updateOrgProfileVisibility = async (
  orgId: string,
  isPublic: boolean
) => {
  try {
    const response = await apiClient.put(
      `/user/org/${orgId}/profile_visibility`,
      { is_public: isPublic }
    );
    const responseData = handleApiResponse<{ status: string; data: any }>(
      response,
      {
        defaultErrorMessage: "Failed to update organization visibility",
      }
    );
    return responseData.data;
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating organization visibility"
    );
  }
};

export const updateUserActiveOrg = async (data: UpdateUserActiveOrgData) => {
  try {
    await UpdateUserActiveOrgSchema.validate(data);
    const response = await apiClient.put("/user/org/update_active", data);
    const responseData = handleApiResponse<{ status: string; data: any }>(
      response,
      {
        defaultErrorMessage: "Failed to update active organization",
      }
    );
    return responseData.data;
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating active organization"
    );
  }
};
