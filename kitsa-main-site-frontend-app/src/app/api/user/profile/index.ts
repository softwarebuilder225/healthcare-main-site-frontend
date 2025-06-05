import * as Yup from "yup";
import apiClient from "../../client";
import { UserProfile } from "@/types/user";

// GET User Profile - No parameters needed since it uses the auth token
export const getUserProfile = async () => {
  try {
    const response = await apiClient.get("/user/profile");

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to fetch user profile");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while fetching user profile");
    }
  }
};

// PUT User Profile - Update user profile
const UpdateUserProfileSchema = Yup.object().shape({
  user_id: Yup.number().required(),
  name: Yup.string().optional(),
  date_of_birth: Yup.string().optional(), // ISO date string
  company_name: Yup.string().optional(),
  phone_primary: Yup.string().optional(),
  address_line1: Yup.string().optional(),
  address_line2: Yup.string().optional(),
  city: Yup.string().optional(),
  state: Yup.string().optional(),
  postal_code: Yup.string().optional(),
  country: Yup.string().optional(), // country code
});

export const updateUserProfile = async (data: UserProfile) => {
  try {
    await UpdateUserProfileSchema.validate(data);
    const response = await apiClient.put("/user/profile", data);

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to update user profile");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while updating user profile");
    }
  }
};