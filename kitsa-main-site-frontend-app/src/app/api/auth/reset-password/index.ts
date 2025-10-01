import * as Yup from "yup";
import apiClient from "../../client";
import { AxiosError } from "axios";
import { ResetPasswordData, ResetPasswordResponse } from "@/types/auth";

// POST Reset Password - Reset user's password with token
const ResetPasswordSchema = Yup.object().shape({
  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Email is required"),
  token: Yup.string().required("Reset token is required"),
  new_password: Yup.string()
    .min(
      8,
      "Password must be 8+ characters with uppercase, lowercase, special character (e.g. !@#$%), and number"
    )
    .required("New password is required"),
});

export const resetPassword = async (
  data: ResetPasswordData
): Promise<ResetPasswordResponse> => {
  try {
    await ResetPasswordSchema.validate(data);

    const response = await apiClient.post("/auth/reset-password", {
      email: data.email,
      token: data.token,
      new_password: data.new_password,
    });

    if (response.status === 200) {
      console.log("Password reset successful");

      return {
        success: true,
        message: "Password reset successful",
        ...response.data,
      };
    } else {
      throw new Error(response.data.message || "Password reset failed");
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail || "Invalid or Expired Reset Link"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred during password reset"
      );
    }
  }
};
