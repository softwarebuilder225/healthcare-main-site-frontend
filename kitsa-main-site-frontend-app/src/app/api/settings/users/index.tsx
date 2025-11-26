import * as Yup from "yup";
import apiClient from "../../client";
import { AxiosError } from "axios";
import { AddUserForm, UpdateUserAPIForm, OrgUserRoleData } from "@/types/org";

interface customOrgUsersRequest {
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

const AddUserFormDataSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  role: Yup.string().required("Role is required"),
  user_id: Yup.number().required("User ID is required"),
  org_id: Yup.string().required("Organization ID is required"),
});

const GetAvailableRolesDataSchema = Yup.object().shape({
  org_uq_id: Yup.string().optional(),
});

const OrganizationUserProfileFormDataSchema = Yup.object().shape({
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

const OrganizationUserRoleFormDataSchema = Yup.object().shape({
  role: Yup.string().required("User role is required"),
});

export const getAvailableRoles = async (org_uq_id?: string) => {
  try {
    // Validate the request data
    const requestData = { org_uq_id };
    await GetAvailableRolesDataSchema.validate(requestData);

    // Build query parameters, filtering out undefined values
    const params: { org_uq_id?: string } = {};
    if (org_uq_id) {
      params.org_uq_id = org_uq_id;
    }

    const response = await apiClient.get("/organization/available_roles", {
      params,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to fetch available roles"
      );
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail ||
          "Invalid request data for fetching available roles"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while fetching available roles"
      );
    }
  }
};

export const addOrgUser = async (data: AddUserForm) => {
  try {
    await AddUserFormDataSchema.validate(data);

    const response = await apiClient.post(`/organization/add_user`, data);

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to add user to organization"
      );
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail ||
          "Invalid request data for adding user to organization"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while adding user to organization"
      );
    }
  }
};

export const getCustomerOrgUsers = async (data: customOrgUsersRequest) => {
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
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail ||
          "Invalid request data for fetching org users"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while fetching org users"
      );
    }
  }
};

export const getActiveOrgUsers = async () => {
  try {
    const response = await apiClient.get("/organization/get_users", {});

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to fetch org users");
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail ||
          "Invalid request data for fetching org users"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while fetching org users"
      );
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
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail ||
          "Invalid request data for fetching user profile"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while fetching user profile"
      );
    }
  }
};

export const updateOrgUserProfile = async (
  target_user_id: string | number,
  data: UpdateUserAPIForm
) => {
  try {
    // Validate the organization data (excluding org_uq_id since it's in the URL)
    await OrganizationUserProfileFormDataSchema.validate(data);

    // Make PUT request with target_user_id in the path and data in the body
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
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail ||
          "Invalid request data for updating user profile"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while updating user profile"
      );
    }
  }
};

export const updateOrgUserRole = async (data: OrgUserRoleData) => {
  try {
    // Validate the organization data (excluding org_uq_id since it's in the URL)
    await OrganizationUserRoleFormDataSchema.validate(data);
    const target_user_id = data.target_user_id;

    // Make PUT request with target_user_id in the path and data in the body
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
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail ||
          "Invalid request data for updating user role"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while updating user role"
      );
    }
  }
};

export const deleteOrgUser = async (target_user_id: string | number) => {
  try {
    // Make DELETE request with target_user_id in the path
    const response = await apiClient.delete(
      `/organization/remove_user/${target_user_id}`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to delete user");
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail ||
          "Invalid request data for deleting user"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while deleting user"
      );
    }
  }
};
