import * as Yup from "yup";
import { apbApiClient } from "../../client";

// Schemas
const addMyTrialSchema = Yup.object().shape({
  org_id: Yup.number().required(),
  trial_id: Yup.string().required(),
  my_trials_version_name: Yup.string().required(),

  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),

  trial_title: Yup.string().optional(),
  conditions: Yup.array().of(Yup.string()).optional(),
  background_scientific: Yup.string().optional(),
  trial_rationale: Yup.string().optional(),
  trial_constraints: Yup.string().optional(),
  target_demographic: Yup.object().optional(),
  primary_indication: Yup.string().optional(),
  study_phase: Yup.string().optional(),
  study_type: Yup.string().optional(),
  intervention_model: Yup.string().optional(),
  primary_purpose: Yup.string().optional(),
  study_design: Yup.object().optional(),
});

const deleteMyTrialSchema = Yup.object().shape({
  org_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  user_id: Yup.number().required(),
});

const listMyTrialsSchema = Yup.object().shape({
  org_id: Yup.number().optional(),
  trial_id: Yup.string().optional(),
  status: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  page: Yup.number().min(0).default(0),
  limit: Yup.number().min(1).max(100).default(20),
  sort_by: Yup.string().default("created_at"),
  sort_dir: Yup.string().oneOf(["asc", "desc"]).default("desc"),
});

// Add a new my-trial
export const adminAddMyTrial = async (data: any) => {
  try {
    await addMyTrialSchema.validate(data);
    const response = await apbApiClient.post("/manage/my-trials/add", data);
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to add my trial");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while adding my trial");
    }
  }
};

// Delete a my-trial by ID
export const adminDeleteMyTrial = async (
  orgId: number,
    trialId: number,
) => {
  try {
    // Compose the schema data for validation
    await deleteMyTrialSchema.validate({ org_id: orgId, trial_id: trialId });
    const response = await apbApiClient.delete(
      `/manage/my-trials/delete/${orgId}/${trialId}`,
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to delete my trial");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting my trial");
    }
  }
};

// List my-trials with filters and pagination
export const adminListMyTrials = async (params: {
  org_id?: number;
  trial_id?: string;
  status?: string[];
  tags?: string[];
  notes?: string;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
}) => {
  try {
    await listMyTrialsSchema.validate(params);

    // Convert array parameters for FastAPI
    const queryParams: any = { ...params };
    if (params.status && params.status.length > 0) {
      delete queryParams.status;
      queryParams["status[]"] = params.status;
    }
    if (params.tags && params.tags.length > 0) {
      delete queryParams.tags;
      queryParams["tags[]"] = params.tags;
    }

    const response = await apbApiClient.get("/manage/my-trials/list", {
      params: queryParams,
    });

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to fetch my trials");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while fetching my trials");
    }
  }
};