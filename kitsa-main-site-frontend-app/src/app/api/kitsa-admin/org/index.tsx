import * as Yup from "yup";
import apiClient from "../../client";
import { AxiosError } from "axios";
import { validateEmail } from "@/utils/validateEmail";
import { GetOrgsData, OrganizationFormData } from "@/types/org";

const GetOrgsDataSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  org_id: Yup.string().optional(),
  name: Yup.string().optional(),
  org_type: Yup.string().optional(),
  module: Yup.string()
    .required("Module is required")
    .oneOf(["organization_management", "add_user"], "Invalid module specified"),
});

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
  primary_contact_info: Yup.object().optional(),
  social_profiles: Yup.object().optional(),
  organization_info: Yup.string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional()
    .default(null),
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

const OrgPhotoUploadSchema = Yup.object().shape({
  org_id: Yup.string().required("Organization ID is required"),
  photos: Yup.object().required("Photos are required"),
});

const OrgPhotosListSchema = Yup.object().shape({
  org_id: Yup.string().required("Organization ID is required"),
});

const OrgPhotoDeleteSchema = Yup.object().shape({
  org_id: Yup.string().required("Organization ID is required"),
  photo_id: Yup.number().required("Photo ID is required"),
});

export const addOrg = async (data: OrganizationFormData) => {
  try {
    const hasFile = !!(data as any).profile_photo;

    // Validate only when not uploading a file (multipart validation differs)
    if (!hasFile) {
      await OrganizationAddFormDataSchema.validate(data);
    }

    let response;

    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (key === "profile_photo") {
        if (value instanceof File) {
          formData.append("profile_photo", value);
        }
        return;
      }
      if (value !== undefined && value !== null) {
        if (value instanceof Blob) {
          formData.append(key, value);
        } else if (typeof value === "object") {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, String(value));
        }
      }
    });
    response = await apiClient.post(`/manage/make_org`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to add organization");
    }
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail ||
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
        error.response?.data?.details?.detail ||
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

export const updateOrg = async (
  org_uq_id: string,
  data: OrganizationFormData
) => {
  try {
    const hasFile = !!(data as any).profile_photo;

    // Validate only when not uploading a file (multipart validation differs)
    if (!hasFile) {
      await OrganizationUpdateFormDataSchema.validate(data as any);
    }

    let response;

    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (key === "profile_photo") {
        if (value instanceof File) {
          formData.append("profile_photo", value);
        }
        return;
      }
      if (value !== undefined && value !== null) {
        if (value instanceof Blob) {
          formData.append(key, value);
        } else if (typeof value === "object") {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, String(value));
        }
      }
    });
    response = await apiClient.put(
      `/manage/update_org/${org_uq_id}`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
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
        error.response?.data?.details?.detail ||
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
    const response = await apiClient.delete(`/manage/delete_org/${org_uq_id}`);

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
        error.response?.data?.details?.detail ||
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
