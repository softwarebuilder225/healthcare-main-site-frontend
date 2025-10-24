import * as Yup from "yup";
import { apbApiClient } from "../client";

// Schemas
const trialListSchema = Yup.object().shape({
  trial_id: Yup.string().optional(),
  status: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  page: Yup.number().min(0).default(0),
  limit: Yup.number().min(1).max(100).default(20),
  sort_by: Yup.string().default("updated_at"),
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

// API Functions

// List trials
export const getTrials = async (params: {
  trial_id?: string;
  status?: string[];
  tags?: string[];
  notes?: string;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
}) => {
  await trialListSchema.validate(params);
  const queryParams: any = { ...params };
  if (params.status && params.status.length > 0) {
    delete queryParams.status;
    queryParams["status[]"] = params.status;
  }
  if (params.tags && params.tags.length > 0) {
    delete queryParams.tags;
    queryParams["tags[]"] = params.tags;
  }
  const response = await apbApiClient.get("/my-trials/list", { params: queryParams });
  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to fetch trials");
  }
  return response.data?.data;
};

// Get trial detail
export const getTrialDetail = async (my_trials_id: number) => {
  await trialDetailSchema.validate({ my_trials_id });
  const response = await apbApiClient.get(`/my-trials/detail/${my_trials_id}`);
  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to fetch trial detail");
  }
  return response.data?.data;
};

// Edit trial
export const editTrial = async (
  my_trials_id: number,
  data: {
    org_id?: number;
    user_id?: number;
    trial_id?: string;
    my_trials_version_name?: string;
    status?: string;
    tags?: string[];
    notes?: string;
    trial_title?: string;
    conditions?: string[];
    background_scientific?: string;
    trial_rationale?: string;
    trial_constraints?: string;
    target_demographic?: Record<string, any>;
    primary_indication?: string;
    study_phase?: string;
    study_type?: string;
    intervention_model?: string;
    primary_purpose?: string;
    study_design?: Record<string, any>;
    // Add other EditMyTrialsForm fields as needed
  }
) => {
  // Ensure my_trials_id is included in the payload
  const payload = { my_trials_id, ...data };
  await editTrialSchema.validate(payload);
  const response = await apbApiClient.put(`/my-trials/edit/${my_trials_id}`, payload);
  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to edit trial");
  }
  return response.data?.data;
};

// Update trial (tags, status, notes)
export const updateTrial = async (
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
  const response = await apbApiClient.put(`/my-trials/update/${my_trials_id}`, payload);
  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to update trial");
  }
  return response.data?.data;
};

// Get team members
export const getTeamMembers = async (my_trials_id: number) => {
  await trialDetailSchema.validate({ my_trials_id });
  const response = await apbApiClient.get(`/my-trials/team/${my_trials_id}`);
  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to fetch team members");
  }
  return response.data?.data;
};

// Add team members
export const addTeamMembers = async (my_trials_id: number, team_members: any[]) => {
  await teamMembersSchema.validate({ my_trials_id, team_members });
  const response = await apbApiClient.post(`/my-trials/team/${my_trials_id}`, { my_trials_id, team_members });
  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to add team members");
  }
  return response.data?.data;
};

// Update team members
export const updateTeamMembers = async (my_trials_id: number, team_members: any[]) => {
  await teamMembersSchema.validate({ my_trials_id, team_members });
  const response = await apbApiClient.put(`/my-trials/team/${my_trials_id}`, { my_trials_id, team_members });
  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to update team members");
  }
  return response.data?.data;
};

// Delete team members
export const deleteTeamMembers = async (my_trials_id: number, user_ids: number[]) => {
  await deleteTeamMembersSchema.validate({ my_trials_id, user_ids });
  const response = await apbApiClient.delete(`/my-trials/team/${my_trials_id}`, {
    data: { my_trials_id, user_ids },
  });
  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to delete team members");
  }
  return response.data?.data;
};