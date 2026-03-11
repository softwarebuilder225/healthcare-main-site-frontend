import * as Yup from "yup";
import { apbApiClient } from "../client";

const kscribeTrialListSchema = Yup.object().shape({
  search: Yup.string().optional(),
  status: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  page: Yup.number().min(0).default(0),
  limit: Yup.number().min(1).max(100).default(20),
  sort_by: Yup.string().default("updated_at"),
  sort_dir: Yup.string().oneOf(["asc", "desc"]).default("desc"),
});

const kscribeDeliverableListSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
});

const kscribeSectionListSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  deliverable_id: Yup.number().required(),
});

export const getKScribeTrialList = async (params: {
  search?: string;
  status?: string[];
  tags?: string[];
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
}) => {
  await kscribeTrialListSchema.validate(params);

  const queryParams: Record<string, any> = { ...params };

  if (params.status && params.status.length > 0) {
    delete queryParams.status;
    queryParams["status[]"] = params.status;
  }

  if (params.tags && params.tags.length > 0) {
    delete queryParams.tags;
    queryParams["tags[]"] = params.tags;
  }

  const response = await apbApiClient.get("/kscribe/dashboard/trials", {
    params: queryParams,
  });

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to fetch KScribe trials");
  }

  return response.data?.data;
};

export const getKScribeDeliverables = async (params: {
  trial_id: number;
  module_id: number;
}) => {
  await kscribeDeliverableListSchema.validate(params);

  const response = await apbApiClient.get(
    `/kscribe/trials/${params.trial_id}/modules/${params.module_id}/deliverables`
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to fetch KScribe deliverables"
    );
  }

  return response.data?.data;
};

export const getKScribeSections = async (params: {
  trial_id: number;
  module_id: number;
  deliverable_id: number;
}) => {
  await kscribeSectionListSchema.validate(params);

  const response = await apbApiClient.get(
    `/kscribe/trials/${params.trial_id}/modules/${params.module_id}/deliverables/${params.deliverable_id}/sections`
  );

  if (response.data?.status === "error") {
    throw new Error(
      response.data?.message || "Failed to fetch KScribe sections"
    );
  }

  return response.data?.data;
};

const kscribeDeliverableUpdateSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  deliverable_id: Yup.number().required(),
  status: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

export const KscribeDeliverableUpdate = async (
  trial_id: number,
  module_id: number,
  deliverable_id: number,
  data: {
    status?: string;
    tags?: string[];
    notes?: string;
  }
) => {
  const payload = { trial_id, module_id, deliverable_id, ...data };
  await kscribeDeliverableUpdateSchema.validate(payload);

  // trial_id, module_id, deliverable_id must be in the body for Pydantic validation.
  // user_id and org_id are required by the model but overridden server-side from auth context.
  const body = {
    trial_id,
    module_id,
    deliverable_id,
    user_id: 0,
    org_id: 0,
    ...data,
  };
  const response = await apbApiClient.patch(
    `/kscribe/trials/${trial_id}/modules/${module_id}/deliverables/${deliverable_id}`,
    body
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to update deliverable");
  }

  // data: {
  //   id,
  //   trial_id,
  //   module_id,
  //   deliverable_name,
  //   deliverable_type,
  //   status,
  //   tags,
  //   notes,
  //   updated_at
  // }
  return response.data?.data;
};

const kscribeSectionUpdateSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
  status: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

export const KscribeSectionUpdate = async (
  trial_id: number,
  module_id: number,
  deliverable_id: number,
  section_id: number,
  data: {
    status?: string;
    tags?: string[];
    notes?: string;
  }
) => {
  const payload = { trial_id, module_id, deliverable_id, section_id, ...data };
  await kscribeSectionUpdateSchema.validate(payload);

  // Path params must also be in the body for Pydantic validation.
  // user_id and org_id are required by the model but overridden server-side from auth context.
  const body = {
    trial_id,
    module_id,
    deliverable_id,
    section_id,
    user_id: 0,
    org_id: 0,
    ...data,
  };
  const response = await apbApiClient.patch(
    `/kscribe/trials/${trial_id}/modules/${module_id}/deliverables/${deliverable_id}/sections/${section_id}`,
    body
  );

  if (response.data?.status === "error") {
    throw new Error(response.data?.message || "Failed to update section");
  }

  // data: {
  //   id,
  //   trial_id,
  //   module_id,
  //   deliverable_id,
  //   section_name,
  //   section_type,
  //   status,
  //   tags,
  //   notes,
  //   updated_at
  // }
  return response.data?.data;
};