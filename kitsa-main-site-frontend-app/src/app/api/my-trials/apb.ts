import * as Yup from "yup";
import { apbApiClient } from "../client";
import { handleApiResponse } from "@/app/api/util";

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
      }),
    )
    .required(),
});

const deleteTeamMembersSchema = Yup.object().shape({
  my_trials_id: Yup.number().required(),
  user_ids: Yup.array().of(Yup.number().required()).required(),
});

// NEW: schemas for the deliverables & sections APIs
const trialDeliverablesSchema = Yup.object().shape({
  my_trials_id: Yup.number().required(),
});

const updateTrialDeliverablesSchema = Yup.object().shape({
  my_trials_id: Yup.number().required(),
  deliverable_uq_ids: Yup.array().of(Yup.string().required()).required(),
});

const sectionIdSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
});

const sectionDetailIdSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
});

// Add (or update) schema if missing
const editSectionSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
  title: Yup.string().optional(),
  status: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  additional_background: Yup.string().optional(),
});

const deleteSectionSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
});

const updateSectionMembersSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
  stage_updates: Yup.array()
    .of(
      Yup.object().shape({
        stage_id: Yup.number().required(),
        member_ids: Yup.array().of(Yup.number().required()).required(),
      }),
    )
    .required(),
});

const updateWorkflowStageInstanceSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
  workflow_stage_id: Yup.number().required(),
  is_editable: Yup.boolean().required(),
});

const availableDeliverablesSchema = Yup.object().shape({
  my_trials_id: Yup.number().required(),
});

const reorderDeliverablesSchema = Yup.object().shape({
  my_trials_id: Yup.number().required(),
  deliverable_ids: Yup.array().of(Yup.number().required()).required(),
});

const trialContextListSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
});

const updateTrialContextsSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  trial_contexts: Yup.array()
    .of(
      Yup.object().shape({
        context_type: Yup.string().optional(),
        trial_info: Yup.string().required(),
        source: Yup.string().optional(),
        notes: Yup.string().optional(),
        tags: Yup.array().of(Yup.string()).optional(),
      }),
    )
    .required(),
});

/** Mounted alongside other `/my-trials/components/*` admin component routes. */
const MY_TRIALS_COMPONENTS_BASE = "/my-trials/components";

const createDeliverableContextSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  deliverable_id: Yup.number().required(),
  info_type: Yup.string().required(),
  info_content: Yup.string().optional(),
  info_metadata: Yup.mixed().optional(),
  notes: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
});

const listDeliverableContextSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
});

const updateDeliverableContextSchema = Yup.object().shape({
  context_id: Yup.number().required(),
  info_type: Yup.string().optional(),
  info_content: Yup.string().optional(),
  info_metadata: Yup.mixed().optional(),
  notes: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
});

const deleteDeliverableContextSchema = Yup.object().shape({
  context_id: Yup.number().required(),
});

const createSectionContextSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
  info_type: Yup.string().required(),
  info_content: Yup.string().optional(),
  info_metadata: Yup.mixed().optional(),
});

const listSectionContextSchema = Yup.object().shape({
  section_id: Yup.number().required(),
});

const updateSectionContextSchema = Yup.object().shape({
  context_id: Yup.number().required(),
  info_type: Yup.string().optional(),
  info_content: Yup.string().optional(),
  info_metadata: Yup.mixed().optional(),
});

const deleteSectionContextSchema = Yup.object().shape({
  context_id: Yup.number().required(),
});

// NEW: schema to add a Data Hub item (multipart upload)
const addDataHubItemSchema = Yup.object().shape({
  my_trials_id: Yup.number().required(),
  source_id_hash: Yup.string().required(),
  source_content_hash: Yup.string().required(),
  upload_file: Yup.mixed().required(), // require file
  mime_type: Yup.string().optional(),
  content: Yup.string().optional(),
  summary: Yup.string().optional(),
  title: Yup.string().optional(),
  file_name: Yup.string().optional(),
  file_type: Yup.string().optional(),
  file_size_bytes: Yup.number().optional(),
  category: Yup.string().optional(),
  source: Yup.string().optional(),
  additional_metadata: Yup.object().optional(),
  notes: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  associated_deliverable_ids: Yup.array().of(Yup.number()).optional(),
  associated_module_ids: Yup.array().of(Yup.number()).optional(),
  associated_trial_ids: Yup.array().of(Yup.number()).optional(),
});

// List Data Hub items schema (caller uses 1-based page; API uses 0-based page + limit)
const listDataHubItemsSchema = Yup.object().shape({
  my_trials_id: Yup.number().required(),
  category: Yup.string().optional(),
  source: Yup.string().optional(),
  file_type: Yup.string().optional(),
  search: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  associated_deliverable_id: Yup.number().optional(),
  associated_module_id: Yup.number().optional(),
  associated_trial_id: Yup.number().optional(),
  page: Yup.number().min(1).optional(),
  limit: Yup.number().min(1).max(200).optional(),
});

/** Normalized Data Hub list payload (API returns `pagination` with total_count, 0-based page, limit). */
export type ListDataHubItemsResult = Record<string, unknown> & {
  items?: unknown[];
  org_id?: number;
  my_trials_id?: number;
  total_items: number;
  total: number;
  pagination?: Record<string, unknown>;
};

/** Normalize list response: backend returns `pagination` ({ total_count, page, limit, ... }). */
function normalizeDataHubListResponse(
  data: unknown,
): ListDataHubItemsResult | undefined {
  if (!data || typeof data !== "object") return undefined;
  const d = data as Record<string, unknown>;
  const p = d.pagination as Record<string, unknown> | undefined;
  const total =
    (typeof p?.total_count === "number" ? p.total_count : undefined) ??
    (typeof p?.total_items === "number" ? p.total_items : undefined) ??
    (typeof d.total_items === "number" ? d.total_items : undefined) ??
    (typeof d.total === "number" ? d.total : undefined) ??
    0;
  return {
    ...d,
    total_items: total,
    total,
    pagination: p,
  };
}

// NEW: schema to update a Data Hub item
const updateDataHubItemSchema = Yup.object().shape({
  content: Yup.string().optional(),
  summary: Yup.string().optional(),
  title: Yup.string().optional(),
  file_name: Yup.string().optional(),
  file_type: Yup.string().optional(),
  file_size_bytes: Yup.number().optional(),
  category: Yup.string().optional(),
  source: Yup.string().optional(),
  additional_metadata: Yup.object().optional(),
  notes: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  associated_deliverable_ids: Yup.array().of(Yup.number()).optional(),
  // optional new file to replace existing
  upload_file: Yup.mixed().optional(),
  mime_type: Yup.string().optional(),
});

// Schema: PATCH metadata for a Data Hub item
const patchDataHubItemSchema = Yup.object().shape({
  id: Yup.number().required(),
  notes: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  associated_deliverable_ids: Yup.array().of(Yup.number()).optional(),
  associated_module_ids: Yup.array().of(Yup.number()).optional(),
  associated_trial_ids: Yup.array().of(Yup.number()).optional(),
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
  const response = await apbApiClient.get("/my-trials/list", {
    params: queryParams,
  });
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to fetch trials",
  })?.data;
};

// Get trial detail
export const getTrialDetail = async (my_trials_id: number) => {
  await trialDetailSchema.validate({ my_trials_id });
  const response = await apbApiClient.get(`/my-trials/detail/${my_trials_id}`);
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to fetch trial detail",
  })?.data;
};

// Edit trial
export const editTrial = async (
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
  },
) => {
  await editTrialSchema.validate({ my_trials_id, ...data });
  const response = await apbApiClient.put(
    `/my-trials/edit/${my_trials_id}`,
    data,
  );
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to edit trial",
  })?.data;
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
  },
) => {
  // Ensure my_trials_id is included in the payload
  const payload = { my_trials_id, ...data };
  await updateTrialSchema.validate(payload);
  const response = await apbApiClient.put(
    `/my-trials/update/${my_trials_id}`,
    payload,
  );
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to update trial",
  })?.data;
};

// Get team members
export const getTeamMembers = async (my_trials_id: number) => {
  await trialDetailSchema.validate({ my_trials_id });
  const response = await apbApiClient.get(`/my-trials/team/${my_trials_id}`);
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to fetch team members",
  })?.data;
};

// Add team members
export const addTeamMembers = async (
  my_trials_id: number,
  team_members: any[],
) => {
  await teamMembersSchema.validate({ my_trials_id, team_members });
  const response = await apbApiClient.post(
    `/my-trials/team/${my_trials_id}/add`,
    { my_trials_id, team_members },
  );
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to add team members",
  })?.data;
};

// Update team members
export const updateTeamMembers = async (
  my_trials_id: number,
  team_members: any[],
) => {
  await teamMembersSchema.validate({ my_trials_id, team_members });
  const response = await apbApiClient.put(`/my-trials/team/${my_trials_id}`, {
    my_trials_id,
    team_members,
  });
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to update team members",
  })?.data;
};

// Delete team members
export const deleteTeamMembers = async (
  my_trials_id: number,
  user_ids: number[],
) => {
  await deleteTeamMembersSchema.validate({ my_trials_id, user_ids });
  // Backend: PUT /team/{my_trials_id}/delete
  // The backend overrides my_trials_id from the path and fills user_id from auth context.
  const response = await apbApiClient.put(
    `/my-trials/team/${my_trials_id}/delete`,
    {
      my_trials_id,
      user_ids,
    },
  );
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to delete team members",
  })?.data;
};

// Delete a single team member
export const deleteSingleTeamMember = async (
  my_trials_id: number,
  user_id_to_delete: number,
) => {
  await Yup.object({
    my_trials_id: Yup.number().required(),
    user_id_to_delete: Yup.number().required(),
  }).validate({ my_trials_id, user_id_to_delete });

  // Backend: DELETE /team/{my_trials_id}/members/{user_id_to_delete}
  const response = await apbApiClient.delete(
    `/my-trials/team/${my_trials_id}/members/${user_id_to_delete}`,
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to delete the team member",
  })?.data;
};

// Get trial deliverables
export const getTrialDeliverables = async (my_trials_id: number) => {
  await trialDeliverablesSchema.validate({ my_trials_id });

  const response = await apbApiClient.get(
    `/my-trials/deliverables/${my_trials_id}`,
  );

  // data: { my_trials_id, trial_id, deliverables: [...] }
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to fetch trial deliverables",
  })?.data;
};

// NEW: Get available deliverables (with is_added flag) for a trial
export const getAvailableDeliverables = async (my_trials_id: number) => {
  await availableDeliverablesSchema.validate({ my_trials_id });

  const response = await apbApiClient.get(
    `/my-trials/deliverables/${my_trials_id}/available`,
  );

  // {
  //   my_trials_id,
  //   trial_id,
  //   deliverables: AvailableDeliverableResponse[],
  //   summary: { total_available, total_added, total_not_added }
  // }
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to fetch available deliverables for trial",
  })?.data;
};

// Update trial deliverables (add/remove by deliverable_uq_ids)
export const updateTrialDeliverables = async (
  my_trials_id: number,
  deliverable_uq_ids: string[],
) => {
  const payload = {
    my_trials_id,
    deliverable_uq_ids,
  };

  // validate input
  await updateTrialDeliverablesSchema.validate(payload);

  // backend expects body: { deliverable_uq_ids }
  const response = await apbApiClient.put(
    `/my-trials/deliverables/${my_trials_id}`,
    { deliverable_uq_ids },
  );

  // data: {
  //   my_trials_id,
  //   deliverables: [...],
  //   summary: { total, added, removed, unchanged }
  // }
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to update trial deliverables",
  })?.data;
};

// Reorder deliverables for a trial (admin-only backend)
export const reorderTrialDeliverables = async (
  my_trials_id: number,
  deliverable_ids: number[],
) => {
  const payload = { my_trials_id, deliverable_ids };
  await reorderDeliverablesSchema.validate(payload);

  const response = await apbApiClient.put(
    `/my-trials/deliverables/${my_trials_id}/reorder`,
    { deliverable_ids },
  );

  // data: { my_trials_id, deliverables: [{ id, deliverable_uq_id, name, display_order, category, stage }] }
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to reorder trial deliverables",
  })?.data;
};

// Get trial contexts for a deliverable
export const getTrialContexts = async (deliverable_id: number) => {
  await trialContextListSchema.validate({ deliverable_id });

  const response = await apbApiClient.get(
    `/my-trials/deliverable/${deliverable_id}/trial-contexts`,
  );

  // data: {
  //   deliverable_id,
  //   deliverable_name,
  //   trial_contexts: [{ id, deliverable_id, context_type, trial_info, source, notes, tags, updated_at }]
  // }
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to fetch trial contexts",
  })?.data;
};

// Update trial contexts for a deliverable
export const updateTrialContexts = async (
  deliverable_id: number,
  trial_contexts: Array<{
    context_type?: string;
    trial_info: string;
    source?: string;
    notes?: string;
    tags?: string[];
  }>,
) => {
  const payload = { deliverable_id, trial_contexts };
  await updateTrialContextsSchema.validate(payload);

  const response = await apbApiClient.put(
    `/my-trials/deliverable/${deliverable_id}/trial-contexts`,
    { trial_contexts },
  );

  // data: {
  //   deliverable_id,
  //   deliverable_name,
  //   deleted_count,
  //   created_count,
  //   trial_contexts: [{ id, deliverable_id, context_type, trial_info, source, notes, tags, created_at, updated_at }]
  // }
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to update trial contexts",
  })?.data;
};

// --- Deliverable context (MyTrialDeliverableContext) — component_router ---

export const createDeliverableContext = async (params: {
  trial_id: number;
  module_id: number;
  deliverable_id: number;
  info_type: string;
  info_content?: string | null;
  info_metadata?: Record<string, unknown> | null;
  notes?: string | null;
  tags?: string[];
}) => {
  await createDeliverableContextSchema.validate(params);

  const response = await apbApiClient.post(
    `${MY_TRIALS_COMPONENTS_BASE}/deliverables/context/create`,
    params,
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to create deliverable context",
  })?.data;
};

export const listDeliverableContext = async (params: {
  deliverable_id: number;
  trial_id: number;
  module_id: number;
}) => {
  await listDeliverableContextSchema.validate(params);

  const { deliverable_id, trial_id, module_id } = params;

  const response = await apbApiClient.get(
    `${MY_TRIALS_COMPONENTS_BASE}/deliverables/${deliverable_id}/context`,
    { params: { trial_id, module_id } },
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to list deliverable context",
  })?.data;
};

export const updateDeliverableContext = async (
  context_id: number,
  body: {
    info_type?: string;
    info_content?: string | null;
    info_metadata?: Record<string, unknown> | null;
    notes?: string | null;
    tags?: string[];
  },
) => {
  await updateDeliverableContextSchema.validate({ context_id, ...body });

  const response = await apbApiClient.put(
    `${MY_TRIALS_COMPONENTS_BASE}/deliverables/context/${context_id}`,
    { ...body, context_id },
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to update deliverable context",
  })?.data;
};

export const deleteDeliverableContext = async (context_id: number) => {
  await deleteDeliverableContextSchema.validate({ context_id });

  const response = await apbApiClient.delete(
    `${MY_TRIALS_COMPONENTS_BASE}/deliverables/context/${context_id}`,
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to delete deliverable context",
  })?.data;
};

// --- Section context (MyTrialSectionContext) — component_router ---

export const createSectionContext = async (params: {
  trial_id: number;
  module_id: number;
  deliverable_id: number;
  section_id: number;
  info_type: string;
  info_content?: string | null;
  info_metadata?: Record<string, unknown> | null;
}) => {
  await createSectionContextSchema.validate(params);

  const response = await apbApiClient.post(
    `${MY_TRIALS_COMPONENTS_BASE}/sections/context/create`,
    params,
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to create section context",
  })?.data;
};

export const listSectionContext = async (section_id: number) => {
  await listSectionContextSchema.validate({ section_id });

  const response = await apbApiClient.get(
    `${MY_TRIALS_COMPONENTS_BASE}/sections/${section_id}/context`,
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to list section context",
  })?.data;
};

export const updateSectionContext = async (
  context_id: number,
  body: {
    info_type?: string;
    info_content?: string | null;
    info_metadata?: Record<string, unknown> | null;
  },
) => {
  await updateSectionContextSchema.validate({ context_id, ...body });

  const response = await apbApiClient.put(
    `${MY_TRIALS_COMPONENTS_BASE}/sections/context/${context_id}`,
    { ...body, context_id },
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to update section context",
  })?.data;
};

export const deleteSectionContext = async (context_id: number) => {
  await deleteSectionContextSchema.validate({ context_id });

  const response = await apbApiClient.delete(
    `${MY_TRIALS_COMPONENTS_BASE}/sections/context/${context_id}`,
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to delete section context",
  })?.data;
};

// Create a new section for a deliverable
export const addSection = async (data: {
  deliverable_id: number;
  section_type: string; // backend expects SectionType enum value
  tags?: string[];
  notes?: string;
  additional_background?: string;
}) => {
  const response = await apbApiClient.post("/my-trials/section/add", data);

  // data: SectionInitResponse
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to create section",
  })?.data;
};

// Get sections for a deliverable (content + virtual)
export const getSectionsForDeliverable = async (deliverable_id: number) => {
  await sectionIdSchema.validate({ deliverable_id });

  const response = await apbApiClient.get(
    `/my-trials/section/list/${deliverable_id}`,
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to fetch deliverable sections",
  })?.data;
};

// Get detailed info for a specific section of a deliverable
export const getSectionDetail = async (
  deliverable_id: number,
  section_id: number,
) => {
  await sectionDetailIdSchema.validate({ deliverable_id, section_id });

  const response = await apbApiClient.get(
    `/my-trials/section/detail/${deliverable_id}/${section_id}`,
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to fetch deliverable section details",
  })?.data;
};

// Edit a section (title, status, tags, notes, additional_background)
export const editSection = async (
  deliverable_id: number,
  section_id: number,
  data: {
    title?: string;
    status?: string;
    tags?: string[];
    notes?: string;
    additional_background?: string;
  },
) => {
  const payload = { deliverable_id, section_id, ...data };
  await editSectionSchema.validate(payload);

  const response = await apbApiClient.put(
    `/my-trials/section/edit/${deliverable_id}/${section_id}`,
    payload,
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to edit section",
  })?.data;
};

// Delete a section from a deliverable
export const deleteSection = async (
  deliverable_id: number,
  section_id: number,
) => {
  await deleteSectionSchema.validate({ deliverable_id, section_id });

  const response = await apbApiClient.delete(
    `/my-trials/section/delete/${deliverable_id}/${section_id}`,
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to delete deliverable section",
  })?.data;
};

// Update workflow stage members for a section
export const updateSectionMembers = async (
  deliverable_id: number,
  section_id: number,
  stage_updates: { stage_id: number; member_ids: number[] }[],
) => {
  const payload = {
    deliverable_id,
    section_id,
    stage_updates,
  };

  await updateSectionMembersSchema.validate(payload);

  const response = await apbApiClient.put(
    `/my-trials/section/update-members/${deliverable_id}/${section_id}`,
    payload,
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to update workflow stage members",
  })?.data;
};

// Update workflow stage instance properties (e.g. is_editable)
export const updateWorkflowStageInstance = async (
  deliverable_id: number,
  section_id: number,
  workflow_stage_id: number,
  data: {
    is_editable: boolean;
  },
) => {
  const payload = {
    deliverable_id,
    section_id,
    workflow_stage_id,
    ...data,
  };

  await updateWorkflowStageInstanceSchema.validate(payload);

  const response = await apbApiClient.put(
    `/my-trials/section/update-workflow-stage-instance/${deliverable_id}/${section_id}/${workflow_stage_id}`,
    payload,
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to update workflow stage instance editability",
  })?.data;
};

// Add a Data Hub item
export const addDataHubItem = async (data: {
  my_trials_id: number;
  source_id_hash: string;
  source_content_hash: string;
  upload_file: File;
  mime_type?: string;
  content?: string;
  summary?: string;
  title?: string;
  file_name?: string;
  file_type?: string;
  file_size_bytes?: number;
  category?: string;
  source?: string;
  additional_metadata?: Record<string, any>;
  notes?: string;
  tags?: string[];
  associated_deliverable_ids?: number[];
  associated_module_ids?: number[];
  associated_trial_ids?: number[];
}) => {
  await addDataHubItemSchema.validate(data);

  const { my_trials_id } = data;

  const form = new FormData();
  form.append("my_trials_id", String(data.my_trials_id));
  form.append("source_id_hash", data.source_id_hash);
  form.append("source_content_hash", data.source_content_hash);
  form.append("upload_file", data.upload_file, data.upload_file.name);

  const derivedFileName = data.file_name || data.upload_file.name;
  const derivedMime = data.mime_type || data.upload_file.type || undefined;
  const derivedType =
    data.file_type ||
    (data.upload_file.type && data.upload_file.type.includes("/")
      ? data.upload_file.type.split("/")[1]
      : undefined);
  const derivedSize =
    typeof data.file_size_bytes === "number"
      ? data.file_size_bytes
      : data.upload_file.size;

  if (data.title) form.append("title", data.title);
  if (derivedFileName) form.append("file_name", derivedFileName);
  if (derivedType) form.append("file_type", derivedType);
  if (derivedMime) form.append("mime_type", derivedMime);
  if (derivedSize) form.append("file_size_bytes", String(derivedSize));
  if (data.category) form.append("category", data.category);
  if (data.source) form.append("source", data.source);
  if (data.content) form.append("content", data.content);
  if (data.summary) form.append("summary", data.summary);
  if (data.notes) form.append("notes", data.notes);
  if (data.additional_metadata) {
    form.append(
      "additional_metadata",
      JSON.stringify(data.additional_metadata),
    );
  }
  if (Array.isArray(data.tags)) {
    form.append("tags", JSON.stringify(data.tags));
  }
  if (Array.isArray(data.associated_deliverable_ids)) {
    form.append(
      "associated_deliverable_ids",
      JSON.stringify(data.associated_deliverable_ids),
    );
  }
  if (Array.isArray(data.associated_module_ids)) {
    form.append(
      "associated_module_ids",
      JSON.stringify(data.associated_module_ids),
    );
  }
  if (Array.isArray(data.associated_trial_ids)) {
    form.append(
      "associated_trial_ids",
      JSON.stringify(data.associated_trial_ids),
    );
  }

  // Do not set Content-Type manually; let axios set multipart boundary
  const response = await apbApiClient.post(
    `/my-trials/data_hub/add/${my_trials_id}`,
    form,
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to add data hub item",
  })?.data;
};

// List Data Hub items
export const listDataHubItems = async (params: {
  my_trials_id: number;
  category?: string;
  source?: string;
  file_type?: string;
  search?: string;
  tags?: string[];
  associated_deliverable_id?: number;
  associated_module_id?: number;
  associated_trial_id?: number;
  /** 1-based page index (default 1). Sent to API as `page` 0-based. */
  page?: number;
  /** Page size (default 25). */
  limit?: number;
}): Promise<ListDataHubItemsResult | undefined> => {
  await listDataHubItemsSchema.validate(params);

  const {
    my_trials_id,
    tags,
    page: pageOneBased = 1,
    limit: limitIn,
    ...filterParams
  } = params;

  const limit = limitIn ?? 25;
  const pageZeroBased = Math.max(0, pageOneBased - 1);

  const queryParams: Record<string, unknown> = {
    ...filterParams,
    page: pageZeroBased,
    limit,
  };

  if (tags && tags.length > 0) {
    queryParams["tags[]"] = tags;
  }

  const response = await apbApiClient.get(
    `/my-trials/data_hub/list/${my_trials_id}`,
    {
      params: queryParams,
    },
  );

  const raw = handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to list data hub items",
  })?.data;

  return normalizeDataHubListResponse(raw);
};

// Update Data Hub item (full update)
export const updateDataHubItem = async (
  id: number,
  data: {
    content?: string;
    summary?: string;
    title?: string;
    file_name?: string;
    file_type?: string;
    file_size_bytes?: number;
    category?: string;
    source?: string;
    additional_metadata?: Record<string, any>;
    notes?: string;
    tags?: string[];
    associated_deliverable_ids?: number[];
    // optional new file to replace existing
    upload_file?: File;
    mime_type?: string;
  },
) => {
  await updateDataHubItemSchema.validate(data);

  const form = new FormData();

  // Basic metadata fields (append only if provided)
  if (data.content) form.append("content", data.content);
  if (data.summary) form.append("summary", data.summary);
  if (data.title) form.append("title", data.title);
  if (data.file_name) form.append("file_name", data.file_name);
  if (data.file_type) form.append("file_type", data.file_type);
  if (typeof data.file_size_bytes === "number") {
    form.append("file_size_bytes", String(data.file_size_bytes));
  }
  if (data.category) form.append("category", data.category);
  if (data.source) form.append("source", data.source);
  if (data.notes) form.append("notes", data.notes);

  // Objects/arrays must be JSON strings
  if (data.additional_metadata) {
    form.append(
      "additional_metadata",
      JSON.stringify(data.additional_metadata),
    );
  }
  if (Array.isArray(data.tags)) {
    form.append("tags", JSON.stringify(data.tags));
  }
  if (Array.isArray(data.associated_deliverable_ids)) {
    form.append(
      "associated_deliverable_ids",
      JSON.stringify(data.associated_deliverable_ids),
    );
  }

  // Optional new file to replace existing
  if (data.upload_file) {
    form.append("upload_file", data.upload_file, data.upload_file.name);
    // Provide mime_type if available; backend will derive otherwise
    const derivedMime = data.mime_type || data.upload_file.type || undefined;
    if (derivedMime) form.append("mime_type", derivedMime);
    // If file_size_bytes not provided, let backend compute; otherwise we already appended above
    // If file_name not provided, backend will default to upload_file.filename
  } else if (data.mime_type) {
    // Allow updating mime_type metadata without file replacement
    form.append("mime_type", data.mime_type);
  }

  // Let axios set multipart boundary automatically
  const response = await apbApiClient.put(
    `/my-trials/data_hub/update/${id}`,
    form,
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to update data hub item",
  })?.data;
};

// Patch Data Hub item metadata (notes, tags, associations only)
export const patchDataHubItem = async (
  id: number,
  data: {
    notes?: string;
    tags?: string[];
    associated_deliverable_ids?: number[];
    associated_module_ids?: number[];
    associated_trial_ids?: number[];
  },
) => {
  const payload = { id, ...data };
  await patchDataHubItemSchema.validate(payload);

  const response = await apbApiClient.patch(
    `/my-trials/data_hub/edit/${id}`,
    payload,
  );

  // data: full item with notes, tags, associated_deliverables, etc.
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to patch data hub item metadata",
  })?.data;
};

// Delete a Data Hub item
export const deleteDataHubItem = async (id: number) => {
  await Yup.object({ id: Yup.number().required() }).validate({ id });

  const response = await apbApiClient.delete(
    `/my-trials/data_hub/delete/${id}`,
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to delete data hub item",
  })?.data; // { id }
};

const embedDataHubItemsSchema = Yup.object().shape({
  data_hub_ids: Yup.array().of(Yup.number().required()).min(1).required(),
  trial_id: Yup.number().required(),
  module_id: Yup.number().optional(),
  deliverable_id: Yup.number().optional(),
  section_id: Yup.number().optional(),
});

// Queue Data Hub items for content extraction and embedding (returns 202 immediately)
export const embedDataHubItems = async (params: {
  data_hub_ids: number[];
  trial_id: number;
  module_id?: number;
  deliverable_id?: number;
  section_id?: number;
}): Promise<{ status: string; message: string; data_hub_ids: number[] }> => {
  await embedDataHubItemsSchema.validate(params);

  const { data_hub_ids, trial_id, module_id, deliverable_id, section_id } =
    params;

  // FastAPI expects repeated query params for List[int]: data_hub_ids=1&data_hub_ids=2
  const searchParams = new URLSearchParams();
  data_hub_ids.forEach((id) => searchParams.append("data_hub_ids", String(id)));
  searchParams.append("trial_id", String(trial_id));
  if (module_id !== undefined)
    searchParams.append("module_id", String(module_id));
  if (deliverable_id !== undefined)
    searchParams.append("deliverable_id", String(deliverable_id));
  if (section_id !== undefined)
    searchParams.append("section_id", String(section_id));

  const response = await apbApiClient.post(
    `/my-trials/data_hub/embed?${searchParams.toString()}`,
    null,
  );

  return handleApiResponse(response, {
    checkHttpStatus: 200,
    errorStatus: "error",
    defaultErrorMessage: "Failed to queue data hub items for embedding",
  });
};

const kscribeKnowledgeBaseListSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  module_id: Yup.number().optional(),
  deliverable_id: Yup.number().optional(),
  section_id: Yup.number().optional(),
  document_name: Yup.string().optional(),
  source_type: Yup.string()
    .oneOf(["research_agent", "ctgov", "data_hub"])
    .optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  page: Yup.number().min(0).default(0),
  limit: Yup.number().min(1).max(100).default(20),
  sort_by: Yup.string().default("id"),
  sort_dir: Yup.string().oneOf(["asc", "desc"]).default("desc"),
});

export const getKnowledgeBaseList = async (params: {
  trial_id: number;
  module_id?: number;
  deliverable_id?: number;
  section_id?: number;
  document_name?: string;
  source_type?: "research_agent" | "ctgov" | "data_hub";
  tags?: string[];
  notes?: string;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
}) => {
  await kscribeKnowledgeBaseListSchema.validate(params);

  const { trial_id, ...rest } = params;
  const queryParams: any = { ...rest };

  if (params.tags && params.tags.length > 0) {
    delete queryParams.tags;
    queryParams["tags[]"] = params.tags;
  }

  const response = await apbApiClient.get(`/my-trials/kb/list/${trial_id}`, {
    params: queryParams,
  });

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to fetch knowledge base entries",
  })?.data;
};

const updateKnowledgeBaseSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  kb_id: Yup.number().required(),
  module_id: Yup.number().optional(),
  deliverable_id: Yup.number().optional(),
  section_id: Yup.number().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

// Update tags and/or notes for a Knowledge Base association
export const updateKnowledgeBase = async (params: {
  trial_id: number;
  kb_id: number;
  module_id?: number;
  deliverable_id?: number;
  section_id?: number;
  tags?: string[];
  notes?: string;
}) => {
  await updateKnowledgeBaseSchema.validate(params);

  const {
    trial_id,
    kb_id,
    module_id,
    deliverable_id,
    section_id,
    tags,
    notes,
  } = params;

  const queryParams: Record<string, string | number> = {};
  if (module_id !== undefined) queryParams.module_id = module_id;
  if (deliverable_id !== undefined) queryParams.deliverable_id = deliverable_id;
  if (section_id !== undefined) queryParams.section_id = section_id;
  if (tags !== undefined) queryParams.tags = tags.join(",");
  if (notes !== undefined) queryParams.notes = notes;

  const response = await apbApiClient.patch(
    `/my-trials/kb/update/${trial_id}/${kb_id}`,
    null,
    { params: queryParams },
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to update knowledge base association",
  })?.data;
};

const deleteKnowledgeBaseSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  kb_id: Yup.number().required(),
  module_id: Yup.number().optional(),
  deliverable_id: Yup.number().optional(),
  section_id: Yup.number().optional(),
});

// Delete a Knowledge Base association
export const deleteKnowledgeBase = async (params: {
  trial_id: number;
  kb_id: number;
  module_id?: number;
  deliverable_id?: number;
  section_id?: number;
}) => {
  await deleteKnowledgeBaseSchema.validate(params);

  const { trial_id, kb_id, module_id, deliverable_id, section_id } = params;

  const queryParams: Record<string, number> = {};
  if (module_id !== undefined) queryParams.module_id = module_id;
  if (deliverable_id !== undefined) queryParams.deliverable_id = deliverable_id;
  if (section_id !== undefined) queryParams.section_id = section_id;

  const response = await apbApiClient.delete(
    `/my-trials/kb/delete/${trial_id}/${kb_id}`,
    { params: queryParams },
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to delete knowledge base association",
  })?.data;
};

const addCtgovToKnowledgeBaseSchema = Yup.object().shape({
  nct_ids: Yup.array().of(Yup.string().required()).min(1).required(),
  trialId: Yup.number().required(),
  moduleId: Yup.number().required(),
  deliverableId: Yup.number().optional(),
  sectionId: Yup.number().optional(),
});

// Add CTGov trials to the Knowledge Base
export const addCtgovToKnowledgeBase = async (params: {
  nct_ids: string[];
  trialId: number;
  moduleId: number;
  deliverableId?: number;
  sectionId?: number;
}) => {
  await addCtgovToKnowledgeBaseSchema.validate(params);

  const { nct_ids, trialId, moduleId, deliverableId, sectionId } = params;

  // Build query string manually so nct_ids is repeated without brackets:
  // nct_ids=NCT1&nct_ids=NCT2 (FastAPI List[str] expects this format)
  const searchParams = new URLSearchParams();
  nct_ids.forEach((id) => searchParams.append("nct_ids", id));
  searchParams.append("trial_id", String(trialId));
  searchParams.append("module_id", String(moduleId));
  if (deliverableId !== undefined)
    searchParams.append("deliverable_id", String(deliverableId));
  if (sectionId !== undefined)
    searchParams.append("section_id", String(sectionId));

  const response = await apbApiClient.post(
    `/my-trials/kb/ctgov/add?${searchParams.toString()}`,
    null,
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to add CTGov trials to knowledge base",
  })?.data;
};

const addDataHubToKnowledgeBaseSchema = Yup.object().shape({
  data_hub_ids: Yup.array().of(Yup.number().required()).min(1).required(),
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  deliverable_id: Yup.number().optional(),
  section_id: Yup.number().optional(),
});

// Add Data Hub documents to the Knowledge Base (background, returns 202)
export const addDataHubToKnowledgeBase = async (params: {
  data_hub_ids: number[];
  trial_id: number;
  module_id: number;
  deliverable_id?: number;
  section_id?: number;
}) => {
  await addDataHubToKnowledgeBaseSchema.validate(params);

  const { data_hub_ids, trial_id, module_id, deliverable_id, section_id } =
    params;

  // Build query string manually so data_hub_ids is repeated without brackets:
  // data_hub_ids=1&data_hub_ids=2 (FastAPI List[int] expects this format)
  const searchParams = new URLSearchParams();
  data_hub_ids.forEach((id) => searchParams.append("data_hub_ids", String(id)));
  searchParams.append("trial_id", String(trial_id));
  searchParams.append("module_id", String(module_id));
  if (deliverable_id !== undefined)
    searchParams.append("deliverable_id", String(deliverable_id));
  if (section_id !== undefined)
    searchParams.append("section_id", String(section_id));

  const response = await apbApiClient.post(
    `/my-trials/kb/data-hub/add?${searchParams.toString()}`,
    null,
  );

  // Backend returns 200 with { status: "queued", message, data_hub_ids }
  return handleApiResponse(response, {
    checkHttpStatus: 200,
    errorStatus: "error",
    defaultErrorMessage: "Failed to queue data hub items for knowledge base",
  });
};

// ─── Shared type for all job status responses ────────────────────────────────
export interface JobStatusData {
  job_id: number;
  job_type: string;
  status: string;
  current_stage: string | null;
  output_s3_key: string | null;
  uploaded_s3_key: string | null;
  data_hub_id: number | null;
  questions_for_user: string[] | null;
  error: string | null;
  started_at: string | null;
  completed_at: string | null;
  steps: Array<{
    id: number;
    stage: string;
    step_name: string;
    step_index: number;
    status: string;
    started_at: string | null;
    completed_at: string | null;
    error_message: string | null;
    uncertain_fields: string[];
    thinking_steps: Array<{ type: string; content: string }>;
  }>;
}

const kscribeStartDocGenerationSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  deliverable_id: Yup.number().required(),
});

// POST /new/{trial_id}/{deliverable_id}
// Enter the new-doc flow. Auto-creates a job if none is active and immediately
// starts the pipeline. Returns the full job state (same shape as JobStatusData).
export const startNewDocGeneration = async (
  trial_id: number,
  deliverable_id: number,
): Promise<JobStatusData> => {
  await kscribeStartDocGenerationSchema.validate({ trial_id, deliverable_id });

  const response = await apbApiClient.post(
    `/my-trials/generate/new/${trial_id}/${deliverable_id}`,
    {},
  );

  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to start document generation",
  })?.data;
};

// Get the latest new-doc generation job — read-only, never triggers pipeline
export const getNewDocGenerationDetail = async (
  trial_id: number,
  deliverable_id: number,
): Promise<JobStatusData | null> => {
  const response = await apbApiClient.get(
    `/my-trials/generate/new/detail/${trial_id}/${deliverable_id}`,
  );
  return (
    handleApiResponse(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to fetch generation detail",
    })?.data ?? null
  );
};

// Force-start: cancel any active job and immediately create a fresh one
export const forceStartNewDocGeneration = async (
  trial_id: number,
  deliverable_id: number,
  data_hub_id: number,
): Promise<{ job_id: number; deliverable_id: number; data_hub_id: number }> => {
  const response = await apbApiClient.post(
    `/my-trials/generate/new/start/${trial_id}/${deliverable_id}`,
    { data_hub_id },
  );
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to force-start generation",
  })?.data;
};

// Submit user answers to a paused generation job via REST.
// PATCH /answer/{trial_id}/{deliverable_id}/{job_id}
// Works for both new-doc (free-text answers) and existing-doc (confirm/reject) jobs.
// The pipeline resumes as a background task; connect to WS after this call to
// receive live progress events.
export const submitGenerationAnswers = async (
  trial_id: number,
  deliverable_id: number,
  job_id: number,
  answers: Record<string, string>,
): Promise<{ job_id: number }> => {
  const response = await apbApiClient.patch(
    `/my-trials/generate/answer/${trial_id}/${deliverable_id}/${job_id}`,
    { answers },
  );
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to submit generation answers",
  })?.data;
};

// ─── Existing-document patch flow ────────────────────────────────────────────

// POST /existing/{trial_id}/{deliverable_id}
// Enter the existing-doc patch flow (call on page load).
// Returns the most recent patch job if one exists; returns null if no job has
// been created yet — show the file-upload screen in that case.
export const enterExistingDocGeneration = async (
  trial_id: number,
  deliverable_id: number,
): Promise<JobStatusData | null> => {
  const response = await apbApiClient.post(
    `/my-trials/generate/existing/${trial_id}/${deliverable_id}`,
    {},
  );
  return (
    handleApiResponse(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to enter existing-doc flow",
    })?.data ?? null
  );
};

// POST /existing/start/{trial_id}/{deliverable_id}
// Force-start a fresh existing-doc patch job.
// Cancels any currently active patch job and creates a new one.
// `data_hub_id` must point to a data hub record; backend resolves its S3 key.
export const forceStartExistingDocGeneration = async (
  trial_id: number,
  deliverable_id: number,
  data_hub_id: number,
): Promise<{ job_id: number; deliverable_id: number; data_hub_id: number }> => {
  const response = await apbApiClient.post(
    `/my-trials/generate/existing/start/${trial_id}/${deliverable_id}`,
    { data_hub_id },
  );
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to force-start existing-doc generation",
  })?.data;
};

// GET /existing/detail/{trial_id}/{deliverable_id}
// Read-only snapshot of the latest existing-doc patch job.
// Never triggers the pipeline. Returns null if no job exists.
export const getExistingDocGenerationDetail = async (
  trial_id: number,
  deliverable_id: number,
): Promise<JobStatusData | null> => {
  const response = await apbApiClient.get(
    `/my-trials/generate/existing/detail/${trial_id}/${deliverable_id}`,
  );
  return (
    handleApiResponse(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to fetch existing-doc generation detail",
    })?.data ?? null
  );
};

// ─── Shared: status by job ID ─────────────────────────────────────────────────

// GET /status/{trial_id}/{deliverable_id}/{job_id}
// Returns the current status of any specific job, including full steps and
// thinking_steps. Works for both new-doc and existing-doc jobs.
export const getGenerationJobStatus = async (
  trial_id: number,
  deliverable_id: number,
  job_id: number,
): Promise<JobStatusData> => {
  const response = await apbApiClient.get(
    `/my-trials/generate/status/${trial_id}/${deliverable_id}/${job_id}`,
  );
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to fetch job status",
  })?.data;
};

// GET /download/{trial_id}/{deliverable_id}/{job_id}
// Returns a short-lived pre-signed S3 URL for the generated document.
export const getGenerationDocumentDownloadUrl = async (
  trial_id: number,
  deliverable_id: number,
  job_id: number,
): Promise<{ download_url: string }> => {
  const response = await apbApiClient.get(
    `/my-trials/generate/download/${trial_id}/${deliverable_id}/${job_id}`,
  );
  return handleApiResponse(response, {
    errorStatus: "error",
    defaultErrorMessage: "Failed to get document download URL",
  })?.data;
};
