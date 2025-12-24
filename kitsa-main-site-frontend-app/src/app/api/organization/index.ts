import * as Yup from "yup";
import apiClient from "@/app/api/client";

import { AddUserForm, UpdateUserAPIForm, OrgUserRoleData } from "@/types/org";

interface CustomOrgUsersRequest {
  page: number;
  limit: number;
  email?: string;
  role?: string;
  name?: string;
}

const GetOrgUsersDataSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  role: Yup.string().optional(),
  email: Yup.string().optional(),
  name: Yup.string().optional(),
});

const AddUserDataSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  role: Yup.string().required("Role is required"),
  user_id: Yup.number().required("User ID is required"),
  org_id: Yup.string().required("Organization ID is required"),
});

const OrgUserProfileDataSchema = Yup.object().shape({
  name: Yup.string().required("Organization name is required"),
  date_of_birth: Yup.string().nullable(),
  company_name: Yup.string().nullable(),
  phone_primary: Yup.string().nullable(),
  address_line1: Yup.string().nullable(),
  address_line2: Yup.string().nullable(),
  city: Yup.string().nullable(),
  state: Yup.string().nullable(),
  postal_code: Yup.string().nullable(),
  country: Yup.string().nullable(),
});

const OrgUserRoleDataSchema = Yup.object().shape({
  role: Yup.string().required("User role is required"),
});

// Get Organization Info Schema
const GetOrgInfoSchema = Yup.object().shape({
  org_id: Yup.number().required("org_id is required").min(1),
});

export const getOrgInfo = async (data: { org_id: number }) => {
  try {
    await GetOrgInfoSchema.validate(data);

    const response = await apiClient.get(
      `/organization/get_org_info/${data.org_id}`
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch organization information"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching organization information"
      );
    }
  }
};

export const addOrgUser = async (data: AddUserForm) => {
  try {
    await AddUserDataSchema.validate(data);
    const response = await apiClient.post(`/organization/add_user`, data);

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to add user to organization"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding user to organization"
      );
    }
  }
};

export const getCustomerOrgUsers = async (data: CustomOrgUsersRequest) => {
  try {
    await GetOrgUsersDataSchema.validate(data);
    const response = await apiClient.get("/organization/get_org_users", {
      params: data,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to fetch org users");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while fetching org users");
    }
  }
};

export const getOrgUserProfile = async (target_user_id: string | number) => {
  try {
    const response = await apiClient.get(
      `/organization/get_user_profile/${target_user_id}`
    );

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
      throw new Error(
        "An unexpected error occurred while fetching user profile"
      );
    }
  }
};

export const updateOrgUserProfile = async (
  target_user_id: string | number,
  data: UpdateUserAPIForm
) => {
  try {
    await OrgUserProfileDataSchema.validate(data);
    const response = await apiClient.put(
      `/organization/update_user_profile/${target_user_id}`,
      data
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to update user profile"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating user profile"
      );
    }
  }
};

export const updateOrgUserRole = async (data: OrgUserRoleData) => {
  try {
    await OrgUserRoleDataSchema.validate(data);
    const target_user_id = data.target_user_id;

    const response = await apiClient.put(
      `/organization/update_user_role/${target_user_id}`,
      data
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to update user role");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while updating user role");
    }
  }
};

export const deleteOrgUser = async (target_user_id: string | number) => {
  try {
    const response = await apiClient.delete(
      `/organization/remove_user/${target_user_id}`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to delete user");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting user");
    }
  }
};
