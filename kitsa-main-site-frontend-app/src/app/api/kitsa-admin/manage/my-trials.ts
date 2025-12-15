import * as Yup from "yup";
import { apbApiClient } from "../../client";

// Schemas
const addMyTrialSchema = Yup.object().shape({
  org_id: Yup.number().required(),
  trial_id: Yup.string().required(),
  my_trials_version_name: Yup.string().required(),

  // Optional basic fields
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),

  // Optional MyTrialsInfo fields (only these 3 are supported)
  trial_title: Yup.string().optional(),
  conditions: Yup.array().of(Yup.string()).optional(),
  trial_info: Yup.string().optional(),
});

const deleteMyTrialSchema = Yup.object().shape({
  org_id: Yup.number().required(),
  trial_id: Yup.number().required(),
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

const trialDetailSchema = Yup.object().shape({
  my_trials_id: Yup.number().required(),
});

const editTrialSchema = Yup.object().shape({
  my_trials_id: Yup.number().required(),
  // Add other fields as needed for EditMyTrialsForm
});

const updateTrialSchema = Yup.object().shape({
  my_trials_id: Yup.number().required(),
  tags: Yup.array().of(Yup.string()).optional(),
  status: Yup.string().optional(),
  notes: Yup.string().optional(),
});

const teamMembersSchema = Yup.object().shape({
  my_trials_id: Yup.number().required(),
  team_members: Yup.array()
    .of(
      Yup.object().shape({
        user_id: Yup.number().required(),
        role: Yup.string().required(),
        can_edit: Yup.boolean().required(),
        can_manage_team: Yup.boolean().required(),
      })
    )
    .required(),
});

const deleteTeamMembersSchema = Yup.object().shape({
  my_trials_id: Yup.number().required(),
  user_ids: Yup.array().of(Yup.number().required()).required(),
});

// Add a new my-trial
export const adminAddMyTrial = async (data: {
  org_id: number;
  trial_id: string;
  my_trials_version_name: string;
  tags?: string[];
  notes?: string;
  trial_title?: string;
  conditions?: string[];
  trial_info?: string;
}) => {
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
export const adminDeleteMyTrial = async (orgId: number, trialId: number) => {
  try {
    await deleteMyTrialSchema.validate({ org_id: orgId, trial_id: trialId });
    const response = await apbApiClient.delete(
      `/manage/my-trials/delete/${orgId}/${trialId}`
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

// Get trial detail
export const adminGetTrialDetail = async (my_trials_id: number) => {
  await trialDetailSchema.validate({ my_trials_id });
  const response = await apbApiClient.get(
    `/manage/my-trials/detail/${my_trials_id}`
  );
  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to fetch trial detail");
  }
  return response.data?.data;
};

// Edit trial
export const adminEditTrial = async (
  my_trials_id: number,
  data: {
    trial_id?: string;
    my_trials_version_name?: string;
    status?: string;
    tags?: string[];
    notes?: string;
    // MyTrialsInfo fields (only these 3 are supported by backend)
    trial_title?: string;
    conditions?: string[];
    trial_info?: string;
  }
) => {
  await editTrialSchema.validate({ my_trials_id, ...data });
  const response = await apbApiClient.put(
    `/manage/my-trials/edit/${my_trials_id}`,
    data
  );
  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to edit trial");
  }
  return response.data?.data;
};

// Update trial (tags, status, notes)
export const adminUpdateTrial = async (
  my_trials_id: number,
  data: {
    org_id?: number;
    user_id?: number;
    tags?: string[];
    status?: string;
    notes?: string;
  }
) => {
  // Ensure my_trials_id is included in the payload
  const payload = { my_trials_id, ...data };
  await updateTrialSchema.validate(payload);
  const response = await apbApiClient.put(
    `/manage/my-trials/update/${my_trials_id}`,
    payload
  );
  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to update trial");
  }
  return response.data?.data;
};

export const adminGetTeamMembers = async (
  org_id: number,
  my_trials_id: number
) => {
  await trialDetailSchema.validate({ my_trials_id });
  const response = await apbApiClient.get(
    `/manage/my-trials/team/${org_id}/${my_trials_id}`
  );
  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to fetch team members");
  }
  return response.data?.data;
};

// Add team members
export const adminAddTeamMembers = async (
  org_id: number,
  my_trials_id: number,
  team_members: any[]
) => {
  await teamMembersSchema.validate({ my_trials_id, team_members });
  const response = await apbApiClient.post(
    `/manage/my-trials/team/${org_id}/${my_trials_id}/add`,
    { my_trials_id, team_members }
  );
  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to add team members");
  }
  return response.data?.data;
};

// Update team members
export const adminUpdateTeamMembers = async (
  org_id: number,
  my_trials_id: number,
  team_members: any[]
) => {
  await teamMembersSchema.validate({ my_trials_id, team_members });
  const response = await apbApiClient.put(
    `/manage/my-trials/team/${org_id}/${my_trials_id}/update`,
    {
      my_trials_id,
      team_members,
    }
  );
  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to update team members");
  }
  return response.data?.data;
};

// Delete team members
export const adminDeleteTeamMembers = async (
  org_id: number,
  my_trials_id: number,
  user_ids: number[]
) => {
  await deleteTeamMembersSchema.validate({ my_trials_id, user_ids });
  const response = await apbApiClient.put(
    `/manage/my-trials/team/${org_id}/${my_trials_id}/delete`,
    {
      my_trials_id,
      user_ids,
    }
  );
  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to delete team members");
  }
  return response.data?.data;
};
