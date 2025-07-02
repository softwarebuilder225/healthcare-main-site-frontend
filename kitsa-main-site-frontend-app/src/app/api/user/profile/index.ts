import * as Yup from "yup";
import apiClient from "../../client";
import { GetUserData, UpdateUserData } from "@/types/user";

const GetUserDataSchema = Yup.object().shape({
  user_id: Yup.string().required(),
});

const UpdateUserDataSchema = Yup.object().shape({
  user_id: Yup.string().required(),
  email: Yup.string().required(),
  name: Yup.string().required(),
  company_name: Yup.string().optional(),
  date_of_birth: Yup.string()
    .optional(),
  phone_primary: Yup.string(),
  address_line1: Yup.string(),
  address_line2: Yup.string(),
  city: Yup.string(),
  state: Yup.string(),
  postal_code: Yup.string(),
  country: Yup.string(),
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
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while updating user");
    }
  }
};