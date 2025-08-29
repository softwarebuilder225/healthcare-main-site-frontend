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

export const enterKnowledgeBaseMockChat = async (protocolId: number) => {
  try {
    // await filterChatHistorySchema.validate(data);

    // const { protocol_id, section_id } = data;
    // const response = await apbApiClient.get(
    //   `/protocol/chat/enter/${protocol_id}/${section_id}`
    // );

    // const responseData = response.data;

    // if (responseData?.status === "error") {
    //   throw new Error("Failed to enter chat");
    // }

    // return responseData?.data;
    return {
      conversation: {
        conversation_id: 5,
        protocol_id: protocolId,
        title: "Mock Conversation",
        status: "active",
      },
    };
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while entering chat");
    }
  }
};

export const fetchKnowledgeBaseMockConversations = async (
  protocolId: number
) => {
  try {
    // TODO: need to use the correct API later
    // const response = await apbApiClient.get(
    //   `/protocol/knowledge-base/agent/conversations/${protocolId}`
    // );

    // const responseData = response.data;

    // if (responseData?.status === "error") {
    //   throw new Error("Failed to fetch Knowledge Base conversations.");
    // }

    // return responseData?.data;
    return {
      conversations: [
        {
          conversation_id: 5,
          protocol_id: protocolId,
          title: "First Mock Conversation",
          status: "active",
        },

        {
          conversation_id: 6,
          protocol_id: protocolId,
          title: "Second Mock Conversation",
          status: "active",
        },
      ],
    };
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching Knowledge Base conversations."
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
