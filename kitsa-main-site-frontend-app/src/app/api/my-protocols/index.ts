import * as Yup from "yup";
import apiClient, { apbApiClient, portalClient } from "../client";

// Schema definition
const myProtocolsEditSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
  trial_id: Yup.string().nullable(),
  protocol_version_name: Yup.string().nullable(),
  status: Yup.string().nullable(),
  tags: Yup.array().of(Yup.string()).nullable(),
  notes: Yup.string().nullable(),
  // Trial information fields
  trial_title: Yup.string().nullable(),
  conditions: Yup.array().of(Yup.string()).nullable(),
  trial_info: Yup.string().nullable(),
  primary_indication: Yup.string().nullable(),
  study_phase: Yup.string().nullable(),
  study_type: Yup.string().nullable(),
  intervention_model: Yup.string().nullable(),
  primary_purpose: Yup.string().nullable(),
  study_design: Yup.object().nullable(),
});

const myProtocolsUpdateSchema = Yup.object().shape({
  protocol_id: Yup.string().required(),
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

const createProtocolSectionSchema = Yup.object().shape({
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

const editProtocolSectionSchema = Yup.object().shape({
  protocol_id: Yup.string().required(),
  section_id: Yup.string().required(),
  // section_type: Yup.string().optional(),
  title: Yup.string().optional(),
  additional_background: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  status: Yup.string().optional(),
});

const updateProtocolSectionSchema = Yup.object().shape({
  protocol_id: Yup.string().required(),
  section_id: Yup.string().required(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  status: Yup.string().optional(),
});

const updateProtocolSectionMemberSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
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

const myProtocolsDetailSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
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

const filterProtocolSectionsSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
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

const TrialFinderSmartSearchSchema = Yup.object().shape({
  all_keywords: Yup.array().default([]),
  gender: Yup.array().default([]),
  age_range: Yup.object().default({}),
  page: Yup.number().default(0).required(),
  limit: Yup.number().default(10).required(),
  query: Yup.string().default(""),
});

const MyTrialsDetailsSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
});

const MyTrialsUpdateDetailsSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  note: Yup.string(),
  status: Yup.string(),
  tags: Yup.array(),
});

const MyTrialsAddUpdateTrialSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  add_update: Yup.string().required(),
});

const MyTrialsStatisticsSchema = Yup.object().shape({
  all_keywords: Yup.string().default(""),
  gender: Yup.array().default([]),
  age_range: Yup.object().default({}),
});

const MyTrialsDashboardSchema = Yup.object().shape({
  all_keywords: Yup.string().default(""),
  gender: Yup.array().default([]),
  age_range: Yup.object().default({}),
  page: Yup.number().default(0).required(),
  limit: Yup.number().default(10).required(),
  status: Yup.array().default(["active", "prospect", "null"]),
  org_id: Yup.string().required(),
});

const MyTrialsAddExistingTrialsSchema = Yup.object().shape({
  nct_id_list: Yup.array().required(),
  org_id_list: Yup.array(),
  trial_source: Yup.string(),
});

const MyTrialsDeleteTrialsSchema = Yup.object().shape({
  nct_id_list: Yup.array().required(),
});

const MyTrialsRequestSmartmatchSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
});

const MyTrialsCriteriaDashboardSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  version_id: Yup.number(),
  criteria_weights: Yup.object(),
});

// Interface definitions
interface TrialFinderSmartSearchData {
  all_keywords?: string[];
  gender?: string[];
  page: number;
  limit: number;
  query?: string;
}

interface MyTrialsDetailsData {
  nct_id: string;
}

interface MyTrialsUpdateDetailsData {
  nct_id: string;
  note?: string;
  status?: string;
  tags?: any[];
}

interface MyTrialsAddUpdateTrialData {
  nct_id: string;
  add_update: string;
}

interface MyTrialsStatisticsData {
  all_keywords?: string;
  gender?: string[];
  age_range?: Record<string, any>;
}

interface MyTrialsDashboardData {
  all_keywords?: string;
  gender?: string[];
  age_range?: Record<string, any>;
  page: number;
  limit: number;
  status?: string[];
  org_id: string;
}

interface MyTrialsAddExistingTrialsData {
  nct_id_list: string[];
  org_id_list?: string[];
  trial_source?: string;
}

interface MyTrialsDeleteTrialsData {
  nct_id_list: string[];
}

interface MyTrialsRequestSmartmatchData {
  nct_id: string;
}

interface MyTrialsCriteriaDashboardData {
  nct_id: string;
  version_id?: number;
  criteria_weights?: Record<string, any>;
}

interface Coordinates {
  lat: number;
  lng: number;
}

interface MyProtocolsEditData {
  protocol_id: number;
  trial_id?: string;
  protocol_version_name?: string;
  status?: string;
  tags?: string[];
  notes?: string;
  trial_title?: string;
  conditions?: string[];
  trial_info?: string;
  primary_indication?: string;
  study_phase?: string;
  study_type?: string;
  intervention_model?: string;
  primary_purpose?: string;
  study_design?: Record<string, any>;
}

// API functions
export const myProtocolsEdit = async (data: MyProtocolsEditData) => {
  try {
    await myProtocolsEditSchema.validate(data);
    const { protocol_id, ...editData } = data;
    const response = await apbApiClient.put(
      `/protocol/edit/${protocol_id}`,
      editData
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to edit protocol");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while editing protocol");
    }
  }
};

export const myProtocolsUpdate = async (data: any) => {
  try {
    await myProtocolsUpdateSchema.validate(data);
    const { protocol_id } = data;
    const response = await apbApiClient.put(
      `/protocol/update/${protocol_id}`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to update protocol");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while updating protocol");
    }
  }
};

export const myProtocolsDetail = async (data: any) => {
  try {
    await myProtocolsDetailSchema.validate(data);
    const { protocol_id } = data;
    const response = await apbApiClient.get(`/protocol/detail/${protocol_id}`);

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to fetch protocol details");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching protocol details"
      );
    }
  }
};

export const createProtocolMember = async (data: any) => {
  try {
    await protocolTeamMemberSchema.validate(data);
    const { protocol_id: protocolId } = data;
    const response = await apbApiClient.post(
      `/protocol/team/${protocolId}/add`,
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
      `/protocol/team/${protocolId}/update`,
      data
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to update member from protocol");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating member from protocol"
      );
    }
  }
};

export const deleteProtocolMember = async (data: any) => {
  try {
    await deleteProtocolTeamMemberSchema.validate(data);
    const { protocol_id: protocolId } = data;
    const response = await apbApiClient.put(
      `/protocol/team/${protocolId}/delete`,
      data
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to delete member from protocol");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting member from protocol"
      );
    }
  }
};

// Protocol sections
export const filterProtocolSections = async (data: any) => {
  try {
    await filterProtocolSectionsSchema.validate(data);
    const { ...queryParams } = data;
    const response = await apbApiClient.get(`/protocol/section/list`, {
      params: {
        ...queryParams,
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

export const createProtocolSection = async (data: any) => {
  try {
    await createProtocolSectionSchema.validate(data);
    const response = await apbApiClient.post(`/protocol/section/add`, data);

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

export const retrieveProtocolSection = async (
  protocolId: number,
  sectionId: number
) => {
  try {
    const response = await apbApiClient.get(
      `/protocol/detail/${protocolId}/${sectionId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to fetch protocol section details");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching protocol section details"
      );
    }
  }
};

export const editProtocolSection = async (data: any) => {
  try {
    await editProtocolSectionSchema.validate(data);
    const { protocol_id, section_id } = data;
    const response = await apbApiClient.put(
      `/protocol/edit/${protocol_id}/${section_id}`,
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

export const updateProtocolSection = async (data: any) => {
  try {
    await updateProtocolSectionSchema.validate(data);
    const { protocol_id, section_id } = data;
    const response = await apbApiClient.put(
      `/protocol/update/${protocol_id}/${section_id}`,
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

export const updateProtocolSectionMembers = async (data: any) => {
  try {
    await updateProtocolSectionMemberSchema.validate(data);
    const { protocol_id, section_id } = data;
    const response = await apbApiClient.put(
      `/protocol/section/update-members/${protocol_id}/${section_id}`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to update protocol section members");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating protocol section members"
      );
    }
  }
};

export const deleteProtocolSection = async (
  protocolId: number,
  sectionId: number
) => {
  try {
    const response = await apbApiClient.delete(
      `/protocol/delete/${protocolId}/${sectionId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to delete protocol section");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting protocol section"
      );
    }
  }
};

/** Protocol section content APIs */
export const retrieveProtocolSectionContent = async (
  protocolId: number,
  sectionId: number,
  versionId: number | null = null
) => {
  try {
    const response = await apbApiClient.get(
      `/protocol/content/detail/${protocolId}/${sectionId}${
        versionId ? "?content_version_id=" + versionId : ""
      }`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to fetch protocol section content details");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching protocol section content details"
      );
    }
  }
};

export const updateProtocolSectionContentLock = async (data: any) => {
  try {
    await updateContentLockSchema.validate(data);

    const { protocol_id, section_id, content_version_id, action } = data;
    const response = await apbApiClient.put(
      `/protocol/content/lock-status/${protocol_id}/${section_id}/${content_version_id}`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error(`Failed to ${action} content`);
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        `An unexpected error occurred while updating content lock status.`
      );
    }
  }
};

export const updateProtocolSectionContent = async (data: any) => {
  try {
    await updateContentSchema.validate(data);

    const { protocol_id, section_id, content_version_id } = data;
    const response = await apbApiClient.put(
      `protocol/content/update/${protocol_id}/${section_id}/${content_version_id}`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error(`Failed to update content`);
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        `An unexpected error occurred while updating content status.`
      );
    }
  }
};

/** Workflow management */
export const retrieveWorkflowDetails = async (
  protocolId: number,
  sectionId: number
) => {
  try {
    const response = await apbApiClient.get(
      `/protocol/workflow/detail/${protocolId}/${sectionId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to retrieve workflow details");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while retrieving workflow details"
      );
    }
  }
};

export const updateWorkflowStatus = async (data: any) => {
  try {
    await updateWorkflowStatusSchema.validate(data);

    const { protocol_id, section_id, content_version_id } = data;
    const response = await apbApiClient.put(
      `protocol/workflow/status-update/${protocol_id}/${section_id}/${content_version_id}`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error(`Failed to update workflow status`);
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        `An unexpected error occurred while updating workflow status status.`
      );
    }
  }
};

export const updateWorkflowStageEditability = async (
  protocolId: number,
  sectionId: number,
  stageId: number,
  isEditable: boolean
) => {
  try {
    const response = await apbApiClient.put(
      `protocol/section/update-workflow-stage-instance/${protocolId}/${sectionId}/${stageId}`,
      {
        protocol_id: protocolId,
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
        throw new Error(`Failed to update workflow stage editability`);
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        `An unexpected error occurred while updating workflow stage editability.`
      );
    }
  }
};

export const retrieveWorkflowActivities = async (
  protocolId: number,
  sectionId: number
) => {
  try {
    const response = await apbApiClient.get(
      `/protocol/workflow/event-logs/${protocolId}/${sectionId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to retrieve workflow activities");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while retrieving workflow activities"
      );
    }
  }
};

/** Chat APIs */
export const filterProtocolSectionChatHistory = async (data: any) => {
  try {
    await filterChatHistorySchema.validate(data);
    const { protocol_id, section_id } = data;
    const response = await apbApiClient.get(
      `/protocol/chat/history/${protocol_id}/${section_id}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to fetch chat history");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching chat history"
      );
    }
  }
};

export const enterProtocolSectionChat = async (data: any) => {
  try {
    await filterChatHistorySchema.validate(data);

    const { protocol_id, section_id } = data;
    const response = await apbApiClient.get(
      `/protocol/chat/enter/${protocol_id}/${section_id}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to enter chat");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while entering chat");
    }
  }
};

export const getProtocolConverstion = async (
  protocolId: number,
  conversationID: number
) => {
  try {
    const response = await apbApiClient.get(
      `/protocol/chat/detail/${protocolId}/${conversationID}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to fetch chat");
      }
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

export const streamConversation = async (data: any) => {
  try {
    await messageSchema.validate(data);

    const { conversation_id: conversationId } = data;
    const response = await apbApiClient.post(
      `/protocol/chat/stream/${conversationId}`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to start conversation streaming");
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

    const { protocol_id, section_id } = data;
    const response = await apbApiClient.post(
      `/protocol/chat/start/${protocol_id}/${section_id}?force_new=${
        data.force_new
      }&title=${data?.title || ""}&message_limit=${data.message_limit}`,
      {}
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to start conversation streaming");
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

export const deleteConversation = async (
  protocolId: number,
  conversationId: number
) => {
  try {
    const response = await apbApiClient.delete(
      `/protocol/chat/delete/${protocolId}/${conversationId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to delete conversation.");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting a conversation."
      );
    }
  }
};

export const checkConversationStatus = async (
  protocolId: number,
  conversationId: number
) => {
  try {
    const response = await apbApiClient.get(
      `/protocol/chat/status/${protocolId}/${conversationId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to check conversation status");
      }
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while checking conversation status"
      );
    }
  }
};

export const sendMessage = async (data: any) => {
  try {
    await messageSchema.validate(data);

    const { conversation_id: conversationId } = data;
    const response = await apbApiClient.post(
      `/protocol/chat/send/${conversationId}`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else {
        throw new Error("Failed to send message");
      }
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

export const trialFinderSmartSearch = async (
  data: TrialFinderSmartSearchData
) => {
  try {
    await TrialFinderSmartSearchSchema.validate(data);
    const response = await apiClient.get("/trial_finder/smart_search", {
      params: data,
    });
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to fetch filter values");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while performing smart search"
      );
    }
  }
};

export const trialFinderTrialDetails = async (data: MyTrialsDetailsData) => {
  try {
    await MyTrialsDetailsSchema.validate(data);
    const response = await portalClient.post(
      "/trial_finder/trial_details",
      data
    );
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching trial details"
      );
    }
  }
};

export const myTrialsAddUpdateTrial = async (
  data: MyTrialsAddUpdateTrialData
) => {
  try {
    await MyTrialsAddUpdateTrialSchema.validate(data);
    const response = await portalClient.post(
      "/my_trials/add_update_trial",
      data
    );
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding/updating trial"
      );
    }
  }
};

export const myTrialsStatistics = async (data: MyTrialsStatisticsData) => {
  try {
    await MyTrialsStatisticsSchema.validate(data);
    const response = await portalClient.post("/my_trials/statistics", data);
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching trial statistics"
      );
    }
  }
};

export const myTrialsDashboard = async (data: MyTrialsDashboardData) => {
  try {
    await MyTrialsDashboardSchema.validate(data);
    const { org_id, ...queryParams } = data;
    const response = await portalClient.get(`/protocol/dashboard/${org_id}`, {
      params: queryParams,
    });
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while fetching trials");
    }
  }
};

export const myTrialsAddExistingTrials = async (
  data: MyTrialsAddExistingTrialsData
) => {
  try {
    await MyTrialsAddExistingTrialsSchema.validate(data);
    const response = await portalClient.post(
      "/my_trials/add_existing_trials",
      data
    );
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding existing trials"
      );
    }
  }
};

export const myTrialsDetails = async (data: MyTrialsDetailsData) => {
  try {
    await MyTrialsDetailsSchema.validate(data);
    const response = await portalClient.post("/my_trials/trial_details", data);
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to fetch trial details");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching trial details"
      );
    }
  }
};

export const myTrialsUpdateDetails = async (
  data: MyTrialsUpdateDetailsData
) => {
  try {
    await MyTrialsUpdateDetailsSchema.validate(data);
    const response = await portalClient.post(
      "/my_trials/update_trial_details",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to update trial details");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating trial details"
      );
    }
  }
};

export const myTrialsDeleteTrials = async (data: MyTrialsDeleteTrialsData) => {
  try {
    await MyTrialsDeleteTrialsSchema.validate(data);
    const response = await portalClient.post("/my_trials/delete_trials", data);
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting trials");
    }
  }
};

export const myTrialsRequestSmartmatch = async (
  data: MyTrialsRequestSmartmatchData
) => {
  try {
    await MyTrialsRequestSmartmatchSchema.validate(data);
    const response = await portalClient.post(
      "/my_trials/request_smart_match",
      data
    );
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while requesting smart match"
      );
    }
  }
};

export const myTrialsCriteriaDashboard = async (
  data: MyTrialsCriteriaDashboardData
) => {
  try {
    await MyTrialsCriteriaDashboardSchema.validate(data);
    const response = await portalClient.post(
      "/my_trials/criteria/dashboard",
      data
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to fetch criteria dashboard"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching criteria dashboard"
      );
    }
  }
};

export const getCoordinatesFromAddress = async (
  address: string
): Promise<Coordinates> => {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const apiUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
    address
  )}&key=${apiKey}`;

  try {
    const response = await portalClient.get(apiUrl);
    const { results } = response.data;

    if (results.length > 0) {
      const { lat, lng } = results[0].geometry.location;
      return { lat, lng };
    } else {
      throw new Error("No results found for the address.");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while getting coordinates");
    }
  }
};
