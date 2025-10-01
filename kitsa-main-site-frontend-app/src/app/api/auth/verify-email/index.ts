import * as Yup from "yup";
import apiClient from "../../client";
import { AxiosError } from "axios";
import { VerifyEmailData, VerifyEmailResponse } from "@/types/auth";

// POST Verify Email - Verify user's email address with token
const VerifyEmailSchema = Yup.object().shape({
  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Email is required"),
  token: Yup.string().required("Verification token is required"),
});

export const verifyEmail = async (
  data: VerifyEmailData
): Promise<VerifyEmailResponse> => {
  try {
    await VerifyEmailSchema.validate(data);
    let payload: { email: string; token: string; password?: string } = {
      email: data.email,
      token: data.token,
    };

    if (data.password) {
      payload = { ...payload, password: data.password };
    }

    const response = await apiClient.post("/auth/verify-email", payload);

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
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail || "Invalid or Expired token"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred during email verification"
      );
    }
  }
};
