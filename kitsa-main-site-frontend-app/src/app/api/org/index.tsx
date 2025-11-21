import * as Yup from "yup";
import apiClient from "../client";

// Get Organization Detail Info Schema
const GetOrgDetailInfoSchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
});

// Get Organization Simplified Detail Schema
const GetOrgSimplifiedDetailSchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
});

// Get Organization Team Members Schema
const GetOrgTeamMembersSchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
});

// Get Organization QA Schema
const getOrgDetailQASchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
});

// Get Organization Profile ID Schema
const GetOrgProfileIdSchema = Yup.object().shape({
  org_id: Yup.number().required("org_id is required").min(1),
});

// Get Organization Info Schema
const GetOrgInfoSchema = Yup.object().shape({
  org_id: Yup.number().required("org_id is required").min(1),
});

// Get Organization Sites List Schema
const GetOrgSitesListSchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(100).optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

// Get Detailed Organization Information
export const getOrgDetailInfo = async (data: { profile_id: string }) => {
  try {
    await GetOrgDetailInfoSchema.validate(data);

    const params: Record<string, string> = {
      profile_id: data.profile_id,
    };

    const response = await apiClient.get("/organization/detail/info", {
      params,
    });

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message ||
          "Failed to fetch organization detail information"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching organization detail information"
      );
    }
  }
};

// Get Simplified Organization Information
export const getOrgSimplifiedDetail = async (data: { profile_id: string }) => {
  try {
    await GetOrgSimplifiedDetailSchema.validate(data);

    const params: Record<string, string> = {
      profile_id: data.profile_id,
    };

    const response = await apiClient.get("/organization/detail/simplified", {
      params,
    });

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message ||
          "Failed to fetch simplified organization information"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching simplified organization information"
      );
    }
  }
};

// Get Organization Team Members
export const getOrgTeamMembers = async (data: { profile_id: string }) => {
  try {
    await GetOrgTeamMembersSchema.validate(data);

    const response = await apiClient.get(
      `/organization/detail/team_members/${data.profile_id}`
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch organization team members"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching organization team members"
      );
    }
  }
};

// Get Organization Q&A Data
export const getOrgDetailQA = async (data: { profile_id: string }) => {
  try {
    await getOrgDetailQASchema.validate(data);

    const params: Record<string, string> = {
      profile_id: data.profile_id,
    };

    const response = await apiClient.get("/organization/detail/qa", { params });

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch organization Q&A data"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching organization Q&A data"
      );
    }
  }
};

// Get Organization Profile ID
export const getOrgProfileId = async (data: { org_id: number }) => {
  try {
    await GetOrgProfileIdSchema.validate(data);

    const response = await apiClient.get(
      `/organization/profile_id/${data.org_id}`
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch organization profile ID"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching organization profile ID"
      );
    }
  }
};

// Get Organization Info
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

// Get Organization Sites List
export const getOrgSitesList = async (data: {
  profile_id: string;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: string;
}) => {
  try {
    await GetOrgSitesListSchema.validate(data);

    const params: Record<string, string | number> = {
      profile_id: data.profile_id,
      page: data.page ?? 0,
      limit: data.limit ?? 20,
    };

    if (data.sort_by) params.sort_by = data.sort_by;
    if (data.sort_dir) params.sort_dir = data.sort_dir;

    const response = await apiClient.get("/organization/detail/sites", {
      params,
    });

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch organization sites list"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching organization sites list"
      );
    }
  }
};
