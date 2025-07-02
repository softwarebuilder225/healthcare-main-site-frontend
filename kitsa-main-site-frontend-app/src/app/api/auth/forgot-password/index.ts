import * as Yup from "yup";
import apiClient from "../../client";
import { ForgotPasswordData, ForgotPasswordResponse } from "@/types/auth";

// POST Forgot Password - Send password reset email
const ForgotPasswordSchema = Yup.object().shape({
  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Email is required"),
});

export const forgotPassword = async (data: ForgotPasswordData): Promise<ForgotPasswordResponse> => {
  try {
    await ForgotPasswordSchema.validate(data);

    const response = await apiClient.post("/auth/forgot-password", {
      email: data.email,
    });

    if (response.status === 200) {
      return {
        success: true,
        message: "Password reset email sent successfully",
        token: response.data.token, // If your API returns a token
        ...response.data,
      };
    } else {
      throw new Error(response.data.message || "Password reset request failed");
    }
  } catch (error) {

    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while sending password reset email");
    }
  }
};