import * as Yup from "yup";
import { apbApiClient } from "../client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

const addAgentResultToKBSchema = Yup.object().shape({
  result_ids: Yup.array().of(Yup.number().required()).min(1).required(),
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  deliverable_id: Yup.number().optional(),
  section_id: Yup.number().optional(),
});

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
    handleApiError(
      error,
      "An unexpected error occurred while entering the ResearchAgent chat",
    );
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
    handleApiError(
      error,
      "An unexpected error occurred while fetching the ResearchAgent chat history",
    );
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

    const { result_ids, trial_id, module_id, deliverable_id, section_id } =
      data;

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
    handleApiError(
      error,
      "An unexpected error occurred while adding research agent to knowledge base.",
    );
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
    handleApiError(
      error,
      "An unexpected error occurred while fetching research agent results",
    );
  }
};
