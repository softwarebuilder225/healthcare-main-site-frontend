import * as Yup from "yup";
import apiClient from "@/app/api/client";
import { comment } from "postcss";

const filterSiteRegisterRequestsSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  status: Yup.string().optional(),
  site_name: Yup.string().optional(),
  contact_email: Yup.string().optional(),   // added
  contact_name: Yup.string().optional(),
  site_city: Yup.string().optional(),
  site_state: Yup.string().optional(),
  site_country: Yup.string().optional(),
  search_query: Yup.string().optional(),    // fixed typo
  tags: Yup.array().of(Yup.string()).optional(), // added
  notes: Yup.string().optional(),                 // added
});

const createSiteRegisterRequestSchema = Yup.object().shape({
  contact_name: Yup.string().required(),
  contact_email: Yup.string().email().required(),
  contact_phone: Yup.string().optional().nullable(),
  role: Yup.string().optional().nullable(),
  comment: Yup.string().optional().nullable(),
  site_name: Yup.string().required(),
  site_address: Yup.string().required(),
  site_city: Yup.string().required(),
  site_state: Yup.string().required(),
  site_zip_code: Yup.string().required(),
  site_country: Yup.string().required(),
  site_latitude: Yup.number()
    .required()
    .min(-90, "Latitude must be between -90 and 90 degrees")
    .max(90, "Latitude must be between -90 and 90 degrees"),
  site_longitude: Yup.number()
    .required()
    .min(-180, "Longitude must be between -180 and 180 degrees")
    .max(180, "Longitude must be between -180 and 180 degrees"),
});

const updateSiteRegistrationRequestSchema = Yup.object().shape({
  request_id: Yup.string().required(),
  tags: Yup.array().of(Yup.string()).optional(),
  status: Yup.string().optional(),
  notes: Yup.string().optional(),
});

const createSiteSchema = Yup.object().shape({
  site_name: Yup.string().required(),
  site_address: Yup.string().required(),
  site_city: Yup.string().required(),
  site_state: Yup.string().required(),
  site_zip_code: Yup.string().required(),
  site_country: Yup.string().required(),
  site_latitude: Yup.number()
    .required()
    .min(-90, "Latitude must be between -90 and 90 degrees")
    .max(90, "Latitude must be between -90 and 90 degrees"),
  site_longitude: Yup.number()
    .required()
    .min(-180, "Longitude must be between -180 and 180 degrees")
    .max(180, "Longitude must be between -180 and 180 degrees"),
});

export const filterSiteRegisterRequests = async (data: any) => {
  try {
    await filterSiteRegisterRequestsSchema.validate(data);

    // Serialize arrays as repeated params (tags=a&tags=b)
    const paramsSerializer = (p: Record<string, any>) => {
      const usp = new URLSearchParams();
      Object.entries(p).forEach(([key, val]) => {
        if (val === undefined || val === null || val === "") return;
        if (Array.isArray(val)) {
          val.forEach((v) => usp.append(key, String(v)));
        } else {
          usp.append(key, String(val));
        }
      });
      return usp.toString();
    };

    const response = await apiClient.get("/manage/register-site/list", {
      params: data,
      paramsSerializer,
    });
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to filter site register requests");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while filtering site register requests");
    }
  }
};

export const createSiteRegisterRequest = async (data: any) => {
  try {
    await createSiteRegisterRequestSchema.validate(data);
    const response = await apiClient.post("/manage/register-site/add", data);
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to create site register request"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while creating site register request"
      );
    }
  }
};

export const updatedSiteRegisterRequest = async (data: any) => {
  try {
    await updateSiteRegistrationRequestSchema.validate(data);
    const { request_id } = data;
    const response = await apiClient.put(
      `/manage/register-site/update/${request_id}`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update site register request"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site register request"
      );
    }
  }
};

export const deleteSiteRegisterRequest = async (id: number) => {
  try {
    const response = await apiClient.delete(
      `/manage/register-site/delete/${id}`
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to delete site register request"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting site register request"
      );
    }
  }
};

export const createSite = async (data: any) => {
  try {
    await createSiteSchema.validate(data);
    const response = await apiClient.post(`/manage/create-site`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to create site");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while creating site");
    }
  }
};

export const approveSiteRegisterRequest = async (
  requestId: number,
  organizationId: number,
  siteId: number
) => {
  try {
    const response = await apiClient.put(
      `/manage/register-site/approve/${requestId}`,
      {
        org_id: organizationId,
        request_type: "register-site",
        site_id: siteId,
        request_id: requestId,
      }
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to approve site register request"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while approving site register request"
      );
    }
  }
};

export const rejectSiteRegisterRequest = async (
  requestId: number,
  rejectionReason: string
) => {
  try {
    const response = await apiClient.put(
      `/manage/register-site/reject/${requestId}`,
      {
        rejection_reason: rejectionReason,
        request_id: requestId,
        request_type: "register-site",
      }
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to reject site register request"
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while rejecting site register request"
      );
    }
  }
};
