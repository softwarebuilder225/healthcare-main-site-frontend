import * as Yup from "yup";
import apiClient from "../../client";
import { GetSiteSimplifiedDetailsData } from "@/types/sites/details";

// GET Site Detail Info - Retrieve site details without trials
const GetSiteDetailInfoSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

// GET Site Detail Trials - Retrieve site trials with pagination and sorting
const GetSiteDetailTrialsSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(100).optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

const GetSiteSimplifiedDetailsSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

const GetSiteProfileIdSchema = Yup.object().shape({
  site_id: Yup.number().required("Site ID is required"),
});

// GET Site Detail Q&A - Retrieve site Q&A data organized by groups
const GetSiteDetailQASchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

// GET Site Team Members - Retrieve site team members
const GetSiteTeamMembersSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

export const getSiteDetailInfo = async (data: { profile_id: string }) => {
  try {
    await GetSiteDetailInfoSchema.validate(data);

    const params: Record<string, string> = {
      profile_id: data.profile_id,
    };

    const response = await apiClient.get("/site/detail/info", {
      params,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site detail info"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site detail info"
      );
    }
  }
};

export const getSiteDetailTrials = async (data: {
  profile_id: string;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: string;
}) => {
  try {
    await GetSiteDetailTrialsSchema.validate(data);

    const params: Record<string, string | number> = {
      profile_id: data.profile_id,
      page: data.page ?? 0,
      limit: data.limit ?? 10,
      sort_by: data.sort_by ?? "start_date",
      sort_dir: data.sort_dir ?? "desc",
    };

    const response = await apiClient.get("/site/detail/trials", {
      params,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site detail trials"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site detail trials"
      );
    }
  }
};

export const getSiteSimplifiedDetails = async (
  data: GetSiteSimplifiedDetailsData
): Promise<any> => {
  try {
    await GetSiteSimplifiedDetailsSchema.validate(data);

    // Build query parameters exactly as the backend expects them
    const params: Record<string, string | number> = {
      profile_id: data.profile_id,
    };

    const response = await apiClient.get("/site/simplified_detail", {
      params,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site simplified details"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site simplified details"
      );
    }
  }
};

export const getSiteDetailQA = async (data: { profile_id: string }) => {
  try {
    await GetSiteDetailQASchema.validate(data);

    const params: Record<string, string> = {
      profile_id: data.profile_id,
    };

    const response = await apiClient.get("/site/detail/qa", {
      params,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site detail Q&A"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site detail Q&A"
      );
    }
  }
};

export const getSiteProfileId = async (site_id: number): Promise<any> => {
  try {
    await GetSiteProfileIdSchema.validate({ site_id });

    const params: Record<string, number> = { site_id };

    const response = await apiClient.get("/site/profile_id", { params });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site profile ID"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site profile ID"
      );
    }
  }
};

export const getSiteTeamMembers = async (data: { profile_id: string }) => {
  try {
    await GetSiteTeamMembersSchema.validate(data);

    const params: Record<string, string> = {
      profile_id: data.profile_id,
    };

    const response = await apiClient.get(
      `/site/detail/team_members/${data.profile_id}`,
      {
        params,
      }
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site team members"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site team members"
      );
    }
  }
};
