import * as Yup from "yup";
import { apbApiClient } from "../client";

// Schema definition
const myTrialsEditSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
});

const myTrialsUpdateSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  status: Yup.string().optional(),
});

const protocolTeamMemberSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
  team_members: Yup.array()
    .of(
      Yup.object()
        .shape({
          user_id: Yup.number().required(),
          role: Yup.string().required(),
          can_edit: Yup.boolean().required(),
          can_manage_team: Yup.boolean().required(),
        })
        .required(),
    )
    .required(),
});

const deleteProtocolTeamMemberSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
  user_ids: Yup.array().of(Yup.string().required()),
});

const createMyTrialsSectionSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  section_type: Yup.string().required(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  additional_background: Yup.string().optional(),
  workflow_assignments: Yup.object().shape({
    submit_member_ids: Yup.array().of(Yup.number()),
    review_member_ids: Yup.array().of(Yup.number()),
    approval_member_ids: Yup.array().of(Yup.number()),
  }),
});

const editMyTrialsSectionSchema = Yup.object().shape({
  deliverable_id: Yup.string().required(),
  section_id: Yup.string().required(),
  title: Yup.string().optional(),
  additional_background: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  status: Yup.string().optional(),
});

const updateMyTrialsSectionSchema = Yup.object().shape({
  deliverable_id: Yup.string().required(),
  section_id: Yup.string().required(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  status: Yup.string().optional(),
});

const updateProtocolSectionMemberSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
  section_id: Yup.number().required(),
  stage_updates: Yup.array()
    .of(
      Yup.object().shape({
        stage_id: Yup.number().required(),
        member_ids: Yup.array().of(Yup.number().required()),
      }),
    )
    .required(),
});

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
interface MyTrialsEditData {
  trial_id: string;
}

// API functions
export const myTrialsEdit = async (data: MyTrialsEditData) => {
  try {
    await myTrialsEditSchema.validate(data);
    const { trial_id } = data;
    const response = await apbApiClient.put(
      `/my-trials/edit/${trial_id}`,
      data,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to edit my trials");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while editing my trials");
    }
  }
};

export const myTrialsUpdate = async (data: any) => {
  try {
    await myTrialsUpdateSchema.validate(data);
    const { trial_id } = data;
    const response = await apbApiClient.put(
      `/my-trials/update/${trial_id}`,
      data,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to update my trials");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while updating my trials");
    }
  }
};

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

export const createProtocolMember = async (data: any) => {
  try {
    await protocolTeamMemberSchema.validate(data);
    const { protocol_id: protocolId } = data;
    const response = await apbApiClient.post(
      `/my-trials/team/${protocolId}/add`,
      data,
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to add member to protocol");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding member to protocol",
      );
    }
  }
};

export const updateProtocolMember = async (data: any) => {
  try {
    await protocolTeamMemberSchema.validate(data);
    const { protocol_id: protocolId } = data;
    const response = await apbApiClient.put(
      `/my-trials/team/${protocolId}/update`,
      data,
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to update member from my trials");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating member from my trials",
      );
    }
  }
};

export const deleteProtocolMember = async (data: any) => {
  try {
    await deleteProtocolTeamMemberSchema.validate(data);
    const { protocol_id: protocolId } = data;
    const response = await apbApiClient.put(
      `/my-trials/team/${protocolId}/delete`,
      data,
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to delete member from my trials");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting member from my trials",
      );
    }
  }
};

// Protocol sections
export const listMyTrialsSections = async (deliverableId: number) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/section/list/${deliverableId}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to fetch my trials sections");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching my trials sections",
      );
    }
  }
};

export const createMyTrialsSection = async (data: any) => {
  try {
    await createMyTrialsSectionSchema.validate(data);
    const response = await apbApiClient.post(`/my-trials/section/add`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to create protocol section");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while creating the new protocol section",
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

export const editMyTrialsSection = async (data: any) => {
  try {
    await editMyTrialsSectionSchema.validate(data);
    const { deliverable_id, section_id } = data;
    const response = await apbApiClient.put(
      `/my-trials/section/edit/${deliverable_id}/${section_id}`,
      data,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to update protocol section");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating protocol section",
      );
    }
  }
};

export const updateMyTrialsSection = async (data: any) => {
  try {
    await updateMyTrialsSectionSchema.validate(data);
    const { deliverable_id, section_id } = data;
    const response = await apbApiClient.put(
      `/my-trials/section/update/${deliverable_id}/${section_id}`,
      data,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to update my trials section");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating my trials section",
      );
    }
  }
};

export const updateProtocolSectionMembers = async (data: any) => {
  try {
    await updateProtocolSectionMemberSchema.validate(data);
    const { deliverable_id, section_id } = data;
    const response = await apbApiClient.put(
      `/my-trials/section/update-members/${deliverable_id}/${section_id}`,
      data,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to update my trials section members");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating my trials section members",
      );
    }
  }
};

export const deleteMyTrialsSection = async (
  deliverableId: number,
  sectionId: number,
) => {
  try {
    const response = await apbApiClient.delete(
      `/my-trials/section/delete/${deliverableId}/${sectionId}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to delete my trials section");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting my trials section",
      );
    }
  }
};

/** Protocol section content APIs */
export const getContentDetail = async (
  trialId: number,
  moduleId: number,
  deliverableId: number,
  sectionId: number,
  stageId: number,
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/workflow/content/detail/${trialId}/${moduleId}/${deliverableId}/${sectionId}/${stageId}`,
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
      `/my-trials/workflow/stage/lock/${deliverable_id}/${section_id}/${stage_id}`,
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
      `/my-trials/workflow/stage/lock/${deliverable_id}/${section_id}/${stage_id}`,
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
      `/my-trials/workflow/content/save/${deliverable_id}/${section_id}/${stage_id}/${content_id}`,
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

/** Workflow management */
export const getStageList = async (
  deliverableId: number,
  sectionId: number,
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/workflow/stage/list/${deliverableId}/${sectionId}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to get workflow stages list");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while getting workflow stages list",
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
      `/my-trials/workflow/stage/advance/${data.deliverable_id}/${data.section_id}`,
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

export const updateWorkflowStageEditability = async (
  deliverableId: number,
  sectionId: number,
  stageId: number,
  isEditable: boolean,
) => {
  try {
    const response = await apbApiClient.put(
      `/my-trials/section/update-workflow-stage-instance/${deliverableId}/${sectionId}/${stageId}`,
      {
        deliverable_id: deliverableId,
        section_id: sectionId,
        workflow_stage_id: stageId,
        is_editable: isEditable,
      },
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error(
          `Failed to update my trials workflow stage editability`,
        );
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        `An unexpected error occurred while updating my trials workflow stage editability.`,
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
      `/my-trials/workflow/activity/list/${trialId}/${moduleId}/${deliverableId}/${sectionId}/${stageId}`,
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
      `/my-trials/workflow/activity/detail/${associationId}/${trialId}/${moduleId}/${deliverableId}/${sectionId}/${stageId}`,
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

export const streamConversation = async (data: any) => {
  try {
    await messageSchema.validate(data);

    const { conversation_id: conversationId } = data;
    const response = await apbApiClient.post(
      `/my-trials/chat/stream/${conversationId}`,
      data,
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
        "An unexpected error occurred while starting chat streaming.",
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

export const checkConversationStatus = async (
  deliverableId: number,
  conversationId: number,
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/chat/status/${deliverableId}/${conversationId}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to check my trials conversation status");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while checking my trials conversation status",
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

export const myProtocolsDashboard = async (data: any) => {
  try {
    await myProtocolsDashboardSchema.validate(data);
    const { ...queryParams } = data;
    const response = await apbApiClient.get(`/protocol/list`, {
      params: {
        ...queryParams,
        sort_by: queryParams.sort_by || "updated_at",
        sort_dir: queryParams.sort_dir || "desc",
      },
    });

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to fetch protocols");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while fetching protocols");
    }
  }
};
