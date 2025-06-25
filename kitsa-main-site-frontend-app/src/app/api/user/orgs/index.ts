import * as Yup from "yup";
import apiClient from "../../client";
import { GetUserData } from "@/types/user";

const UserIDSchema = Yup.object().shape({
  user_id: Yup.string().required(),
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

export const updateUserActiveOrg = async (data: GetUserData) => {
  try {
    await UserIDSchema.validate(data);
    const response = await apiClient.put("/user/org/update_active", {
      params: data,
    });

    if (response.status === 200) {
      if (response.data.status === "success") {
        return response.data.data;
      } else {
        throw new Error(response.data.exception || "Failed to update active organization");
      }
    } else {
      throw new Error(response.data.exception || "Failed to update active organization");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while updating active organization");
    }
  }
};
