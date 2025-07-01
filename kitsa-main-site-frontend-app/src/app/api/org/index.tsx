import * as Yup from "yup";
import apiClient from "../client";
import { GetOrgUsersData, GetOrgsData, OrganizationFormData, AdminAddUserForm, AdminUpdateUserForm, OrgUserRoleData } from "@/types/org";

const GetOrgUsersDataSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
});

const AdminAddUserFormDataSchema = Yup.object().shape({
  email: Yup.string().email("Invalid email format").required("Email is required"),
  role: Yup.string().required("Role is required"),
});

const GetOrgsDataSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  org_uq_id: Yup.string().optional(),
  name: Yup.string().optional(),
  org_type: Yup.string().optional(),
});

// Original schema for other operations that might need org_uq_id
const OrganizationUpdateFormDataSchema = Yup.object().shape({
  org_uq_id: Yup.string().required("Organization Unique ID is required"),
  name: Yup.string().required("Organization name is required"),
  org_type: Yup.string().required("Organization type is required"),
  website: Yup.string().nullable(),
  phone: Yup.string().nullable(),
  email: Yup.string().email("Invalid email format").nullable(),
  description: Yup.string().nullable(),
  address1: Yup.string().nullable(),
  address2: Yup.string().nullable(),
  city: Yup.string().nullable(),
  state: Yup.string().nullable(),
  postal_code: Yup.string().nullable(),
  country: Yup.string().nullable(),
  user_id: Yup.string().required()
});

const OrganizationAddFormDataSchema = Yup.object().shape({
  name: Yup.string().required("Organization name is required"),
  org_type: Yup.string().required("Organization type is required"),
  website: Yup.string().nullable(),
  phone: Yup.string().nullable(),
  email: Yup.string().email("Invalid email format").nullable(),
  description: Yup.string().nullable(),
  address1: Yup.string().nullable(),
  address2: Yup.string().nullable(),
  city: Yup.string().nullable(),
  state: Yup.string().nullable(),
  postal_code: Yup.string().nullable(),
  country: Yup.string().nullable(),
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
  country: Yup.string().nullable()
});

const OrganizationUserRoleFormDataSchema = Yup.object().shape({
  role: Yup.string().required("User role is required"),
});


export const addOrg = async (data: OrganizationFormData) => {
  try {
    // Validate the organization data (excluding org_uq_id since it's in the URL)
    await OrganizationAddFormDataSchema.validate(data);

    // Make PUT request with org_uq_id in the path and data in the body
    const response = await apiClient.post(`/organization/make_org`, data);

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to add organization");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while adding organization");
    }
  }
};

export const addOrgUser = async (org_uq_id: string, data: AdminAddUserForm) => {
  try {
    // Validate the user data
    await AdminAddUserFormDataSchema.validate(data);

    // Make POST request with org_uq_id in the path and data in the body
    const response = await apiClient.post(`/organization/add_user/${org_uq_id}`, data);

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to add user to organization");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while adding user to organization");
    }
  }
};

export const getOrgUsers = async (data: GetOrgUsersData) => {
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

export const getOrgs = async (data: GetOrgsData) => {
  try {
    await GetOrgsDataSchema.validate(data);
    const response = await apiClient.get("/organization/get_orgs", {
      params: data,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to fetch user orgs");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while fetching user orgs");
    }
  }
};

export const updateOrg = async (org_uq_id: string, data: OrganizationFormData) => {
  try {
    // Validate the organization data (excluding org_uq_id since it's in the URL)
    await OrganizationUpdateFormDataSchema.validate(data);

    // Make PUT request with org_uq_id in the path and data in the body
    const response = await apiClient.put(`/organization/update_org/${org_uq_id}`, data);

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to update organization");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while updating organization");
    }
  }
};

export const getOrgUserProfile = async (target_user_id: string | number) => {
  try {
    const response = await apiClient.get(`/organization/get_user_profile/${target_user_id}`);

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

export const updateOrgUserProfile = async (target_user_id: string | number, data: AdminUpdateUserForm) => {
  try {
    // Validate the organization data (excluding org_uq_id since it's in the URL)
    await OrganizationUserProfileFormDataSchema.validate(data);

    // Make PUT request with target_user_id in the path and data in the body
    const response = await apiClient.put(`/organization/update_user_profile/${target_user_id}`, data);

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


export const updateOrgUserRole = async (org_uq_id: string, target_user_id: string | number, data: OrgUserRoleData) => {
  try {
    // Validate the organization data (excluding org_uq_id since it's in the URL)
    await OrganizationUserRoleFormDataSchema.validate(data);

    // Make PUT request with target_user_id in the path and data in the body
    const response = await apiClient.put(`/organization/update_user_role/${org_uq_id}/${target_user_id}`, data);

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

export const deleteOrgUser = async (org_uq_id: string, target_user_id: string | number) => {
  try {
    // Make DELETE request with target_user_id in the path
    const response = await apiClient.delete(`/organization/remove_user/${org_uq_id}/${target_user_id}`);

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to delete user");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting user role");
    }
  }
};

export const deleteOrg = async (orgUqId: string) => {
  try {
    const response = await apiClient.delete(`/api/organizations/${orgUqId}`);

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to delete user");
    }
  } catch (error) {
    console.error('Error deleting organization:', error);
    throw error;
  }
};