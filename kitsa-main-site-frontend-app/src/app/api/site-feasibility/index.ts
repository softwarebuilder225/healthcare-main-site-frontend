import * as Yup from "yup";

import { apbApiClient } from "@/app/api/client";

const getFeasibilityFormResponseSchema = Yup.object().shape({
  sent_id: Yup.number().integer().min(1).required(),
  trial_id: Yup.number().integer().min(1).required(),
  module_id: Yup.number().integer().min(1).required(),
  include_questions: Yup.boolean().optional().default(false),
});

export type GetFeasibilityFormResponseParams = {
  sent_id: number;
  trial_id: number;
  module_id: number;
  include_questions?: boolean;
};

export type FeasibilityFormResponseItem = {
  question_id: string;
  response_data: any;
  notes?: string | null;
  responded_by?: number | null;
  created_at: string;
  updated_at: string;

  question_text?: string | null;
  helper_text?: string | null;
  question_type?: string | null;
  category?: string | null;
  tags?: string[] | null;
};

export type FeasibilityFormResponseGetPayload = {
  sent_id: number;
  form_uq_id: string;
  site_selection_id?: number | null;
  sender_org_id: number;
  response_org_id: number;
  responses: FeasibilityFormResponseItem[];
};

/**
 * Backend: GET /site-selection/feasibility/form/response/{trial_id}/{module_id}/{sent_id}/get
 * Query: include_questions (boolean)
 * StandardResponse data: { responses: FeasibilityFormResponseGetPayload }
 */
export const getFeasibilityFormResponse = async (
  params: GetFeasibilityFormResponseParams
): Promise<FeasibilityFormResponseGetPayload> => {
  try {
    const validated = await getFeasibilityFormResponseSchema.validate(params);

    const response = await apbApiClient.get(
      `/site-selection/feasibility/form/response/${validated.trial_id}/${validated.module_id}/${validated.sent_id}/get`,
      {
        params: {
          include_questions: validated.include_questions ?? false,
        },
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch feasibility form responses"
      );
    }

    const payload = responseData?.data?.responses as
      | FeasibilityFormResponseGetPayload
      | undefined;

    if (!payload) {
      throw new Error("Feasibility form response payload missing");
    }

    return payload;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while fetching feasibility form responses"
    );
  }
};

const feasibilityFormResponseInputSchema = Yup.object().shape({
  question_id: Yup.string().required().min(1).max(200).trim(),
  response_data: Yup.mixed<any>().required(),
  notes: Yup.string().optional().nullable(),
});

const addFeasibilityFormResponseSchema = Yup.object()
  .shape({
    sent_id: Yup.number().integer().min(1).required(),
    trial_id: Yup.number().integer().min(1).required(),
    module_id: Yup.number().integer().min(1).required(),
    responses: Yup.array()
      .of(feasibilityFormResponseInputSchema)
      .required()
      .min(1),
    mark_submitted: Yup.boolean().optional().default(true),
  })
  .test(
    "unique-question-ids",
    "Duplicate question_id values in payload",
    (value) => {
      const items = value?.responses || [];
      const ids = items
        .map((r: any) => String(r?.question_id ?? "").trim())
        .filter(Boolean);
      return new Set(ids).size === ids.length;
    }
  );

export type FeasibilityFormResponseInput = {
  question_id: string;
  response_data: any;
  notes?: string | null;
};

export type AddFeasibilityFormResponseParams = {
  trial_id: number;
  module_id: number;
  sent_id: number;
  responses: FeasibilityFormResponseInput[];
  mark_submitted?: boolean;
};

export type AddFeasibilityFormResponseResult = {
  sent_id: number;
  created_count: number;
  updated_count: number;
  updated_sent_fields: string[];
};

/**
 * Backend: POST /site-selection/feasibility/form/response/{trial_id}/{module_id}/{sent_id}/add
 * Body: { sent_id, responses, mark_submitted }
 * StandardResponse data: { sent_id, created_count, updated_count, updated_sent_fields }
 */
export const addFeasibilityFormResponse = async (
  payload: AddFeasibilityFormResponseParams
): Promise<AddFeasibilityFormResponseResult> => {
  try {
    const { trial_id, module_id, sent_id, ...params } =
      await addFeasibilityFormResponseSchema.validate(payload);

    const response = await apbApiClient.post(
      `/site-selection/feasibility/form/response/${trial_id}/${module_id}/${sent_id}/add`,
      params
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to save feasibility form responses"
      );
    }

    const result = responseData?.data as
      | AddFeasibilityFormResponseResult
      | undefined;
    if (!result) {
      throw new Error("Feasibility form save result payload missing");
    }

    return result;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while saving feasibility form responses"
    );
  }
};

const feasibilityFormResponsePatchInputSchema = Yup.object()
  .shape({
    question_id: Yup.string().required().min(1).max(200).trim(),
    response_data: Yup.mixed<any>().optional().nullable(),
    notes: Yup.string().optional().nullable(),
  })
  .test(
    "has-patch-fields",
    "Each response must include at least one of response_data or notes",
    (value) => {
      if (!value) return false;
      const hasResponseData = Object.prototype.hasOwnProperty.call(
        value,
        "response_data"
      );
      const hasNotes = Object.prototype.hasOwnProperty.call(value, "notes");
      return hasResponseData || hasNotes;
    }
  );

const updateFeasibilityFormResponseSchema = Yup.object()
  .shape({
    trial_id: Yup.number().integer().min(1).required(),
    module_id: Yup.number().integer().min(1).required(),
    sent_id: Yup.number().integer().min(1).required(),
    // PATCH semantics: backend requires at least one response to update, and the key itself is required.
    responses: Yup.array()
      .of(feasibilityFormResponsePatchInputSchema)
      .required()
      .min(1),
  })
  .test(
    "unique-question-ids",
    "Duplicate question_id values in payload",
    (value) => {
      const items = value?.responses || [];
      const ids = items
        .map((r: any) => String(r?.question_id ?? "").trim())
        .filter(Boolean);
      return new Set(ids).size === ids.length;
    }
  );

export type FeasibilityFormResponsePatchInput = {
  question_id: string;
  response_data?: any | null;
  notes?: string | null;
};

export type UpdateFeasibilityFormResponseParams = {
  trial_id: number;
  module_id: number;
  sent_id: number;
  responses: FeasibilityFormResponsePatchInput[];
};

export type UpdateFeasibilityFormResponseResult = {
  sent_id: number;
  created_count: number;
  updated_count: number;
};

/**
 * Backend: PATCH /site-selection/feasibility/form/response/{trial_id}/{module_id}/{sent_id}/update
 * Body: { responses: [{ question_id, response_data?, notes? }, ...] }
 * StandardResponse data: { sent_id, created_count, updated_count }
 */
export const updateFeasibilityFormResponse = async (
  payload: UpdateFeasibilityFormResponseParams
): Promise<UpdateFeasibilityFormResponseResult> => {
  try {
    const { trial_id, module_id, sent_id, ...params } =
      await updateFeasibilityFormResponseSchema.validate(payload);

    // PATCH semantics: only include keys explicitly provided by the caller.
    const body = {
      responses: (params.responses || []).map((item: any) => {
        const out: Record<string, any> = {
          question_id: item.question_id,
        };
        if (Object.prototype.hasOwnProperty.call(item, "response_data")) {
          out.response_data = item.response_data;
        }
        if (Object.prototype.hasOwnProperty.call(item, "notes")) {
          out.notes = item.notes;
        }
        return out;
      }),
    };

    const response = await apbApiClient.patch(
      `/site-selection/feasibility/form/response/${trial_id}/${module_id}/${sent_id}/update`,
      body
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update feasibility form responses"
      );
    }

    const result = responseData?.data as
      | UpdateFeasibilityFormResponseResult
      | undefined;

    if (!result) {
      throw new Error("Feasibility form update result payload missing");
    }

    return result;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while updating feasibility form responses"
    );
  }
};

const feasibilityFormResponseEditInputSchema = Yup.object().shape({
  question_id: Yup.string().required().min(1).max(200).trim(),
  response_data: Yup.mixed<any>().required(),
  notes: Yup.string().optional().nullable(),
});

const editFeasibilityFormResponseSchema = Yup.object()
  .shape({
    trial_id: Yup.number().required(),
    module_id: Yup.number().required(),
    sent_id: Yup.number().required(),
    // PUT replace semantics: backend allows empty array to clear all responses,
    // but the key itself is required.
    responses: Yup.array()
      .of(feasibilityFormResponseEditInputSchema)
      .required(),
  })
  .test(
    "unique-question-ids",
    "Duplicate question_id values in payload",
    (value) => {
      const items = value?.responses || [];
      const ids = items
        .map((r: any) => String(r?.question_id ?? "").trim())
        .filter(Boolean);
      return new Set(ids).size === ids.length;
    }
  );

export type FeasibilityFormResponseEditInput = {
  question_id: string;
  response_data: any;
  notes?: string | null;
};

export type EditFeasibilityFormResponseParams = {
  trial_id: number;
  module_id: number;
  sent_id: number;
  responses: FeasibilityFormResponseEditInput[];
};

export type EditFeasibilityFormResponseResult = {
  sent_id: number;
  deleted_count: number;
  created_count: number;
};

/**
 * Backend: PUT /site-selection/feasibility/form/response/{trial_id]/{module_id}/{sent_id}/edit
 * Body: { responses: [{ question_id, response_data, notes? }, ...] }
 * StandardResponse data: { sent_id, deleted_count, created_count }
 */
export const editFeasibilityFormResponse = async (
  payload: EditFeasibilityFormResponseParams
): Promise<EditFeasibilityFormResponseResult> => {
  try {
    const { trial_id, module_id, sent_id, ...params } =
      await editFeasibilityFormResponseSchema.validate(payload);

    const response = await apbApiClient.put(
      `/site-selection/feasibility/form/response/${trial_id}/${module_id}/${sent_id}/edit`,
      params
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to edit feasibility form responses"
      );
    }

    const result = responseData?.data as
      | EditFeasibilityFormResponseResult
      | undefined;

    if (!result) {
      throw new Error("Feasibility form edit result payload missing");
    }

    return result;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while editing feasibility form responses"
    );
  }
};

export type DeleteFeasibilityFormResponseResult = {
  sent_id: number;
  deleted_count: number;
};

/**
 * Backend: DELETE /site-selection/feasibility/form/response/delete/{sent_id}
 * StandardResponse data: { sent_id, deleted_count }
 */
export const deleteFeasibilityFormResponse = async (
  sent_id: number
): Promise<DeleteFeasibilityFormResponseResult> => {
  try {
    if (!Number.isFinite(sent_id) || sent_id <= 0) {
      throw new Error("sent_id must be a positive number");
    }

    const response = await apbApiClient.delete(
      `/site-selection/feasibility/form/response/delete/${sent_id}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to delete feasibility form responses"
      );
    }

    const result = responseData?.data as
      | DeleteFeasibilityFormResponseResult
      | undefined;

    if (!result) {
      throw new Error("Feasibility form delete result payload missing");
    }

    return result;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      "An unexpected error occurred while deleting feasibility form responses"
    );
  }
};
