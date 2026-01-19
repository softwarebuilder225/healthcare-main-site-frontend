import * as Yup from "yup";

import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

const AddSiteTrialSchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
  nct_id: Yup.string().required("nct_id is required"),
  is_visible: Yup.boolean().optional(),
  recruitment_status: Yup.string().optional(),
});

const DeleteSiteTrialSchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
  trial_id: Yup.number().required("trial_id is required"),
});

const GetSiteTrialsSchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
  nct_id: Yup.string().optional(),
  show_visible: Yup.boolean().nullable().optional(),
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(100).optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

// Add Site Trial
export const addSiteTrial = async (data: {
  profile_id: string;
  nct_id: string;
  is_visible?: boolean;
  recruitment_status?: string;
}) => {
  try {
    await AddSiteTrialSchema.validate(data);
    const payload = {
      profile_id: data.profile_id,
      nct_id: data.nct_id,
      is_visible: data.is_visible,
      recruitment_status: data.recruitment_status,
    };
    const response = await apiClient.post(
      `/profile/sites/${data.profile_id}/trials`,
      payload
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to add trial to site",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while adding trial to site"
    );
  }
};

// Delete/Hide Site Trial
export const deleteSiteTrial = async (data: {
  profile_id: string;
  trial_id: number;
}) => {
  try {
    await DeleteSiteTrialSchema.validate(data);
    const { profile_id, trial_id } = data;
    const response = await apiClient.delete(
      `/profile/sites/${profile_id}/trials/${trial_id}`
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to delete trial from site",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while deleting trial from site"
    );
  }
};

// Get Site Trials
export const getSiteTrials = async (data: {
  profile_id: string;
  nct_id?: string;
  show_visible?: boolean | null;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: string;
}) => {
  try {
    await GetSiteTrialsSchema.validate(data);
    const { profile_id, ...queryParams } = data;

    const response = await apiClient.get(
      `/profile/sites/${profile_id}/trials`,
      {
        params: {
          ...queryParams,
        },
      }
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to get site trials",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while getting site trials"
    );
  }
};

// Get Site Trials for Management (Admin)
export const manageSiteTrials = async (data: {
  profile_id: string;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: string;
  nct_id?: string;
  show_visible?: boolean | null;
}) => {
  try {
    await GetSiteTrialsSchema.validate(data);

    const { profile_id } = data;

    const params: Record<string, string | number | boolean> = {};

    if (typeof data.page === "number") params.page = data.page;
    if (typeof data.limit === "number") params.limit = data.limit;
    if (data.sort_by) params.sort_by = data.sort_by;
    if (data.sort_dir) params.sort_dir = data.sort_dir;
    if (data.nct_id) params.nct_id = data.nct_id;
    if (data.show_visible !== null && data.show_visible !== undefined) {
      params.show_visible = data.show_visible;
    }

    const response = await apiClient.get(
      `/profile/sites/${profile_id}/trials/manage`,
      {
        params,
      }
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to get site trials for management",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while getting site trials for management"
    );
  }
};
