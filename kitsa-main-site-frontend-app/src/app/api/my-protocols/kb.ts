import * as Yup from "yup";
import { apbApiClient } from "../client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

const filterKnowledgeBaseSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  deliverable_id: Yup.number().required(),
  document_name: Yup.string().optional(),
  source_type: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

const updateKnowledgeBaseSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  kb_id: Yup.number().required(),
  module_id: Yup.number().optional(),
  deliverable_id: Yup.number().optional(),
  section_id: Yup.number().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

const messageSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  conversation_id: Yup.number().required(),
  message: Yup.string().required(),
  additional_metadata: Yup.object().optional(),
});

const addAgentResultToKBSchema = Yup.object().shape({
  result_ids: Yup.array().of(Yup.number().required()).min(1).required(),
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  deliverable_id: Yup.number().optional(),
  section_id: Yup.number().optional(),
});

export const filterKnowledgeBase = async (data: any) => {
  try {
    await filterKnowledgeBaseSchema.validate(data);

    const { trial_id, deliverable_id, ...params } = data;
    const response = await apbApiClient.get(`/my-trials/kb/list/${trial_id}`, {
      params,
    });

    return handleApiResponse(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to fetch protocol Knowledge Base",
    })?.data;
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while fetching protocol Knowledge Base");
  }
};

export const updateKnowledgeBase = async (params: {
  trial_id: number;
  kb_id: number;
  module_id?: number;
  deliverable_id?: number;
  section_id?: number;
  tags?: string[];
  notes?: string;
}) => {
  try {
    await updateKnowledgeBaseSchema.validate(params);

    const { trial_id, kb_id, module_id, deliverable_id, section_id, tags, notes } = params;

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
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while updating protocol knowledge base");
  }
};

const deleteKnowledgeBaseSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  kb_id: Yup.number().required(),
  module_id: Yup.number().optional(),
  deliverable_id: Yup.number().optional(),
  section_id: Yup.number().optional(),
});

export const deleteKnowledgeBase = async (params: {
  trial_id: number;
  kb_id: number;
  module_id?: number;
  deliverable_id?: number;
  section_id?: number;
}) => {
  try {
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
      defaultErrorMessage: "Failed to delete Knowledge base.",
    })?.data;
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while deleting Knowledge base.");
  }
};

export const enterResearchAgentChat = async (
  deliverableId: number,
  sectionId: number,
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/chat/enter/${deliverableId}/${sectionId}`,
    );

    return handleApiResponse(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to enter the ResearchAgent chat",
    })?.data;
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while entering the ResearchAgent chat");
  }
};

export const filterResearchAgentChatHistory = async (
  deliverableId: number,
  sectionId: number,
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/chat/history/${deliverableId}/${sectionId}`,
    );

    return handleApiResponse(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to fetch the ResearchAgent chat history",
    })?.data;
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while fetching the ResearchAgent chat history");
  }
};

export const addResearchAgentoToKB = async (data: {
  result_ids: number[];
  trial_id: number;
  module_id: number;
  deliverable_id?: number;
  section_id?: number;
}) => {
  try {
    await addAgentResultToKBSchema.validate(data);

    const { result_ids, trial_id, module_id, deliverable_id, section_id } = data;

    const params: Record<string, any> = {
      result_ids,
      trial_id,
      module_id,
    };
    if (deliverable_id !== undefined) params.deliverable_id = deliverable_id;
    if (section_id !== undefined) params.section_id = section_id;

    const response = await apbApiClient.post(
      `/my-trials/kb/research-agent/add`,
      null,
      { params },
    );

    return handleApiResponse(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to add research agent to knowledge base",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while adding research agent to knowledge base.");
  }
};

export const getResearchAgentResults = async (data: any) => {
  try {
    const { ...params } = data;
    const response = await apbApiClient.get(
      `/my-trials/kb/research-agent/list`,
      {
        params,
      },
    );

    return handleApiResponse(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to fetch research agent results",
    })?.data;
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while fetching research agent results");
  }
};
