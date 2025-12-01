import * as Yup from "yup";
import apiClient, { apbApiClient, portalClient } from "../client";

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
        .required()
    )
    .required(),
});

const deleteProtocolTeamMemberSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
  user_ids: Yup.array().of(Yup.string().required()),
});

const createMyTrialsSectionSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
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
      })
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

const filterMyTrialsSectionsSchema = Yup.object().shape({
  deliverable_id: Yup.number().required(),
});

const updateContentLockSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
  section_id: Yup.number().required(),
  content_version_id: Yup.number().required(),
  action: Yup.string().required().oneOf(["lock", "unlock"]),
});

const updateContentSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
  section_id: Yup.number().required(),
  content_version_id: Yup.number().required(),
  content: Yup.string().required(),
});

const updateWorkflowStatusSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
  section_id: Yup.number().required(),
  content_version_id: Yup.number().required(),
  workflow_action: Yup.object().required(),
  comments: Yup.string().optional(),
});

const filterChatHistorySchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
  section_id: Yup.number().required(),
});

const messageSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
  conversation_id: Yup.number().required(),
  user_id: Yup.number().default(0),
  message: Yup.string().required(),
  additional_metadata: Yup.object().optional(),
});

const startChatSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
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
      data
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
      data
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
        "An unexpected error occurred while fetching my trials details"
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
      data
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
        "An unexpected error occurred while adding member to protocol"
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
      data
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
        "An unexpected error occurred while updating member from my trials"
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
      data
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
        "An unexpected error occurred while deleting member from my trials"
      );
    }
  }
};

// Protocol sections
export const filterMyTrialsSections = async (data: any) => {
  try {
    await filterMyTrialsSectionsSchema.validate(data);
    const { ...queryParams } = data;
    const response = await apbApiClient.get(`/my-trials/section/list`, {
      params: {
        ...queryParams,
      },
    });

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
        "An unexpected error occurred while fetching my trials sections"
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
        "An unexpected error occurred while creating the new protocol section"
      );
    }
  }
};

export const retrieveMyTrialsSection = async (
  deliverableId: number,
  sectionId: number
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/section/detail/${deliverableId}/${sectionId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to fetch my trials section details");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching my trials section details"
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
      data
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
        "An unexpected error occurred while updating protocol section"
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
      data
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
        "An unexpected error occurred while updating my trials section"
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
      data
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
        "An unexpected error occurred while updating my trials section members"
      );
    }
  }
};

export const deleteMyTrialsSection = async (
  deliverableId: number,
  sectionId: number
) => {
  try {
    const response = await apbApiClient.delete(
      `/my-trials/section/delete/${deliverableId}/${sectionId}`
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
        "An unexpected error occurred while deleting my trials section"
      );
    }
  }
};

/** Protocol section content APIs */
export const retrieveProtocolSectionContent = async (
  deliverableId: number,
  sectionId: number,
  versionId: number | null = null
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/content/detail/${deliverableId}/${sectionId}${
        versionId ? "?content_version_id=" + versionId : ""
      }`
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
        "An unexpected error occurred while fetching my trials section content details"
      );
    }
  }
};

export const updateProtocolSectionContentLock = async (data: any) => {
  try {
    await updateContentLockSchema.validate(data);

    const { deliverable_id, section_id, content_version_id, action } = data;
    const response = await apbApiClient.put(
      `/my-trials/content/lock-status/${deliverable_id}/${section_id}/${content_version_id}`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error(`Failed to ${action} my trials content`);
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        `An unexpected error occurred while updating my trials content lock status.`
      );
    }
  }
};

export const updateProtocolSectionContent = async (data: any) => {
  try {
    await updateContentSchema.validate(data);

    const { deliverable_id, section_id, content_version_id } = data;
    const response = await apbApiClient.put(
      `/my-trials/content/update/${deliverable_id}/${section_id}/${content_version_id}`,
      data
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
        `An unexpected error occurred while updating my trials content status.`
      );
    }
  }
};

/** Workflow management */
export const retrieveWorkflowDetails = async (
  deliverableId: number,
  sectionId: number
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/workflow/detail/${deliverableId}/${sectionId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to retrieve my trials workflow details");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while retrieving my trials workflow details"
      );
    }
  }
};

export const updateWorkflowStatus = async (data: any) => {
  try {
    await updateWorkflowStatusSchema.validate(data);

    const { deliverable_id, section_id, content_version_id } = data;
    const response = await apbApiClient.put(
      `/my-trials/workflow/status-update/${deliverable_id}/${section_id}/${content_version_id}`,
      data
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
        `An unexpected error occurred while updating my trials workflow status status.`
      );
    }
  }
};

export const updateWorkflowStageEditability = async (
  deliverableId: number,
  sectionId: number,
  stageId: number,
  isEditable: boolean
) => {
  try {
    const response = await apbApiClient.put(
      `/my-trials/section/update-workflow-stage-instance/${deliverableId}/${sectionId}/${stageId}`,
      {
        deliverable_id: deliverableId,
        section_id: sectionId,
        workflow_stage_id: stageId,
        is_editable: isEditable,
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error(
          `Failed to update my trials workflow stage editability`
        );
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        `An unexpected error occurred while updating my trials workflow stage editability.`
      );
    }
  }
};

export const retrieveWorkflowActivities = async (
  deliverableId: number,
  sectionId: number
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/workflow/event-logs/${deliverableId}/${sectionId}`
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
        "An unexpected error occurred while retrieving my trials workflow activities"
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
      `/my-trials/chat/history/${deliverable_id}/${section_id}`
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
        "An unexpected error occurred while fetching my trials chat history"
      );
    }
  }
};

export const enterProtocolSectionChat = async (data: any) => {
  try {
    await filterChatHistorySchema.validate(data);

    const { deliverable_id, section_id } = data;
    const response = await apbApiClient.get(
      `/my-trials/chat/enter/${deliverable_id}/${section_id}`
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
        "An unexpected error occurred while entering my trials chat"
      );
    }
  }
};

export const getProtocolConverstion = async (
  deliverableId: number,
  conversationID: number
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/chat/detail/${deliverableId}/${conversationID}`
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
        "An unexpected error occurred while fetching my trials chat"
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
      data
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
        "An unexpected error occurred while starting chat streaming."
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
      {}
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
        "An unexpected error occurred while starting my trials chat streaming."
      );
    }
  }
};

export const deleteConversation = async (
  deliverableId: number,
  conversationId: number
) => {
  try {
    const response = await apbApiClient.delete(
      `/my-trials/chat/delete/${deliverableId}/${conversationId}`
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
        "An unexpected error occurred while deleting a my trials conversation."
      );
    }
  }
};

export const checkConversationStatus = async (
  deliverableId: number,
  conversationId: number
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/chat/status/${deliverableId}/${conversationId}`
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
        "An unexpected error occurred while checking my trials conversation status"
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
      data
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
        "An unexpected error occurred while sending my trials message."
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
