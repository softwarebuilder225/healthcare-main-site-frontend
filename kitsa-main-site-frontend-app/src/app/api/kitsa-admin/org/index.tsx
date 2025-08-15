import * as Yup from "yup";
import apiClient from "../../client";
import { AxiosError } from "axios";
import { validateEmail } from "@/utils/validateEmail"; // Ensure this utility is available
import {
  GetOrgUsersData,
  GetOrgsData,
  OrganizationFormData,
  AdminAddUserForm,
  AdminUpdateUserForm,
  OrgUserRoleData,
  FilterValuesRequest,
  FilterValuesResponse,
} from "@/types/org";

const GetOrgUsersDataSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  org_uq_id: Yup.string(),
  kitsa_admin: Yup.boolean().optional(),
});

const AdminAddUserFormDataSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  role: Yup.string().required("Role is required"),
});

const GetOrgsDataSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  org_uq_id: Yup.string().optional(),
  name: Yup.string().optional(),
  org_type: Yup.string().optional(),
  kitsa_admin: Yup.boolean().optional(),
  module: Yup.string()
    .required("Module is required")
    .oneOf(["organization_management", "add_user"], "Invalid module specified"),
});

const GetAvailableRolesDataSchema = Yup.object().shape({
  org_uq_id: Yup.string().optional(),
});

const FilterValuesRequestSchema = Yup.object().shape({
  module: Yup.string()
    .required("Module is required")
    .oneOf(
      ["kitsa_iam", "trial_finder_dashboard", "user_management"],
      "Invalid module specified"
    ),
  org_uq_id: Yup.string().optional(),
  selected_org_ids: Yup.array().of(Yup.string()).optional(),
  active_org_id: Yup.number().optional(),
  active_org_type: Yup.string().optional(),
  kitsa_admin: Yup.boolean().optional().default(false),
});

// Add this API function with your existing functions
export const getFilterValues = async (
  data: FilterValuesRequest
): Promise<FilterValuesResponse> => {
  try {
    // Validate the request data
    await FilterValuesRequestSchema.validate(data);

    // Build query parameters, filtering out undefined values
    const params: Record<string, any> = {
      module: data.module,
    };

    if (data.org_uq_id !== undefined) {
      params.org_uq_id = data.org_uq_id;
    }
    if (
      data.selected_org_ids !== undefined &&
      data.selected_org_ids.length > 0
    ) {
      params.selected_org_ids = data.selected_org_ids;
    }
    if (data.active_org_id !== undefined) {
      params.active_org_id = data.active_org_id;
    }
    if (data.active_org_type !== undefined) {
      params.active_org_type = data.active_org_type;
    }
    if (data.kitsa_admin !== undefined) {
      params.kitsa_admin = data.kitsa_admin;
    }

    const response = await apiClient.get("/general/filter_values", {
      params,
    });

    if (response.status === 200) {
      return response.data.data; // Assuming the response follows StandardResponse format
    } else {
      throw new Error(
        response.data.exception || "Failed to fetch filter values"
      );
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail ||
          "Invalid request data for fetching filter values"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while fetching filter values"
      );
    }
  }
};

export const OrganizationUpdateFormDataSchema = Yup.object({
  name: Yup.string()
    .required("Organization name is required")
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must not exceed 100 characters")
    .trim(),
  website: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional()
    .default(null),
  phone: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .test(
      "phone-format",
      "Phone must start with optional + and contain 1-17 digits",
      function (value) {
        if (!value) return true; // Allow null/undefined since it's optional
        return /^(\+)?\d{1,17}$/.test(value);
      }
    )
    .optional()
    .default(null),
  email: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .test("email-format", "Must be a valid email address", function (value) {
      if (!value) return true; // Allow null/undefined since it's optional
      return validateEmail(value);
    })
    .optional()
    .default(null),
  description: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .max(500, "Description must not exceed 500 characters")
    .optional()
    .default(null),
  address1: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional()
    .default(null),
  address2: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional()
    .default(null),
  city: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional()
    .default(null),
  state: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional()
    .default(null),
  postal_code: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional()
    .default(null),
  country: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .test(
      "country-format",
      "Country must be a valid 3-letter ISO code (e.g., USA, GBR, FRA)",
      function (value) {
        if (!value) return true; // Allow null/undefined since it's optional
        return /^[A-Z]{3}$/.test(value.toUpperCase());
      }
    )
    .transform((val) => (val ? val.toUpperCase() : val))
    .optional()
    .default(null),
  org_type: Yup.string().required("Organization type is required"),
  user_id: Yup.string().required(),
  org_uq_id: Yup.string().required(),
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
  country: Yup.string().nullable(),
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
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details.detail ||
          "Invalid request data for adding organization"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while adding organization"
      );
    }
  }
};

export const addOrgUser = async (data: AdminAddUserForm) => {
  try {
    // Validate the user data
    await AdminAddUserFormDataSchema.validate(data);
    const org_uq_id = data.org_uq_id;

    // Make POST request with org_uq_id in the path and data in the body
    const response = await apiClient.post(
      `/organization/add_user/${org_uq_id}`,
      data
    );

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
        error.response?.data?.details.detail ||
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
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details.detail ||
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

export const adminGetOrgUsers = async (data: GetOrgUsersData) => {
  try {
    await GetOrgUsersDataSchema.validate(data);
    const response = await apiClient.get("/manage/get_org_users", {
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
        error.response?.data?.details.detail ||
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

export const getOrgs = async (data: GetOrgsData) => {
  try {
    await GetOrgsDataSchema.validate(data);
    const response = await apiClient.get("/manage/get_orgs", {
      params: data,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to fetch user orgs");
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details.detail ||
          "Invalid request data for fetching user orgs"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while fetching user orgs"
      );
    }
  }
};

// NEW: Get available roles based on user's permissions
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
        error.response?.data?.details.detail ||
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

export const updateOrg = async (
  org_uq_id: string,
  data: OrganizationFormData
) => {
  try {
    // Validate the organization data (excluding org_uq_id since it's in the URL)
    await OrganizationUpdateFormDataSchema.validate(data);

    // Make PUT request with org_uq_id in the path and data in the body
    const response = await apiClient.put(
      `/organization/update_org/${org_uq_id}`,
      data
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to update organization"
      );
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details.detail ||
          "Invalid request data for updating organization"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while updating organization"
      );
    }
  }
};

export const deleteOrg = async (org_uq_id: string) => {
  try {
    // Make DELETE request with org_uq_id in the path
    const response = await apiClient.delete(
      `/organization/delete_org/${org_uq_id}`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to delete organization"
      );
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details.detail ||
          "Invalid request data for deleting organization"
      );
    } else {
      throw new Error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while deleting organization"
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
        error.response?.data?.details.detail ||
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
  data: AdminUpdateUserForm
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
        error.response?.data?.details.detail ||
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

export const updateOrgUserRole = async (
  org_uq_id: string,
  target_user_id: string | number,
  data: OrgUserRoleData
) => {
  try {
    // Validate the organization data (excluding org_uq_id since it's in the URL)
    await OrganizationUserRoleFormDataSchema.validate(data);

    // Make PUT request with target_user_id in the path and data in the body
    const response = await apiClient.put(
      `/organization/update_user_role/${org_uq_id}/${target_user_id}`,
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
        error.response?.data?.details.detail ||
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

export const deleteOrgUser = async (
  org_uq_id: string,
  target_user_id: string | number
) => {
  try {
    // Make DELETE request with target_user_id in the path
    const response = await apiClient.delete(
      `/organization/remove_user/${org_uq_id}/${target_user_id}`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to delete user");
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details.detail ||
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
