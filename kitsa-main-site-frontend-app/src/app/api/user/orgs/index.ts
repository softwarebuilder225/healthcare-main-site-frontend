import * as Yup from "yup";
import apiClient from "../../client";
import { GetUserData } from "@/types/user";

const GetUserOrgsSchema = Yup.object().shape({
  user_id: Yup.string().required(),
});

const UpdateUserDataSchema = Yup.object().shape({
  user_id: Yup.string().required(),
  email: Yup.string().required(),
  name: Yup.string().required(),

  phone_primary: Yup.string(),
  address_line1: Yup.string(),
  address_line2: Yup.string(),
  city: Yup.string(),
  state: Yup.string(),
  postal_code: Yup.string(),
  country: Yup.string(),
});


export const getUserOrgs = async (data: GetUserData) => {
  try {
    await GetUserOrgsSchema.validate(data);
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
    await GetUserOrgsSchema.validate(data);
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
