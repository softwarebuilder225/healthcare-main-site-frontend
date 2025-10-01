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

    const response = await apiClient.post("/auth/login", {
      email: data.email,
      password: data.password,
    });

    if (response.status === 200) {
      return {
        success: true,
        message: "User logged in successfully",
        token: response.data.access_token,
        ...response.data,
      };
    } else {
      throw new Error(response.data.message || "Login failed");
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail || "Invalid Username or Password"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred during login"
      );
    }
  }
};

export const authStatus = async (
  force_refresh: boolean = false
): Promise<boolean> => {
  try {
    const response = await apiClient.get("/auth/auth-status", {
      params: { force_refresh },
    });

    if (response.status === 200) {
      const { status = "", data = {} } = await response.data;
      if (status === "success" && data) {
        // const userData = {
        //   id: data.data.id?.toString() || "",
        //   name: data.data.name || "",
        //   email: data.data.email || "",
        //   role: data.data.role || "user",
        //   image: data.data.image || null,
        //   is_email_verified: data.data.is_email_verified,
        // };

        return !!data?.authenticated;
      } else {
        return false;
      }
    }

    return false;
  } catch (error) {
    console.error("Auth check failed:", error);
    return false;
  }
};

export const logout = async (): Promise<boolean> => {
  try {
    const response = await apiClient.post("/auth/logout", {});

    if (response.status === 200) {
      return true;
    }

    return false;
  } catch (error) {
    console.error("Auth check failed:", error);
    return false;
  }
};
