import * as Yup from "yup";
import apiClient from "../client";

// Schema definitions
const smartmatchTrialDashboardSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  page: Yup.number(),
  limit: Yup.number(),
  job_id: Yup.number(),
});

const smartmatchDetailSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  job_id: Yup.number().required(),
  volunteer_id: Yup.number().required(),
  version_id: Yup.number().required(),
});

const smartmatchDetailUpdateSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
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

const smartmatchWorkflowStageDetailSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  page: Yup.number().required(),
  limit: Yup.number().required(),
  stage_id: Yup.string().required(),
});

const smartmatchStartSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  version_id: Yup.number().required(),
});

const smartmatchCriteriaLoadSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
});

const smartmatchCriteriaRevertSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  revert_source_criteria: Yup.string(),
  version_id: Yup.number(),
});

const runSplitCriteriaSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  version_id: Yup.number().required(),
  split_criteria: Yup.boolean(),
});

const splitCriteriaWeightSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  update_split_criteria_weights: Yup.string().oneOf(["Y"]).required(),
  split_criteria: Yup.object().shape({
    inclusion_criteria: Yup.array().of(
      Yup.object().shape({
        criteria_id: Yup.number().required(),
        criteria_weight: Yup.number().required(),
      })
    ),
    exclusion_criteria: Yup.array().of(
      Yup.object().shape({
        criteria_id: Yup.number().required(),
        criteria_weight: Yup.number().required(),
      })
    ),
  }),
  version_id: Yup.number(),
});

const smartmatchJobsDashboardSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  page: Yup.number().required(),
  limit: Yup.number().required(),
});

const smartmatchJobsDetailSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  job_id: Yup.string().required(),
  page: Yup.number().required(),
  limit: Yup.number().required(),
});

const smartmatchJobDeleteSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  job_id: Yup.string().required(),
});

const smartmatchCriteriaSaveSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  version_id: Yup.number().required(),
  split_criteria_save: Yup.boolean(),
  splitted_criteria: Yup.array().of(
    Yup.object().shape({
      nct_id: Yup.string().required(),
      version_id: Yup.number().required(),
      criteria_type: Yup.string().required(),
      criteria_id: Yup.number().required(),
      criteria_weight: Yup.number()
        .required("Criteria weight is required")
        .typeError("Criteria weight must be a number")
        .test(
          "is-float",
          "Criteria weight must be a float",
          (value) => value !== undefined && value !== null && value % 1 !== 0
        ),
      criteria_text: Yup.string().required(),
      query_mapping_relation: Yup.string().default(""),
      query_mapping_description: Yup.string().default(""),
    })
  ),
});

const smartmatchStageUpdateSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  job_id: Yup.number().required(),
  volunteer_id: Yup.number().required(),
  stage_id: Yup.string().nullable(),
  version_id: Yup.number().required(),
});

const smartmatchStageStatusUpdateSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  job_id: Yup.number().required(),
  volunteer_id: Yup.number().required(),
  stage_id: Yup.string().required(),
  stage_status_id: Yup.string().nullable(),
  version_id: Yup.number().required(),
});

const smartmatchVolunteerDetailsUpdateSchema = Yup.object().shape({
  volunteer_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  version_id: Yup.string().required(),
  notes: Yup.string(),
  tags: Yup.array(),
});

// Interface definitions
interface SmartmatchTrialDashboardData {
  nct_id: string;
  page?: number;
  limit?: number;
  job_id?: number;
}

interface SmartmatchDetailData {
  nct_id: string;
  job_id: number;
  volunteer_id: number;
  version_id: number;
}

interface SmartmatchDetailUpdateData {
  nct_id: string;
  job_id: number;
  volunteer_id: number;
  version_id: number;
  smart_match_details: {
    minimum_age: {
      notes: string;
      verified: string;
    };
    maximum_age: {
      notes: string;
      verified: string;
    };
    gender: {
      notes: string;
      verified: string;
    };
    exclusion_criteria: Array<{
      criteria_id: number;
      verified: string;
      notes: string;
    }>;
    inclusion_criteria: Array<{
      criteria_id: number;
      verified: string;
      notes: string;
    }>;
  };
}

interface SmartmatchWorkflowStageDetailData {
  nct_id: string;
  page: number;
  limit: number;
  stage_id: string;
}

interface SmartmatchStartData {
  nct_id: string;
  version_id: number;
}

interface SmartmatchCriteriaLoadData {
  nct_id: string;
}

interface SmartmatchCriteriaRevertData {
  nct_id: string;
  revert_source_criteria?: string;
  version_id?: number;
}

interface RunSplitCriteriaData {
  nct_id: string;
  version_id: number;
  split_criteria: boolean;
}

interface SplitCriteriaWeightData {
  nct_id: string;
  update_split_criteria_weights: "Y";
  split_criteria: {
    inclusion_criteria: Array<{
      criteria_id: number;
      criteria_weight: number;
    }>;
    exclusion_criteria: Array<{
      criteria_id: number;
      criteria_weight: number;
    }>;
  };
  version_id?: number;
}

interface SmartmatchJobsDashboardData {
  nct_id: string;
  page: number;
  limit: number;
}

interface SmartmatchJobsDetailData {
  nct_id: string;
  job_id: string;
  page: number;
  limit: number;
}

interface SmartmatchJobDeleteData {
  nct_id: string;
  job_id: string;
}

interface SmartmatchCriteriaSaveData {
  nct_id: string;
  version_id: number;
  split_criteria_save?: boolean;
  splitted_criteria: Array<{
    nct_id: string;
    version_id: number;
    criteria_type: string;
    criteria_id: number;
    criteria_weight: number;
    criteria_text: string;
    query_mapping_relation?: string;
    query_mapping_description?: string;
  }>;
}

interface SmartmatchStageUpdateData {
  nct_id: string;
  job_id: number;
  volunteer_id: number;
  stage_id: string | null;
  version_id: number;
}

interface SmartmatchStageStatusUpdateData {
  trial_id: number;
  job_id: number;
  volunteer_id: number;
  stage_id: string;
  stage_status_id: string | null;
  version_id: number;
}

interface SmartmatchVolunteerDetailsUpdateData {
  volunteer_id: number;
  trial_id: number;
  version_id: string;
  notes?: string;
  tags?: any[];
}

// API functions
export const smartmatchTrialDashboard = async (
  data: SmartmatchTrialDashboardData
) => {
  try {
    await smartmatchTrialDashboardSchema.validate(data);
    const response = await apiClient.post("/smart_match/trial_dashboard", data);
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching trial dashboard"
      );
    }
  }
};

export const smartmatchDetail = async (data: SmartmatchDetailData) => {
  try {
    await smartmatchDetailSchema.validate(data);
    const response = await apiClient.post(
      "/smart_match/detail/dashboard",
      data
    );
    return response.data;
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

export const smartmatchWorkflowStageDetail = async (
  data: SmartmatchWorkflowStageDetailData
) => {
  try {
    await smartmatchWorkflowStageDetailSchema.validate(data);
    const response = await apiClient.post(
      "/smart_match/workflow_stages_detail",
      data
    );
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching workflow stage detail"
      );
    }
  }
};

export const smartmatchStart = async (data: SmartmatchStartData) => {
  try {
    await smartmatchStartSchema.validate(data);
    const response = await apiClient.post("/smart_match/jobs/make_job", data);
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while starting smartmatch");
    }
  }
};

export const smartmatchCriteria = async (
  data:
    | SmartmatchCriteriaLoadData
    | SmartmatchCriteriaRevertData
    | RunSplitCriteriaData
    | SplitCriteriaWeightData
    | SmartmatchCriteriaSaveData,
  method: "revert" | "run_split" | "weight" | "save" | "load"
) => {
  try {
    switch (method) {
      case "revert":
        await smartmatchCriteriaRevertSchema.validate(data);
        break;
      case "run_split":
        await runSplitCriteriaSchema.validate(data);
        break;
      case "weight":
        await splitCriteriaWeightSchema.validate(data);
        break;
      case "save":
        await smartmatchCriteriaSaveSchema.validate(data);
        break;
      default:
        await smartmatchCriteriaLoadSchema.validate(data);
    }

    const response = await apiClient.post(
      "/smart_match/criteria/split_criteria",
      data
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to process criteria");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while processing criteria");
    }
  }
};

export const smartmatchJobsDashboard = async (
  data: SmartmatchJobsDashboardData
) => {
  try {
    await smartmatchJobsDashboardSchema.validate(data);
    const response = await apiClient.post("/smart_match/jobs/dashboard", data);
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

export const smartmatchJobsDetail = async (data: SmartmatchJobsDetailData) => {
  try {
    await smartmatchJobsDetailSchema.validate(data);
    const response = await apiClient.post("/smart_match/jobs/detail", data);
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to fetch job details");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching job details"
      );
    }
  }
};

export const smartmatchJobDelete = async (data: SmartmatchJobDeleteData) => {
  try {
    await smartmatchJobDeleteSchema.validate(data);
    const response = await apiClient.post("/smart_match/jobs/delete", data);
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to delete job");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting job");
    }
  }
};

export const smartmatchDetailUpdate = async (
  data: SmartmatchDetailUpdateData
) => {
  try {
    await smartmatchDetailUpdateSchema.validate(data);
    const response = await apiClient.post("/smart_match/detail/update", data);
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

export const smartmatchStageUpdate = async (
  data: SmartmatchStageUpdateData
) => {
  try {
    await smartmatchStageUpdateSchema.validate(data);
    const response = await apiClient.post("/smart_match/stage_update", data);
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while updating stage");
    }
  }
};

export const smartmatchStageStatusUpdate = async (
  data: SmartmatchStageStatusUpdateData
) => {
  try {
    await smartmatchStageStatusUpdateSchema.validate(data);
    const response = await apiClient.post(
      "/smart_match/stage_status_update",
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

export const smartmatchVolunteerDetailsUpdate = async (
  data: SmartmatchVolunteerDetailsUpdateData
) => {
  try {
    await smartmatchVolunteerDetailsUpdateSchema.validate(data);
    const response = await apiClient.post(
      "/smart_match/update_trial_volunteer_details",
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
