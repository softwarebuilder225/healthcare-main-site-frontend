import * as Yup from "yup";
import apiClient from "../../client";
import { ChangePasswordData, ChangePasswordResponse, SetPasswordData } from "@/types/user";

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

    const response = await apiClient.post(
      "/auth/change-password",
      data
    );

    if (response.status === 200) {
      return {
        success: true,
        message: "Password changed successfully",
        ...response.data,
      };
    } else {
      throw new Error(response.data.message || "Failed to change password");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while changing password");
    }
  }
};

export const setPassword = async (
  data: SetPasswordData
): Promise<ChangePasswordResponse> => {
  try {
    await SetPasswordSchema.validate(data);

    const response = await apiClient.post(
      "/auth/set-password",
      data
    );

    if (response.status === 200) {
      return {
        success: true,
        message: "Password set successfully",
        ...response.data,
      };
    } else {
      throw new Error(response.data.message || "Failed to set password");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while setting password");
    }
  }
};
