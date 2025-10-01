import * as Yup from "yup";
import apiClient, { createClient } from "../../client";
import { AxiosError } from "axios";
import { GetUserData, UpdateUserData } from "@/types/user";

const GetUserDataSchema = Yup.object().shape({
  user_id: Yup.string().required(),
});

const UpdateUserDataSchema = Yup.object().shape({
  user_id: Yup.string().required(),
  email: Yup.string().required(),
  name: Yup.string().required("Name is required"),
  company_name: Yup.string().optional(),
  date_of_birth: Yup.string().nullable().optional(),
  phone_primary: Yup.string().optional(),
  address_line1: Yup.string().optional(),
  address_line2: Yup.string().optional(),
  city: Yup.string().optional(),
  state: Yup.string().optional(),
  postal_code: Yup.string().optional(),
  country: Yup.string().nullable().optional(),
});

export const getUserProfile = async (data: GetUserData) => {
  try {
    await GetUserDataSchema.validate(data);
    const response = await apiClient.get("/user/profile", {
      params: data,
    });

    if (response.status === 200) {
      if (response.data.status === "success") {
        return response.data.data;
      } else {
        throw new Error(response.data.exception || "Failed to fetch user");
      }
    } else {
      throw new Error(response.data.exception || "Failed to fetch user");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while fetching user");
    }
  }
};

export const updateUserProfile = async (data: UpdateUserData) => {
  try {
    await UpdateUserDataSchema.validate(data);
    const response = await apiClient.put("/user/profile", data);

    if (response.status === 200) {
      if (response.data.status === "success") {
        return response.data.data;
      } else {
        throw new Error(response.data.exception || "Failed to update user");
      }
    } else {
      throw new Error(response.data.exception || "Failed to update user");
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail || "Invalid registration data"
      );
    } else {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      throw new Error(errorMessage);
    }
  }
};

export const updateUserPhoto = async (photo: Blob) => {
  const customClient = createClient("website", "multipart/form-data");
  const formData = new FormData();
  formData.append("file", photo, "profile-photo.jpg");

  try {
    const response = await customClient.put("/user/profile/photo", formData);
    console.log("Uploading profile photo response:", response);

    if (response.status === 200) {
      if (response.data.status === "success") {
        return response.data.data;
      } else {
        throw new Error(
          response.data.message || "Failed to update user profile"
        );
      }
    } else {
      throw new Error(response.data.message || "Failed to update user profile");
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(error.response?.data?.details?.detail || "Invalid data");
    } else {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      throw new Error(errorMessage);
    }
  }
};
