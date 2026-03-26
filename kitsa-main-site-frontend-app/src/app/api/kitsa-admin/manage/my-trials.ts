import * as Yup from "yup";
import { apbApiClient } from "../../client";

export type AdminAddMyTrialRequest = {
  // Canonical backend fields
  trial_display_id?: string;
  trial_version?: string;

  // Optional MyTrial fields (backend supports these)
  trial_identifiers?: string[];
  trial_title?: string;
  official_title?: string;
  conditions?: string[];
  interventions?: string[];
  phase?: string;
  study_type?: string;
  primary_sponsors?: string[];
  all_sponsors?: string[];
  study_duration?: string;
  target_enrollment?: number;
  brief_summary?: string;
  detailed_description?: string;

  // Metadata
  tags?: string[];
  notes?: string;
};

export type PermissionComponent = {
  component_type: "trial" | "module" | "deliverable" | "section";
  component_id: number;
  access_level?: "view" | "member" | "admin" | "deny" | null;
  parent_id?: number | null;
};

// Schemas
export const addMyTrialSchema = Yup.object()
  .shape({
    // Canonical fields
    trial_display_id: Yup.string().required(),
    trial_version: Yup.string().required(),

    // Optional fields
    trial_identifiers: Yup.array().of(Yup.string()).optional(),
    trial_title: Yup.string().optional(),
    official_title: Yup.string().optional(),
    conditions: Yup.array().of(Yup.string()).optional(),
    interventions: Yup.array().of(Yup.string()).optional(),
    phase: Yup.string().optional(),
    study_type: Yup.string().optional(),
    primary_sponsors: Yup.array().of(Yup.string()).optional(),
    all_sponsors: Yup.array().of(Yup.string()).optional(),
    study_duration: Yup.string().optional(),
    target_enrollment: Yup.number().integer().min(1).optional(),
    brief_summary: Yup.string().optional(),
    detailed_description: Yup.string().optional(),
    tags: Yup.array().of(Yup.string()).optional(),
    notes: Yup.string().optional(),
  });

const deleteMyTrialSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
});

const listMyTrialsSchema = Yup.object().shape({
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
  trial_display_id: Yup.string().optional(),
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

const availableModulesSchema = Yup.object().shape({
  trial_id: Yup.number().optional(),
});

const availableDeliverablesSchema = Yup.object().shape({
  module_uq_id: Yup.string().optional(),
  module_id: Yup.number().optional(),
});

const availableSectionsSchema = Yup.object().shape({
  deliverable_uq_id: Yup.string().required(),
  deliverable_id: Yup.number().optional(),
});

const listModulesSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
});

const createModulesSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  modules: Yup.array().of(Yup.string().required()).min(1).required(),
});

const createDeliverablesSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  deliverables: Yup.array().of(Yup.string().required()).min(1).required(),
});

const listDeliverablesSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  module_id: Yup.number().optional(),
});

const deliverableDetailSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
});

const updateDeliverableSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  deliverable_name: Yup.string().min(1).max(255).optional(),
  deliverable_description: Yup.string().optional(),
  stage: Yup.string().optional(),
  category: Yup.string().optional(),
  status: Yup.string().optional(),
  notes: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  module_id: Yup.number().optional(),
});

const deleteDeliverableSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
});

const reorderDeliverablesSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  deliverable_ids: Yup.array().of(Yup.number().required()).min(1).required(),
});

const reorderSectionsSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  deliverable_id: Yup.number().required(),
  section_ids: Yup.array().of(Yup.number().required()).min(1).required(),
});

const createSectionsSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  deliverable_id: Yup.number().required(),
  sections: Yup.array().of(Yup.string().required()).min(1).required(),
});

const updateSectionSchema = Yup.object().shape({
  section_id: Yup.number().required(),
  section_name: Yup.string().min(1).max(255).optional(),
  section_description: Yup.string().optional(),
  status: Yup.string().optional(),
  notes: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
});

const deleteSectionSchema = Yup.object().shape({
  section_id: Yup.number().required(),
});

const availableWorkflowStagesSchema = Yup.object().shape({
  section_id: Yup.number().optional(),
});

const createWorkflowStageSchema = Yup.object().shape({
  section_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  deliverable_id: Yup.number().required(),
  workflow_id: Yup.number().required(),
});

const moduleDetailSchema = Yup.object().shape({
  module_id: Yup.number().required(),
});

const updateModuleSchema = Yup.object().shape({
  module_id: Yup.number().required(),
  module_name: Yup.string().min(1).max(255).optional(),
  module_description: Yup.string().optional(),
  status: Yup.string().optional(),
  notes: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
});

const deleteModuleSchema = Yup.object().shape({
  module_id: Yup.number().required(),
});

const listUsersSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
});

const addUserSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  target_user_id: Yup.number().required(),
  target_org_id: Yup.number().required(),
  role: Yup.string().optional(),
  is_owner: Yup.boolean().optional(),
});

const removeUserSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  target_user_id: Yup.number().required(),
  target_org_id: Yup.number().required(),
});

const createTeamSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  name: Yup.string().min(1).max(200).required(),
  description: Yup.string().optional(),
});

const listTeamsSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  include_members: Yup.boolean().optional(),
});

const teamDetailSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  team_id: Yup.number().required(),
});

const updateTeamSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  team_id: Yup.number().required(),
  name: Yup.string().min(1).max(200).optional(),
  description: Yup.string().optional(),
});

const deleteTeamSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  team_id: Yup.number().required(),
});

const addTeamMemberSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  team_id: Yup.number().required(),
  target_user_id: Yup.number().required(),
  target_org_id: Yup.number().required(),
});

const removeTeamMemberSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  team_id: Yup.number().required(),
  target_user_id: Yup.number().required(),
  target_org_id: Yup.number().required(),
});

const permissionsScopeSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  target_user_id: Yup.number().optional(),
  target_org_id: Yup.number().optional(),
  target_team_id: Yup.number().optional(),
});

const setPermissionsSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  components: Yup.array().min(1).required(),
  target_user_id: Yup.number().optional(),
  target_org_id: Yup.number().optional(),
  target_team_id: Yup.number().optional(),
});

const workflowStagesScopeSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
});

const workflowStageMemberAddSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  stage_id: Yup.number().required(),
  members: Yup.array()
    .of(
      Yup.object().shape({
        user_id: Yup.number().required(),
        org_id: Yup.number().required(),
      })
    )
    .min(1)
    .required(),
});

const workflowStageMemberRemoveSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  stage_id: Yup.number().required(),
  members: Yup.array()
    .of(
      Yup.object().shape({
        user_id: Yup.number().required(),
        org_id: Yup.number().required(),
      })
    )
    .min(1)
    .required(),
});

const trialComponentsSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
});

// Add a new my-trial
export const adminAddMyTrial = async (data: AdminAddMyTrialRequest) => {
  try {
    await addMyTrialSchema.validate(data);

    const payload = {
      trial_display_id: data.trial_display_id,
      trial_version: data.trial_version,
      trial_identifiers: data.trial_identifiers,
      trial_title: data.trial_title,
      official_title: data.official_title,
      conditions: data.conditions,
      interventions: data.interventions,
      phase: data.phase,
      study_type: data.study_type,
      primary_sponsors: data.primary_sponsors,
      all_sponsors: data.all_sponsors,
      study_duration: data.study_duration,
      target_enrollment: data.target_enrollment,
      brief_summary: data.brief_summary,
      detailed_description: data.detailed_description,
      tags: data.tags,
      notes: data.notes,
    };

    const response = await apbApiClient.post("/manage/my-trials/add", payload);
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
export const adminDeleteMyTrial = async (trialId: number) => {
  try {
    await deleteMyTrialSchema.validate({ trial_id: trialId });
    const response = await apbApiClient.delete(
      `/manage/my-trials/delete/${trialId}`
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
    status?: string;
    tags?: string[];
    notes?: string;
    trial_display_id?: string;
    trial_identifiers?: string[];
    trial_title?: string;
    official_title?: string;
    brief_title?: string;
    conditions?: string[];
    interventions?: string[];
    phase?: string;
    study_type?: string;
    primary_sponsors?: string[];
    all_sponsors?: string[];
    study_duration?: string;
    target_enrollment?: number;
    brief_summary?: string;
    detailed_description?: string;
  }
) => {
  const payload = { my_trials_id, ...data };
  await editTrialSchema.validate(payload);
  const response = await apbApiClient.put(
    `/manage/my-trials/edit/${my_trials_id}`,
    payload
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


//////////////////////////////////////
// Kitsa Admin Manage APIs
//////////////////////////////////////
// Get available modules (with is_added flag) for a trial
export const adminGetAvailableModules = async (trial_id?: number) => {
  await availableModulesSchema.validate({ trial_id });

  const response = await apbApiClient.get(
    "/manage/components/modules/available",
    {
      params: typeof trial_id === "number" ? { trial_id } : undefined,
    }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to fetch available modules"
    );
  }

  return response.data?.data;
};

// Get trial components dashboard (hierarchical structure)
export const adminGetTrialComponentsDashboard = async (trial_id: number) => {
  await trialComponentsSchema.validate({ trial_id });

  const response = await apbApiClient.get(
    "/manage/components/dashboard",
    {
      params: { trial_id },
    }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to fetch trial components"
    );
  }

  return response.data?.data;
};

// Get available deliverables (with is_added flag) for a module
export const adminGetAvailableDeliverables = async (
  module_uq_id?: string,
  module_id?: number
) => {
  await availableDeliverablesSchema.validate({ module_uq_id, module_id });

  const response = await apbApiClient.get(
    "/manage/components/deliverables/available",
    {
      params: {
        ...(module_uq_id !== undefined && { module_uq_id }),
        ...(typeof module_id === "number" && { module_id }),
      },
    }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to fetch available deliverables"
    );
  }

  return response.data?.data;
};

// Get available sections (with is_added flag) for a deliverable
export const adminGetAvailableSections = async (
  deliverable_uq_id: string,
  deliverable_id?: number
) => {
  await availableSectionsSchema.validate({ deliverable_uq_id, deliverable_id });

  const response = await apbApiClient.get(
    "/manage/components/sections/available",
    {
      params: {
        deliverable_uq_id,
        ...(typeof deliverable_id === "number" && { deliverable_id }),
      },
    }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to fetch available sections"
    );
  }

  return response.data?.data;
};

// List modules for a trial
export const adminGetModulesList = async (trial_id: number) => {
  await listModulesSchema.validate({ trial_id });

  const response = await apbApiClient.get(
    "/manage/components/modules/list",
    {
      params: { trial_id },
    }
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to list modules");
  }

  return response.data?.data;
};

// Create modules for a trial
export const adminCreateModules = async (
  trial_id: number,
  modules: string[]
) => {
  await createModulesSchema.validate({ trial_id, modules });

  const response = await apbApiClient.post(
    "/manage/components/modules/create",
    {
      trial_id,
      modules,
    }
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to create modules");
  }

  return response.data?.data;
};

// Create deliverables for a module
export const adminCreateDeliverables = async (
  trial_id: number,
  module_id: number,
  deliverables: string[]
) => {
  await createDeliverablesSchema.validate({ trial_id, module_id, deliverables });

  const response = await apbApiClient.post(
    "/manage/components/deliverables/create",
    {
      trial_id,
      module_id,
      deliverables,
    }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to create deliverables"
    );
  }

  return response.data?.data;
};

// List deliverables for a trial (optionally filtered by module)
export const adminListDeliverables = async (
  trial_id: number,
  module_id?: number
) => {
  await listDeliverablesSchema.validate({ trial_id, module_id });

  const response = await apbApiClient.get(
    "/manage/components/deliverables/list",
    {
      params: { trial_id, module_id },
    }
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to list deliverables");
  }

  return response.data?.data;
};

// Get deliverable detail
export const adminGetDeliverableDetail = async (deliverable_id: number) => {
  await deliverableDetailSchema.validate({ deliverable_id });

  const response = await apbApiClient.get(
    `/manage/components/deliverables/${deliverable_id}`
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to get deliverable detail"
    );
  }

  return response.data?.data;
};

// Update deliverable
export const adminUpdateDeliverable = async (
  deliverable_id: number,
  data: {
    deliverable_name?: string;
    deliverable_description?: string;
    stage?: string;
    category?: string;
    status?: string;
    notes?: string;
    tags?: string[];
    module_id?: number;
  }
) => {
  await updateDeliverableSchema.validate({ deliverable_id, ...data });

  const response = await apbApiClient.put(
    `/manage/components/deliverables/${deliverable_id}`,
    data
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to update deliverable"
    );
  }

  return response.data?.data;
};

// Delete deliverable
export const adminDeleteDeliverable = async (deliverable_id: number) => {
  await deleteDeliverableSchema.validate({ deliverable_id });

  const response = await apbApiClient.delete(
    `/manage/components/deliverables/${deliverable_id}`
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to delete deliverable"
    );
  }

  return response.data?.data;
};

// Reorder deliverables for a trial
export const adminReorderDeliverables = async (
  trial_id: number,
  deliverable_ids: number[]
) => {
  await reorderDeliverablesSchema.validate({ trial_id, deliverable_ids });

  const response = await apbApiClient.put(
    `/manage/components/deliverables/${trial_id}/reorder`,
    { trial_id, deliverable_ids }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to reorder deliverables"
    );
  }

  return response.data?.data;
};

// Reorder sections for a deliverable
export const adminReorderSections = async (
  trial_id: number,
  deliverable_id: number,
  section_ids: number[]
) => {
  await reorderSectionsSchema.validate({ trial_id, deliverable_id, section_ids });

  const response = await apbApiClient.put(
    `/manage/components/sections/${deliverable_id}/reorder`,
    { trial_id, deliverable_id, section_ids },
    { params: { trial_id } }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to reorder sections"
    );
  }

  return response.data?.data;
};

// Create sections for a deliverable
export const adminCreateSections = async (
  trial_id: number,
  module_id: number,
  deliverable_id: number,
  sections: string[]
) => {
  await createSectionsSchema.validate({
    trial_id,
    module_id,
    deliverable_id,
    sections,
  });

  const response = await apbApiClient.post(
    "/manage/components/sections/create",
    {
      trial_id,
      module_id,
      deliverable_id,
      sections,
    }
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to create sections");
  }

  return response.data?.data;
};

// Update section
export const adminUpdateSection = async (
  section_id: number,
  data: {
    section_name?: string;
    section_description?: string;
    status?: string;
    notes?: string;
    tags?: string[];
  }
) => {
  await updateSectionSchema.validate({ section_id, ...data });

  const response = await apbApiClient.put(
    `/manage/components/sections/${section_id}`,
    data
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to update section");
  }

  return response.data?.data;
};

// Delete section
export const adminDeleteSection = async (section_id: number) => {
  await deleteSectionSchema.validate({ section_id });

  const response = await apbApiClient.delete(
    `/manage/components/sections/${section_id}`
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to delete section");
  }

  return response.data?.data;
};

// Get available workflow stages (with is_added flag) for a section
export const adminGetAvailableWorkflowStages = async (section_id?: number) => {
  await availableWorkflowStagesSchema.validate({ section_id });

  const response = await apbApiClient.get(
    "/manage/components/workflow-stages/available",
    {
      params: typeof section_id === "number" ? { section_id } : undefined,
    }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to fetch available workflow stages"
    );
  }

  return response.data?.data;
};

// Create workflow stages for a section (adds all stages for the given workflow)
export const adminCreateWorkflowStage = async (
  section_id: number,
  trial_id: number,
  module_id: number,
  deliverable_id: number,
  workflow_id: number
) => {
  await createWorkflowStageSchema.validate({
    section_id,
    trial_id,
    module_id,
    deliverable_id,
    workflow_id,
  });

  const response = await apbApiClient.post(
    "/manage/components/workflow-stages/create",
    { section_id, trial_id, module_id, deliverable_id, workflow_id }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to create workflow stages"
    );
  }

  return response.data?.data;
};

// Get module detail
export const adminGetModuleDetail = async (module_id: number) => {
  await moduleDetailSchema.validate({ module_id });

  const response = await apbApiClient.get(
    `/manage/components/modules/${module_id}`
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to get module detail");
  }

  return response.data?.data;
};

// Update module
export const adminUpdateModule = async (
  module_id: number,
  data: {
    module_name?: string;
    module_description?: string;
    status?: string;
    notes?: string;
    tags?: string[];
  }
) => {
  await updateModuleSchema.validate({ module_id, ...data });

  const response = await apbApiClient.put(
    `/manage/components/modules/${module_id}`,
    data
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to update module");
  }

  return response.data?.data;
};

// Delete module
export const adminDeleteModule = async (module_id: number) => {
  await deleteModuleSchema.validate({ module_id });

  const response = await apbApiClient.delete(
    `/manage/components/modules/${module_id}`
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to delete module");
  }

  return response.data?.data;
};

// List all users granted access to a trial
export const adminListTrialUsers = async (trial_id: number) => {
  await listUsersSchema.validate({ trial_id });

  const response = await apbApiClient.get("/manage/access/users/list", {
    params: { trial_id },
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to list trial users");
  }

  return response.data?.data;
};

// Grant a user access to a trial
export const adminAddTrialUser = async (
  trial_id: number,
  target_user_id: number,
  target_org_id: number,
  options?: { role?: string; is_owner?: boolean }
) => {
  await addUserSchema.validate({ trial_id, target_user_id, target_org_id, ...options });

  const response = await apbApiClient.post("/manage/access/users/add", {
    trial_id,
    target_user_id,
    target_org_id,
    role: options?.role,
    is_owner: options?.is_owner ?? false,
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to add trial user");
  }

  return response.data?.data;
};

// Revoke a user's access to a trial (soft delete)
export const adminRemoveTrialUser = async (
  trial_id: number,
  target_user_id: number,
  target_org_id: number
) => {
  await removeUserSchema.validate({ trial_id, target_user_id, target_org_id });

  const response = await apbApiClient.delete("/manage/access/users/remove", {
    data: { trial_id, target_user_id, target_org_id },
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to remove trial user");
  }

  return response.data?.data;
};

// Create a new team for a trial
export const adminCreateTeam = async (
  trial_id: number,
  name: string,
  description?: string
) => {
  await createTeamSchema.validate({ trial_id, name, description });

  const response = await apbApiClient.post("/manage/access/teams/create", {
    trial_id,
    name,
    description,
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to create team");
  }

  return response.data?.data;
};

// List all teams for a trial
export const adminListTeams = async (trial_id: number, include_members?: boolean) => {
  await listTeamsSchema.validate({ trial_id, include_members });

  const response = await apbApiClient.get("/manage/access/teams/list", {
    params: { trial_id, ...(include_members !== undefined && { include_members }) },
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to list teams");
  }

  return response.data?.data;
};

// Get a team with its full member list
export const adminGetTeam = async (team_id: number, trial_id: number) => {
  await teamDetailSchema.validate({ trial_id, team_id });

  const response = await apbApiClient.get(`/manage/access/teams/${team_id}`, {
    params: { trial_id },
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to get team");
  }

  return response.data?.data;
};

// Update a team's name and/or description
export const adminUpdateTeam = async (
  team_id: number,
  trial_id: number,
  data: { name?: string; description?: string }
) => {
  await updateTeamSchema.validate({ trial_id, team_id, ...data });

  const response = await apbApiClient.put(`/manage/access/teams/${team_id}`, {
    trial_id,
    team_id,
    ...data,
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to update team");
  }

  return response.data?.data;
};

// Delete a team (soft-delete)
export const adminDeleteTeam = async (team_id: number, trial_id: number) => {
  await deleteTeamSchema.validate({ trial_id, team_id });

  const response = await apbApiClient.delete(
    `/manage/access/teams/${team_id}?trial_id=${trial_id}`
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to delete team");
  }

  return response.data?.data;
};

// Add a user to a team
export const adminAddTeamMember = async (
  team_id: number,
  trial_id: number,
  target_user_id: number,
  target_org_id: number
) => {
  await addTeamMemberSchema.validate({ trial_id, team_id, target_user_id, target_org_id });

  const response = await apbApiClient.post(
    `/manage/access/teams/${team_id}/members/add`,
    { trial_id, team_id, target_user_id, target_org_id }
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to add team member");
  }

  return response.data?.data;
};

// Remove a user from a team (soft delete)
export const adminRemoveTeamMember = async (
  team_id: number,
  trial_id: number,
  target_user_id: number,
  target_org_id: number
) => {
  await removeTeamMemberSchema.validate({ trial_id, team_id, target_user_id, target_org_id });

  const response = await apbApiClient.delete(
    `/manage/access/teams/${team_id}/members/remove`,
    { data: { trial_id, team_id, target_user_id, target_org_id } }
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to remove team member");
  }

  return response.data?.data;
};

// Get the full permissions-by-scope hierarchy for a user or team
export const adminGetPermissionsScope = async (
  trial_id: number,
  options?: { target_user_id?: number; target_org_id?: number; target_team_id?: number }
) => {
  await permissionsScopeSchema.validate({ trial_id, ...options });

  const response = await apbApiClient.get("/manage/access/permissions/scope", {
    params: { trial_id, ...options },
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to get permissions scope");
  }

  return response.data?.data;
};

// Batch-update permissions for a user or team across the full scope hierarchy
export const adminSetPermissions = async (
  trial_id: number,
  components: PermissionComponent[],
  options?: { target_user_id?: number; target_org_id?: number; target_team_id?: number }
) => {
  await setPermissionsSchema.validate({ trial_id, components, ...options });

  const response = await apbApiClient.post("/manage/access/permissions/set", {
    trial_id,
    components,
    ...options,
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to set permissions");
  }

  return response.data?.data;
};

// Get all workflow stages for a trial with full hierarchy context and assigned members
export const adminGetWorkflowStagesScope = async (trial_id: number) => {
  await workflowStagesScopeSchema.validate({ trial_id });

  const response = await apbApiClient.get("/manage/access/workflows/stages", {
    params: { trial_id },
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to get workflow stages scope");
  }

  return response.data?.data;
};

// Assign one or more members to a workflow stage
export const adminAddWorkflowStageMember = async (
  stage_id: number,
  trial_id: number,
  members: { user_id: number; org_id: number }[]
) => {
  await workflowStageMemberAddSchema.validate({ trial_id, stage_id, members });

  const response = await apbApiClient.post(
    `/manage/access/workflows/stages/${stage_id}/members/add`,
    { trial_id, stage_id, members }
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to add workflow stage members");
  }

  return response.data?.data;
};

// Remove one or more members from a workflow stage (soft delete)
export const adminRemoveWorkflowStageMember = async (
  stage_id: number,
  trial_id: number,
  members: { user_id: number; org_id: number }[]
) => {
  await workflowStageMemberRemoveSchema.validate({ trial_id, stage_id, members });

  const response = await apbApiClient.delete(
    `/manage/access/workflows/stages/${stage_id}/members/remove`,
    { data: { trial_id, stage_id, members } }
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to remove workflow stage members");
  }

  return response.data?.data;
};

//////////////////////////////////////
// General Manage APIs
//////////////////////////////////////
// Get available modules (with is_added flag) for a trial
export const getAvailableModules = async (trial_id?: number) => {
  await availableModulesSchema.validate({ trial_id });

  const response = await apbApiClient.get(
    "/my-trials/components/modules/available",
    {
      params: typeof trial_id === "number" ? { trial_id } : undefined,
    }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to fetch available modules"
    );
  }

  return response.data?.data;
};

// Get trial components dashboard (hierarchical structure)
export const getTrialComponentsDashboard = async (trial_id: number) => {
  await trialComponentsSchema.validate({ trial_id });

  const response = await apbApiClient.get("/my-trials/components/dashboard", {
    params: { trial_id },
  });

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to fetch trial components"
    );
  }

  return response.data?.data;
};

// Get available deliverables (with is_added flag) for a module
export const getAvailableDeliverables = async (
  module_uq_id?: string,
  module_id?: number
) => {
  await availableDeliverablesSchema.validate({ module_uq_id, module_id });

  const response = await apbApiClient.get(
    "/my-trials/components/deliverables/available",
    {
      params: {
        ...(module_uq_id !== undefined && { module_uq_id }),
        ...(typeof module_id === "number" && { module_id }),
      },
    }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to fetch available deliverables"
    );
  }

  return response.data?.data;
};

// Get available sections (with is_added flag) for a deliverable
export const getAvailableSections = async (
  deliverable_uq_id: string,
  deliverable_id?: number
) => {
  await availableSectionsSchema.validate({ deliverable_uq_id, deliverable_id });

  const response = await apbApiClient.get(
    "/my-trials/components/sections/available",
    {
      params: {
        deliverable_uq_id,
        ...(typeof deliverable_id === "number" && { deliverable_id }),
      },
    }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to fetch available sections"
    );
  }

  return response.data?.data;
};

// List modules for a trial
export const getModulesList = async (trial_id: number) => {
  await listModulesSchema.validate({ trial_id });

  const response = await apbApiClient.get("/my-trials/components/modules/list", {
    params: { trial_id },
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to list modules");
  }

  return response.data?.data;
};

// Create modules for a trial
export const createModules = async (
  trial_id: number,
  modules: string[]
) => {
  await createModulesSchema.validate({ trial_id, modules });

  const response = await apbApiClient.post(
    "/my-trials/components/modules/create",
    {
      trial_id,
      modules,
    }
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to create modules");
  }

  return response.data?.data;
};

// Create deliverables for a module
export const createDeliverables = async (
  trial_id: number,
  module_id: number,
  deliverables: string[]
) => {
  await createDeliverablesSchema.validate({ trial_id, module_id, deliverables });

  const response = await apbApiClient.post(
    "/my-trials/components/deliverables/create",
    {
      trial_id,
      module_id,
      deliverables,
    }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to create deliverables"
    );
  }

  return response.data?.data;
};

// List deliverables for a trial (optionally filtered by module)
export const listDeliverables = async (
  trial_id: number,
  module_id?: number
) => {
  await listDeliverablesSchema.validate({ trial_id, module_id });

  const response = await apbApiClient.get(
    "/my-trials/components/deliverables/list",
    {
      params: { trial_id, module_id },
    }
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to list deliverables");
  }

  return response.data?.data;
};

// Get deliverable detail
export const getDeliverableDetail = async (deliverable_id: number) => {
  await deliverableDetailSchema.validate({ deliverable_id });

  const response = await apbApiClient.get(
    `/my-trials/components/deliverables/${deliverable_id}`
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to get deliverable detail"
    );
  }

  return response.data?.data;
};

// Update deliverable
export const updateDeliverable = async (
  deliverable_id: number,
  data: {
    deliverable_name?: string;
    deliverable_description?: string;
    stage?: string;
    category?: string;
    status?: string;
    notes?: string;
    tags?: string[];
    module_id?: number;
  }
) => {
  await updateDeliverableSchema.validate({ deliverable_id, ...data });

  const response = await apbApiClient.put(
    `/my-trials/components/deliverables/${deliverable_id}`,
    data
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to update deliverable"
    );
  }

  return response.data?.data;
};

// Delete deliverable
export const deleteDeliverable = async (deliverable_id: number) => {
  await deleteDeliverableSchema.validate({ deliverable_id });

  const response = await apbApiClient.delete(
    `/my-trials/components/deliverables/${deliverable_id}`
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to delete deliverable"
    );
  }

  return response.data?.data;
};

// Reorder deliverables for a trial
export const reorderDeliverables = async (
  trial_id: number,
  deliverable_ids: number[]
) => {
  await reorderDeliverablesSchema.validate({ trial_id, deliverable_ids });

  const response = await apbApiClient.put(
    `/my-trials/components/deliverables/${trial_id}/reorder`,
    { trial_id, deliverable_ids }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to reorder deliverables"
    );
  }

  return response.data?.data;
};

// Reorder sections for a deliverable
export const reorderSections = async (
  trial_id: number,
  deliverable_id: number,
  section_ids: number[]
) => {
  await reorderSectionsSchema.validate({ trial_id, deliverable_id, section_ids });

  const response = await apbApiClient.put(
    `/my-trials/components/sections/${deliverable_id}/reorder`,
    { trial_id, deliverable_id, section_ids },
    { params: { trial_id } }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to reorder sections"
    );
  }

  return response.data?.data;
};

// Create sections for a deliverable
export const createSections = async (
  trial_id: number,
  module_id: number,
  deliverable_id: number,
  sections: string[]
) => {
  await createSectionsSchema.validate({
    trial_id,
    module_id,
    deliverable_id,
    sections,
  });

  const response = await apbApiClient.post(
    "/my-trials/components/sections/create",
    {
      trial_id,
      module_id,
      deliverable_id,
      sections,
    }
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to create sections");
  }

  return response.data?.data;
};

// Update section
export const updateSection = async (
  section_id: number,
  data: {
    section_name?: string;
    section_description?: string;
    status?: string;
    notes?: string;
    tags?: string[];
  }
) => {
  await updateSectionSchema.validate({ section_id, ...data });

  const response = await apbApiClient.put(
    `/my-trials/components/sections/${section_id}`,
    data
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to update section");
  }

  return response.data?.data;
};

// Delete section
export const deleteSection = async (section_id: number) => {
  await deleteSectionSchema.validate({ section_id });

  const response = await apbApiClient.delete(
    `/my-trials/components/sections/${section_id}`
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to delete section");
  }

  return response.data?.data;
};

// Get available workflow stages (with is_added flag) for a section
export const getAvailableWorkflowStages = async (section_id?: number) => {
  await availableWorkflowStagesSchema.validate({ section_id });

  const response = await apbApiClient.get(
    "/my-trials/components/workflow-stages/available",
    {
      params: typeof section_id === "number" ? { section_id } : undefined,
    }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to fetch available workflow stages"
    );
  }

  return response.data?.data;
};

// Create workflow stages for a section (adds all stages for the given workflow)
export const createWorkflowStage = async (
  section_id: number,
  trial_id: number,
  module_id: number,
  deliverable_id: number,
  workflow_id: number
) => {
  await createWorkflowStageSchema.validate({
    section_id,
    trial_id,
    module_id,
    deliverable_id,
    workflow_id,
  });

  const response = await apbApiClient.post(
    "/my-trials/components/workflow-stages/create",
    { section_id, trial_id, module_id, deliverable_id, workflow_id }
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to create workflow stages"
    );
  }

  return response.data?.data;
};

// Get module detail
export const getModuleDetail = async (module_id: number) => {
  await moduleDetailSchema.validate({ module_id });

  const response = await apbApiClient.get(
    `/my-trials/components/modules/${module_id}`
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to get module detail");
  }

  return response.data?.data;
};

// Update module
export const updateModule = async (
  module_id: number,
  data: {
    module_name?: string;
    module_description?: string;
    status?: string;
    notes?: string;
    tags?: string[];
  }
) => {
  await updateModuleSchema.validate({ module_id, ...data });

  const response = await apbApiClient.put(
    `/my-trials/components/modules/${module_id}`,
    data
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to update module");
  }

  return response.data?.data;
};

// Delete module
export const deleteModule = async (module_id: number) => {
  await deleteModuleSchema.validate({ module_id });

  const response = await apbApiClient.delete(
    `/my-trials/components/modules/${module_id}`
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to delete module");
  }

  return response.data?.data;
};

// List all users granted access to a trial
export const listTrialUsers = async (trial_id: number) => {
  await listUsersSchema.validate({ trial_id });

  const response = await apbApiClient.get("/my-trials/access/users/list", {
    params: { trial_id },
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to list trial users");
  }

  return response.data?.data;
};

// Grant a user access to a trial
export const addTrialUser = async (
  trial_id: number,
  target_user_id: number,
  target_org_id: number,
  options?: { role?: string; is_owner?: boolean }
) => {
  await addUserSchema.validate({ trial_id, target_user_id, target_org_id, ...options });

  const response = await apbApiClient.post("/my-trials/access/users/add", {
    trial_id,
    target_user_id,
    target_org_id,
    role: options?.role,
    is_owner: options?.is_owner ?? false,
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to add trial user");
  }

  return response.data?.data;
};

// Revoke a user's access to a trial (soft delete)
export const removeTrialUser = async (
  trial_id: number,
  target_user_id: number,
  target_org_id: number
) => {
  await removeUserSchema.validate({ trial_id, target_user_id, target_org_id });

  const response = await apbApiClient.delete("/my-trials/access/users/remove", {
    data: { trial_id, target_user_id, target_org_id },
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to remove trial user");
  }

  return response.data?.data;
};

// Create a new team for a trial
export const createTeam = async (
  trial_id: number,
  name: string,
  description?: string
) => {
  await createTeamSchema.validate({ trial_id, name, description });

  const response = await apbApiClient.post("/my-trials/access/teams/create", {
    trial_id,
    name,
    description,
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to create team");
  }

  return response.data?.data;
};

// List all teams for a trial
export const listTeams = async (trial_id: number, include_members?: boolean) => {
  await listTeamsSchema.validate({ trial_id, include_members });

  const response = await apbApiClient.get("/my-trials/access/teams/list", {
    params: { trial_id, ...(include_members !== undefined && { include_members }) },
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to list teams");
  }

  return response.data?.data;
};

// Get a team with its full member list
export const getTeam = async (team_id: number, trial_id: number) => {
  await teamDetailSchema.validate({ trial_id, team_id });

  const response = await apbApiClient.get(`/my-trials/access/teams/${team_id}`, {
    params: { trial_id },
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to get team");
  }

  return response.data?.data;
};

// Update a team's name and/or description
export const updateTeam = async (
  team_id: number,
  trial_id: number,
  data: { name?: string; description?: string }
) => {
  await updateTeamSchema.validate({ trial_id, team_id, ...data });

  const response = await apbApiClient.put(`/my-trials/access/teams/${team_id}`, {
    trial_id,
    ...data,
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to update team");
  }

  return response.data?.data;
};

// Delete a team (soft-delete)
export const deleteTeam = async (team_id: number, trial_id: number) => {
  await deleteTeamSchema.validate({ trial_id, team_id });

  const response = await apbApiClient.delete(
    `/my-trials/access/teams/${team_id}?trial_id=${trial_id}`
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to delete team");
  }

  return response.data?.data;
};

// Add a user to a team
export const addTeamMember = async (
  team_id: number,
  trial_id: number,
  target_user_id: number,
  target_org_id: number
) => {
  await addTeamMemberSchema.validate({ trial_id, team_id, target_user_id, target_org_id });

  const response = await apbApiClient.post(
    `/my-trials/access/teams/${team_id}/members/add`,
    { trial_id, team_id, target_user_id, target_org_id }
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to add team member");
  }

  return response.data?.data;
};

// Remove a user from a team (soft delete)
export const removeTeamMember = async (
  team_id: number,
  trial_id: number,
  target_user_id: number,
  target_org_id: number
) => {
  await removeTeamMemberSchema.validate({ trial_id, team_id, target_user_id, target_org_id });

  const response = await apbApiClient.delete(
    `/my-trials/access/teams/${team_id}/members/remove`,
    { data: { trial_id, team_id, target_user_id, target_org_id } }
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to remove team member");
  }

  return response.data?.data;
};

// Get the full permissions-by-scope hierarchy for a user or team
export const getPermissionsScope = async (
  trial_id: number,
  options?: { target_user_id?: number; target_org_id?: number; target_team_id?: number }
) => {
  await permissionsScopeSchema.validate({ trial_id, ...options });

  const response = await apbApiClient.get("/my-trials/access/permissions/scope", {
    params: { trial_id, ...options },
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to get permissions scope");
  }

  return response.data?.data;
};

// Batch-update permissions for a user or team across the full scope hierarchy
export const setPermissions = async (
  trial_id: number,
  components: PermissionComponent[],
  options?: { target_user_id?: number; target_org_id?: number; target_team_id?: number }
) => {
  await setPermissionsSchema.validate({ trial_id, components, ...options });

  const response = await apbApiClient.post("/my-trials/access/permissions/set", {
    trial_id,
    components,
    ...options,
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to set permissions");
  }

  return response.data?.data;
};

// Get all workflow stages for a trial with full hierarchy context and assigned members
export const getWorkflowStagesScope = async (trial_id: number) => {
  await workflowStagesScopeSchema.validate({ trial_id });

  const response = await apbApiClient.get("/my-trials/access/workflows/stages", {
    params: { trial_id },
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to get workflow stages scope");
  }

  return response.data?.data;
};

// Assign one or more members to a workflow stage
export const addWorkflowStageMember = async (
  stage_id: number,
  trial_id: number,
  members: { user_id: number; org_id: number }[]
) => {
  await workflowStageMemberAddSchema.validate({ trial_id, stage_id, members });

  const response = await apbApiClient.post(
    `/my-trials/access/workflows/stages/${stage_id}/members/add`,
    { trial_id, stage_id, members }
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to add workflow stage members");
  }

  return response.data?.data;
};

// Remove one or more members from a workflow stage (soft delete)
export const removeWorkflowStageMember = async (
  stage_id: number,
  trial_id: number,
  members: { user_id: number; org_id: number }[]
) => {
  await workflowStageMemberRemoveSchema.validate({ trial_id, stage_id, members });

  const response = await apbApiClient.delete(
    `/my-trials/access/workflows/stages/${stage_id}/members/remove`,
    { data: { trial_id, stage_id, members } }
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to remove workflow stage members");
  }

  return response.data?.data;
};

