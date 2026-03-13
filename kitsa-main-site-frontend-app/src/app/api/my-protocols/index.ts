import * as Yup from "yup";
import { apbApiClient } from "../client";

// Schema definition
const myTrialsDetailSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
});

const myProtocolsDashboardSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  trial_id: Yup.string().optional(),
  status: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

const lockStageSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
  stage_id: Yup.number().required(),
});

const unlockStageSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
  stage_id: Yup.number().required(),
});

const updateContentSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
  stage_id: Yup.number().required(),
  content_id: Yup.number().required(),
  content_text: Yup.string().required(),
});

const advanceStageSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
  current_stage_id: Yup.number().required(),
  target_stage_id: Yup.number().required(),
  action: Yup.string().required(),
  comments: Yup.string().optional(),
});

const filterChatHistorySchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
});

const messageSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  conversation_id: Yup.number().required(),
  user_id: Yup.number().default(0),
  message: Yup.string().required(),
  additional_metadata: Yup.object().optional(),
});

const startChatSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
  force_new: Yup.boolean().required().default(true),
  title: Yup.string().optional(),
  message_limit: Yup.number().optional(),
});

// Direct workflow content (block-based) schemas
const directContentAddSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
  title: Yup.string().nullable().optional(),
  content: Yup.string().required(),
  block_type: Yup.string().oneOf(["text", "table", "list"]).optional(),
  sequence_order: Yup.number().optional(),
  is_ai_generated: Yup.boolean().optional(),
});

const directContentSaveSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
  block_id: Yup.number().required(),
  title: Yup.string().nullable().optional(),
  content: Yup.string().required(),
  block_type: Yup.string().oneOf(["text", "table", "list"]).optional(),
});

const directContentReorderSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  module_id: Yup.number().required(),
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
  ordered_block_ids: Yup.array().of(Yup.number().required()).min(1).required(),
});

export const myTrialsDetail = async (data: any) => {
  try {
    await myTrialsDetailSchema.validate(data);
    const { trial_id } = data;
    const response = await apbApiClient.get(`/my-trials/detail/${trial_id}`);

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to fetch my trials details");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching my trials details",
      );
    }
  }
};

export const listComponentsSections = async (sectionId: number) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/components/sections/${sectionId}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to fetch components sections");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching components sections",
      );
    }
  }
};

export const getContentDetail = async (
  trialId: number,
  moduleId: number,
  deliverableId: number,
  sectionId: number,
  stageId: number,
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/workflow/approval/content/detail/${trialId}/${moduleId}/${deliverableId}/${sectionId}/${stageId}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to fetch my trials section content details");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching my trials section content details",
      );
    }
  }
};

export const lockStage = async (data: any) => {
  try {
    await lockStageSchema.validate(data);

    const { deliverable_id, section_id, stage_id } = data;
    const response = await apbApiClient.post(
      `/my-trials/workflow/approval/stage/lock/${deliverable_id}/${section_id}/${stage_id}`,
      data,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error(`Failed to lock stage.`);
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(`An unexpected error occurred while locking stage.`);
    }
  }
};

export const unlockStage = async (data: any) => {
  try {
    await unlockStageSchema.validate(data);

    const { deliverable_id, section_id, stage_id } = data;
    const response = await apbApiClient.delete(
      `/my-trials/workflow/approval/stage/lock/${deliverable_id}/${section_id}/${stage_id}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error(`Failed to unlock stage.`);
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(`An unexpected error occurred while unlocking stage.`);
    }
  }
};

export const updateContent = async (data: any) => {
  try {
    await updateContentSchema.validate(data);

    const { deliverable_id, section_id, stage_id, content_id } = data;
    const response = await apbApiClient.put(
      `/my-trials/workflow/approval/content/save/${deliverable_id}/${section_id}/${stage_id}/${content_id}`,
      data,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error(`Failed to update my trials content`);
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        `An unexpected error occurred while updating my trials content status.`,
      );
    }
  }
};

export const getSectionWorkflow = async (
  trialId: number,
  moduleId: number,
  deliverableId: number,
  sectionId: number,
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/workflow/section/workflow/${trialId}/${moduleId}/${deliverableId}/${sectionId}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to get section workflow");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while getting section workflow",
      );
    }
  }
};

/** Add a new direct content block to a section. */
export const addDirectContentBlock = async (data: any) => {
  try {
    await directContentAddSchema.validate(data);

    const { trial_id, module_id, deliverable_id, section_id, ...payload } =
      data;

    const response = await apbApiClient.post(
      `/my-trials/workflow/direct/add/${trial_id}/${module_id}/${deliverable_id}/${section_id}`,
      payload,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to add direct content block");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding direct content block.",
      );
    }
  }
};

/** Save updates to an existing direct content block. */
export const saveDirectContentBlock = async (data: any) => {
  try {
    await directContentSaveSchema.validate(data);

    const {
      trial_id,
      module_id,
      deliverable_id,
      section_id,
      block_id,
      ...payload
    } = data;

    const response = await apbApiClient.put(
      `/my-trials/workflow/direct/save/${trial_id}/${module_id}/${deliverable_id}/${section_id}/${block_id}`,
      payload,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to save direct content block");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while saving direct content block.",
      );
    }
  }
};

/** Soft-delete a direct content block (sets is_current = false). */
export const deleteDirectContentBlock = async (params: {
  trial_id: number;
  module_id: number;
  deliverable_id: number;
  section_id: number;
  block_id: number;
}) => {
  const { trial_id, module_id, deliverable_id, section_id, block_id } = params;

  try {
    const response = await apbApiClient.delete(
      `/my-trials/workflow/direct/delete/${trial_id}/${module_id}/${deliverable_id}/${section_id}/${block_id}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to delete direct content block");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting direct content block.",
      );
    }
  }
};

/** Reorder direct content blocks within a section. */
export const reorderDirectContentBlocks = async (data: any) => {
  try {
    await directContentReorderSchema.validate(data);

    const {
      trial_id,
      module_id,
      deliverable_id,
      section_id,
      ...payload
    } = data;

    const response = await apbApiClient.put(
      `/my-trials/workflow/direct/reorder/${trial_id}/${module_id}/${deliverable_id}/${section_id}`,
      payload,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to reorder direct content blocks");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while reordering direct content blocks.",
      );
    }
  }
};

export const advanceStage = async (data: {
  deliverable_id: number;
  section_id: number;
  current_stage_id: number;
  target_stage_id: number;
  action: string;
  comments: string | null;
}) => {
  try {
    await advanceStageSchema.validate(data);

    const response = await apbApiClient.post(
      `/my-trials/workflow/approval/stage/advance/${data.deliverable_id}/${data.section_id}`,
      data,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error(`Failed to update my trials workflow status`);
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        `An unexpected error occurred while updating my trials workflow status status.`,
      );
    }
  }
};

export const getActivityList = async (
  trialId: number,
  moduleId: number,
  deliverableId: number,
  sectionId: number,
  stageId: number,
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/workflow/approval/activity/list/${trialId}/${moduleId}/${deliverableId}/${sectionId}/${stageId}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to retrieve my trials workflow activities");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while retrieving my trials workflow activities",
      );
    }
  }
};

export const getActivityDetail = async (
  associationId: number,
  trialId: number,
  moduleId: number,
  deliverableId: number,
  sectionId: number,
  stageId: number,
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/workflow/approval/activity/detail/${associationId}/${trialId}/${moduleId}/${deliverableId}/${sectionId}/${stageId}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error(
          "Failed to retrieve my trials workflow activity details",
        );
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while retrieving my trials workflow activity details",
      );
    }
  }
};

/** Chat APIs */
export const filterProtocolSectionChatHistory = async (data: any) => {
  try {
    await filterChatHistorySchema.validate(data);
    const { deliverable_id, section_id } = data;
    const response = await apbApiClient.get(
      `/my-trials/chat/history/${deliverable_id}/${section_id}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to fetch my trials chat history");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching my trials chat history",
      );
    }
  }
};

export const enterProtocolSectionChat = async (data: any) => {
  try {
    await filterChatHistorySchema.validate(data);

    const { deliverable_id, section_id } = data;
    const response = await apbApiClient.get(
      `/my-trials/chat/enter/${deliverable_id}/${section_id}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to enter my trials chat");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while entering my trials chat",
      );
    }
  }
};

export const getProtocolConverstion = async (
  deliverableId: number,
  conversationID: number,
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/chat/detail/${deliverableId}/${conversationID}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to fetch my trials chat");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching my trials chat",
      );
    }
  }
};

export const startNewChat = async (data: any) => {
  try {
    await startChatSchema.validate(data);

    const { deliverable_id, section_id } = data;
    const response = await apbApiClient.post(
      `/my-trials/chat/start/${deliverable_id}/${section_id}?force_new=${
        data.force_new
      }&title=${data?.title || ""}&message_limit=${data.message_limit}`,
      {},
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to start my trials conversation streaming");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while starting my trials chat streaming.",
      );
    }
  }
};

export const deleteConversation = async (
  deliverableId: number,
  conversationId: number,
) => {
  try {
    const response = await apbApiClient.delete(
      `/my-trials/chat/delete/${deliverableId}/${conversationId}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to delete my trials conversation.");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting a my trials conversation.",
      );
    }
  }
};

export const sendMessage = async (data: any) => {
  try {
    await messageSchema.validate(data);

    const { conversation_id: conversationId } = data;
    const response = await apbApiClient.post(
      `/my-trials/chat/send/${conversationId}`,
      data,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to send my trials message");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while sending my trials message.",
      );
    }
  }
};
