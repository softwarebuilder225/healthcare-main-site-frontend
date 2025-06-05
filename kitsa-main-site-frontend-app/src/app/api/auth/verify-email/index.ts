import * as Yup from "yup";
import apiClient from "../../client";
import { VerifyEmailData, VerifyEmailResponse } from "@/types/auth";

// POST Verify Email - Verify user's email address with token
const VerifyEmailSchema = Yup.object().shape({
  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Email is required"),
  token: Yup.string()
    .required("Verification token is required"),
});

export const verifyEmail = async (data: VerifyEmailData): Promise<VerifyEmailResponse> => {
  try {
    await VerifyEmailSchema.validate(data);

    const response = await apiClient.post("/auth/verify-email", {
      email: data.email,
      token: data.token,
    });

    if (response.status === 200) {
      return {
        success: true,
        message: "Email verified successfully",
        user: response.data.user,
        auth_token: response.data.token || response.data.auth_token, // Handle different token field names
        ...response.data,
      };
    } else {
      throw new Error(response.data.message || "Email verification failed");
    }
  } catch (error) {
    console.error("Error during email verification:", error);

    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred during email verification");
    }
  }
};