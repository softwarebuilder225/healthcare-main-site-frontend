import * as Yup from "yup";
import apiClient from "../client";

interface SmartmatchVolunteerDetailsUpdateData {
  volunteer_id: number;
  trial_id: number;
  version_id: number;
  notes?: string;
  tags?: any[];
}

const smartmatchVolunteerDetailsUpdateSchema = Yup.object().shape({
  volunteer_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  version_id: Yup.number().required(),
  notes: Yup.string(),
  tags: Yup.array(),
});

interface SmartmatchStageStatusUpdateData {
  trial_id: number;
  job_id: number;
  volunteer_id: number;
  version_id: number;
  stage_id?: string;
  stage_status_id?: string;
  reset_stage?: boolean;
}

const smartmatchStageStatusUpdateSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  job_id: Yup.number().required(),
  volunteer_id: Yup.number().required(),
  stage_id: Yup.string().required(),
  stage_status_id: Yup.string().nullable(),
  version_id: Yup.number().required(),
});

const smartmatchDetailUpdateSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  job_id: Yup.number().required(),
  volunteer_id: Yup.number().required(),
  version_id: Yup.number().required(),
  smart_match_details: Yup.object().shape({
    minimum_age: Yup.object().shape({
      notes: Yup.string().default(""),
      verified: Yup.string(),
    }),
    maximum_age: Yup.object().shape({
      notes: Yup.string().default(""),
      verified: Yup.string(),
    }),
    gender: Yup.object().shape({
      notes: Yup.string().default(""),
      verified: Yup.string(),
    }),
    exclusion_criteria: Yup.array().of(
      Yup.object().shape({
        criteria_id: Yup.number().required(),
        verified: Yup.string(),
        notes: Yup.string().default(""),
      })
    ),
    inclusion_criteria: Yup.array().of(
      Yup.object().shape({
        criteria_id: Yup.number().required(),
        verified: Yup.string(),
        notes: Yup.string().default(""),
      })
    ),
  }),
});

interface SmartmatchJobsDashboardData {
  trial_id: number;
  status?: string;
  page: number;
  limit: number;
}

const smartmatchJobsDashboardSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  status: Yup.string().optional().nullable(),
  page: Yup.number().required(),
  limit: Yup.number().required(),
});

export const updateSmartMatchVolunteerDetails = async (
  data: SmartmatchVolunteerDetailsUpdateData
) => {
  try {
    await smartmatchVolunteerDetailsUpdateSchema.validate(data);
    const { trial_id, volunteer_id } = data;
    const response = await apiClient.patch(
      `/prescreening/${trial_id}/volunteers/${volunteer_id}/update`,
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to update volunteer details"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating volunteer details"
      );
    }
  }
};

export const updateSmartMatchStageStatus = async (
  data: SmartmatchStageStatusUpdateData
) => {
  try {
    await smartmatchStageStatusUpdateSchema.validate(data);

    const { trial_id, volunteer_id } = data;
    const response = await apiClient.patch(
      `prescreening/${trial_id}/volunteers/${volunteer_id}/stage/update`,
      data
    );
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating stage status"
      );
    }
  }
};

export const getSmartMatchDetail = async (
  trialId: number,
  volunteerId: number
) => {
  try {
    const response = await apiClient.get(
      `/prescreening/${trialId}/volunteers/${volunteerId}/details`
    );
    if (response.status === 200) {
      if (response.data.status === "success") {
        return response.data.data;
      } else {
        throw new Error(
          response.data.exception ||
            "Failed to fetch volunteer smart match details"
        );
      }
    } else {
      throw new Error(
        response.data.exception ||
          "Failed to fetch volunteer smart match details"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching smartmatch detail"
      );
    }
  }
};

export const updateSmartMatchDetails = async (data: any) => {
  try {
    await smartmatchDetailUpdateSchema.validate(data);
    const { trial_id: trialId, volunteer_id: volunteerId } = data;
    const response = await apiClient.patch(
      `/prescreening/${trialId}/volunteers/${volunteerId}/details`,
      data
    );
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to update detail");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while updating detail");
    }
  }
};

export const filterSmartMatchJobs = async (
  data: SmartmatchJobsDashboardData
) => {
  try {
    await smartmatchJobsDashboardSchema.validate(data);
    const { trial_id, page = 0, limit = 25, status } = data;
    const response = await apiClient.get(
      `/prescreening/${trial_id}/smartmatch/jobs?page=${page}&limit=${limit}&status=${
        status || ""
      }`
    );
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to fetch jobs dashboard");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching jobs dashboard"
      );
    }
  }
};
