import * as Yup from "yup";
import apiClient from "../../client";
import { AxiosError } from "axios";
import {
  ChangePasswordData,
  ChangePasswordResponse,
  SetPasswordData,
} from "@/types/user";
import { handleApiResponse, handleApiError } from "@/app/api/util";

// POST Change Password - Update user's password
const ChangePasswordSchema = Yup.object().shape({
  current_password: Yup.string().optional().default(""),
  new_password: Yup.string().required("New password is required"),
});

const SetPasswordSchema = Yup.object().shape({
  new_password: Yup.string().required("Password is required"),
});

export const changePassword = async (
  data: ChangePasswordData
): Promise<ChangePasswordResponse> => {
  try {
    await ChangePasswordSchema.validate(data);

    const response = await apiClient.post("/auth/change-password", data);
    const responseData = handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to change password",
    });

    return {
      success: true,
      message: "Password changed successfully",
      ...responseData,
    };
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while changing password"
    );
  }
};

export const setPassword = async (
  data: SetPasswordData
): Promise<ChangePasswordResponse> => {
  try {
    await SetPasswordSchema.validate(data);

    const response = await apiClient.post("/auth/set-password", data);
    const responseData = handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to set password",
    });

    return {
      success: true,
      message: "Password set successfully",
      ...responseData,
    };
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while setting password"
    );
  }
};
