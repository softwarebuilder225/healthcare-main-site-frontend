import * as Yup from "yup";
import apiClient from "@/app/api/client";
import { GoogleOAuthCallbackData, GoogleOAuthCallbackResponse } from "@/types/auth";

// GET Google OAuth Callback - Process OAuth callback with code and state
const GoogleOAuthCallbackSchema = Yup.object().shape({
  code: Yup.string().required("Authorization code is required"),
  state: Yup.string().required("State parameter is required"),
});


export const handleGoogleOAuthCallback = async (data: GoogleOAuthCallbackData): Promise<GoogleOAuthCallbackResponse> => {
  try {
    await GoogleOAuthCallbackSchema.validate(data);

    const response = await apiClient.get("/auth/oauth/google/callback", {
      params: {
        code: data.code,
        state: data.state,
      },
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.message || "OAuth callback failed");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred during OAuth callback processing");
    }
  }
};