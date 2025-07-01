import * as Yup from "yup";
import apiClient from "../../client";
import { GetUserData, UpdateUserActiveOrgData } from "@/types/user";

const UserIDSchema = Yup.object().shape({
  user_id: Yup.string().required(),
});

const UpdateUserActiveOrgSchema = Yup.object().shape({
  org_id: Yup.number().required("Organization ID is required"),
  user_id: Yup.number().required("User ID is required"),
});

export const getUserOrgs = async (data: GetUserData) => {
  try {
    await UserIDSchema.validate(data);
    const response = await apiClient.get("/user/orgs", {
      params: data,
    });

    if (response.status === 200) {
      if (response.data.status === "success") {
        return response.data.data;
      } else {
        throw new Error(response.data.exception || "Failed to fetch user organizations");
      }
    } else {
      throw new Error(response.data.exception || "Failed to fetch user organizations");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while fetching user organizations");
    }
  }
};

export const getUserActiveOrg = async (data: GetUserData) => {
  try {
    await UserIDSchema.validate(data);
    const response = await apiClient.get("/user/org/get_active", {
      params: data,
    });

    if (response.status === 200) {
      if (response.data.status === "success") {
        return response.data.data;
      } else {
        throw new Error(response.data.exception || "Failed to fetch active organization");
      }
    } else {
      throw new Error(response.data.exception || "Failed to fetch active organization");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while fetching active organization");
    }
  }
};

export const updateUserActiveOrg = async (data: UpdateUserActiveOrgData) => {
  console.log("Updating user active org with data:", data);
  try {
    // Validate the input data - expecting { org_id: number }
    await UpdateUserActiveOrgSchema.validate(data);
    
    // Make the API call to the correct endpoint
    // Note: URL should match your FastAPI route - either "/org/update_active" or "/user/org/update_active"
    const response = await apiClient.put("/user/org/update_active", data);

    if (response.status === 200) {
      if (response.data.status === "success") {
        return response.data.data;
      } else {
        throw new Error(response.data.message || "Failed to update active organization");
      }
    } else {
      throw new Error("Failed to update active organization");
    }
  } catch (error) {
    // Handle Yup validation errors
    if (error instanceof Yup.ValidationError) {
      throw new Error(`Validation error: ${error.message}`);
    }
    
    // Handle API errors
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while updating active organization");
    }
  }
};
