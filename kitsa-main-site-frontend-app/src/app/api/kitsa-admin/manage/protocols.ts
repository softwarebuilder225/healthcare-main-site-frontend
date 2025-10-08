import * as Yup from "yup";
import { apbApiClient } from "../../client";

const filterProtocolsSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  org_id: Yup.number().optional().nullable(),
  trial_id: Yup.string().optional().nullable(),
  status: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

// Schema definitions
const createProtocolSchema = Yup.object().shape({
  org_id: Yup.number().required(),
  workflow_definition_id: Yup.number().required(),
  trial_id: Yup.string().required(),
  protocol_version_name: Yup.string().required(),
  role: Yup.string().optional().default("owner"),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  // Trial information fields
  trial_title: Yup.string().optional(),
  conditions: Yup.array().of(Yup.string()).optional(),
  background_scientific: Yup.string().optional(),
  trial_rationale: Yup.string().optional(),
  trial_constraints: Yup.string().optional(),
  target_demographic: Yup.object().optional(),
  primary_indication: Yup.string().optional(),
  study_phase: Yup.string().optional(),
  study_type: Yup.string().optional(),
  intervention_model: Yup.string().optional(),
  primary_purpose: Yup.string().optional(),
  study_design: Yup.object().optional(),
});

const adminProtocolsUpdateSchema = Yup.object().shape({
  org_id: Yup.number().required(),
  protocol_id: Yup.number().required(),
  status: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

const protocolTeamMemberSchema = Yup.object().shape({
  org_id: Yup.number().required(),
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
  org_id: Yup.number().required(),
  protocol_id: Yup.number().required(),
  user_ids: Yup.array().of(Yup.string().required()),
});

export const adminFilterProtocols = async (data: any) => {
  try {
    await filterProtocolsSchema.validate(data);
    const { ...queryParams } = data;
    const response = await apbApiClient.get(`/manage/protocols/list`, {
      params: {
        ...queryParams,
        sort_by: queryParams.sort_by || "updated_at",
        sort_dir: queryParams.sort_dir || "desc",
      },
    });

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch protocols");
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

export const adminCreateProtocol = async (data: any) => {
  try {
    await createProtocolSchema.validate(data);
    const response = await apbApiClient.post("/manage/protocols/add", data);
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to add protocol");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while adding protocol");
    }
  }
};

export const adminDeleteProtocol = async (
  orgId: number,
  protocolId: number
) => {
  try {
    const response = await apbApiClient.delete(
      `/manage/protocols/delete/${orgId}/${protocolId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to delete protocol");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting protocol");
    }
  }
};

export const adminProtocolsUpdate = async (data: any) => {
  try {
    await adminProtocolsUpdateSchema.validate(data);
    const { org_id, protocol_id } = data;
    const response = await apbApiClient.put(
      `/manage/protocols/update/${org_id}/${protocol_id}`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to update protocol");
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

export const adminProtocolsDetail = async (
  orgId: number,
  protocolId: number
) => {
  try {
    const response = await apbApiClient.get(
      `/manage/protocols/detail/${orgId}/${protocolId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch protocol details");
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

export const adminCreateProtocolMember = async (data: any) => {
  try {
    await protocolTeamMemberSchema.validate(data);
    const { org_id, protocol_id } = data;
    const response = await apbApiClient.post(
      `/manage/protocols/team/${org_id}/${protocol_id}/add`,
      data
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to add member to protocol");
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

export const adminUpdateProtocolMember = async (data: any) => {
  try {
    await protocolTeamMemberSchema.validate(data);
    const { org_id, protocol_id } = data;
    const response = await apbApiClient.put(
      `/manage/protocols/team/${org_id}/${protocol_id}/update`,
      data
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to update member from protocol");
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

export const adminDeleteProtocolMember = async (data: any) => {
  try {
    await deleteProtocolTeamMemberSchema.validate(data);
    const { org_id, protocol_id } = data;
    const response = await apbApiClient.put(
      `/manage/protocols/team/${org_id}/${protocol_id}/delete`,
      data
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to delete member from protocol");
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
