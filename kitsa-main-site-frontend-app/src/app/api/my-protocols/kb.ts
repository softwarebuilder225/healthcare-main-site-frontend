import * as Yup from "yup";
import { apbApiClient } from "../client";

const filterKnowledgeBaseSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  protocol_id: Yup.number().required(),
  document_name: Yup.string().optional(),
  source_type: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

const updateKnowledgeBaseSchema = Yup.object().shape({
  protocol_id: Yup.string().required(),
  knowledge_base_id: Yup.number().required(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

const messageSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
  conversation_id: Yup.number().required(),
  message: Yup.string().required(),
  additional_metadata: Yup.object().optional(),
});

const addAgentResultToKBSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
  conversation_id: Yup.number().required(),
  agent_result_ids: Yup.array().of(Yup.number().required()).required(),
});

const startChatSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
  force_new: Yup.boolean().required().default(true),
  title: Yup.string().optional(),
  message_limit: Yup.number().optional(),
});

export const filterKnowledgeBase = async (data: any) => {
  try {
    await filterKnowledgeBaseSchema.validate(data);

    const { protocol_id, ...params } = data;
    const response = await apbApiClient.get(
      `/protocol/knowledge-base/protocol/${protocol_id}`,
      {
        params,
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch protocol Knowledge Base");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching protocol Knowledge Base"
      );
    }
  }
};

export const updateKnowledgeBase = async (data: any) => {
  try {
    await updateKnowledgeBaseSchema.validate(data);
    const { protocol_id, knowledge_base_id } = data;
    const response = await apbApiClient.put(
      `/protocol/knowledge-base/update/${protocol_id}/${knowledge_base_id}`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to update protocol knowledge base");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating protocol knowledge base"
      );
    }
  }
};

export const deleteKnowledgeBase = async (
  protocolId: number,
  knowledgeBaseId: number
) => {
  try {
    const response = await apbApiClient.delete(
      `/protocol/knowledge-base/delete/${protocolId}/${knowledgeBaseId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to delete Knowledge base.");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting Knowledge base."
      );
    }
  }
};

export const enterResearchAgentChat = async (
  protocolId: number,
  sectionId: number
) => {
  try {
    const response = await apbApiClient.get(
      `/protocol/chat/enter/${protocolId}/${sectionId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to enter the ResearchAgent chat");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while entering the ResearchAgent chat"
      );
    }
  }
};

export const startNewKBChat = async (data: any) => {
  try {
    await startChatSchema.validate(data);

    const { protocol_id } = data;
    const response = await apbApiClient.post(
      `/protocol/knowledge-base/chat/start/${protocol_id}?force_new=${
        data.force_new
      }&title=${data?.title || ""}&message_limit=${data.message_limit}`,
      {}
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to start conversation streaming");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while starting chat streaming."
      );
    }
  }
};

export const filterResearchAgentChatHistory = async (
  protocolId: number,
  sectionId: number
) => {
  try {
    const response = await apbApiClient.get(
      `/protocol/chat/history/${protocolId}/${sectionId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch the ResearchAgent chat history");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching the ResearchAgent chat history"
      );
    }
  }
};

export const getResearchAgentConverstionDetail = async (
  protocolId: number,
  conversationID: number
) => {
  try {
    const response = await apbApiClient.get(
      `/protocol/knowledge-base/chat/detail/${protocolId}/${conversationID}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch chat");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while fetching chat");
    }
  }
};

export const sendMessageToResearchAgent = async (data: any) => {
  try {
    await messageSchema.validate(data);

    const { conversation_id: conversationId } = data;
    const response = await apbApiClient.post(
      `/protocol/knowledge-base/chat/send/${conversationId}`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to send message");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while sending message.");
    }
  }
};

export const addAgentResultsToKnowledgeBase = async (data: any) => {
  try {
    await addAgentResultToKBSchema.validate(data);

    const { protocol_id, conversation_id } = data;
    const response = await apbApiClient.post(
      `/protocol/knowledge-base/add/${protocol_id}/conversation/${conversation_id}`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to add to knowledge");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding to knowledge."
      );
    }
  }
};

export const getKnowledgeBaseAgentResults = async (
  protocolId: number,
  conversationId: number
) => {
  try {
    const response = await apbApiClient.get(
      `/protocol/knowledge-base/agent-results/protocol/${protocolId}/conversation/${conversationId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch protocol Knowledge Base Agent results");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching protocol Knowledge Base Agent results"
      );
    }
  }
};
