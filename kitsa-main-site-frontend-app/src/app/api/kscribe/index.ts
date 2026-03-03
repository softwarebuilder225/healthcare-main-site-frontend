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


