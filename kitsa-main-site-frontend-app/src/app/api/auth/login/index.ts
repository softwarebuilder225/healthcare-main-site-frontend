import * as Yup from "yup";
import apiClient from "../../client";
import { AxiosError } from "axios";
import { LoginData, LoginResponse } from "@/types/auth";

// POST Login - Authenticate user
const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

export const login = async (data: LoginData): Promise<LoginResponse> => {
  try {
    await LoginSchema.validate(data);

    console.log("Attempting login for:", data.email);

    const response = await apiClient.post("/auth/login", {
      email: data.email,
      password: data.password,
    });

    if (response.status === 200) {
      console.log("Login successful:", response.data);

      return {
        success: true,
        message: "User logged in successfully",
        user: response.data.data, // Based on your original code structure
        token: response.data.token, // If backend returns a token
        ...response.data,
      };
    } else {
      throw new Error(response.data.message || "Login failed");
    }
  } catch (error) {
    console.error("Error during login:", error);

    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(error.response?.data?.details.detail || "Invalid registration data");
    } else {
      throw new Error("An unexpected error occurred during registration");
    }
  }
};