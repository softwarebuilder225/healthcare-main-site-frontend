import * as Yup from "yup";
import apiClient from "../../client";
import { ChangePasswordData, ChangePasswordResponse } from "@/types/user";

// POST Change Password - Update user's password
const ChangePasswordSchema = Yup.object().shape({
  current_password: Yup.string().required("Current password is required"),
  new_password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .required("New password is required"),
});

export const changePassword = async (data: ChangePasswordData): Promise<ChangePasswordResponse> => {
  try {
    await ChangePasswordSchema.validate(data);

    console.log("Making password change request");

    const requestPayload = {
      current_password: data.current_password,
      new_password: data.new_password,
    };

    console.log("Request payload prepared");

    const response = await apiClient.post("/auth/change-password", requestPayload);

    if (response.status === 200) {
      console.log("Password changed successfully:", response.data);
      return {
        success: true,
        message: "Password changed successfully",
        ...response.data,
      };
    } else {
      throw new Error(response.data.message || "Failed to change password");
    }
  } catch (error) {
    console.error("Error changing password:", error);

    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while changing password");
    }
  }
};