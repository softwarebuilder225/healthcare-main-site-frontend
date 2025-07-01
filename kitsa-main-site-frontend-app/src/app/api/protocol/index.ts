import * as Yup from "yup";
import portalClient from "../portalClient";

const protocolRepositoryDashboardSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
});

const protocolRepositoryAddSchema = Yup.object().shape({
  source: Yup.string().required(),
});

const protocolRepositoryUpdateSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
});

const protocolRepositoryDeleteSchema = Yup.object().shape({
  protocol_id: Yup.number().required(),
});

const protocolSponsorTrialsDashboardSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  org_id: Yup.number().required(),
  status: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

const protocolSponsorTrialsAddSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
});

const protocolSponsorTrialsDetailSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
});

const protocolSponsorTrialsDeleteSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
});

const protocolScenarioDashboardSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  trial_id: Yup.string().required(),
});

const protocolScenarioAddSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
});

const protocolScenarioDeleteSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  scenario_id: Yup.number().required(),
});

const protocolScenarioDetailSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  scenario_id: Yup.number().required(),
});

const protocolRelevantDashboardSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  scenario_id: Yup.number().required(),
});

const protocolRelevantAddSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  scenario_id: Yup.number().required(),
  protocol_ids: Yup.array()
    .of(Yup.array().length(2).of(Yup.number().required()))
    .required(),
});

const protocolRelevantDeleteSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  scenario_id: Yup.number().required(),
  protocol_id: Yup.array().length(2).of(Yup.number().required()).required(),
});

const protocolAnalysisMedicalSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  scenario_id: Yup.string().required(),
  criteria_type: Yup.string().required(),
  criteria_id: Yup.number().required(),
});

const protocolAnalysisGenerateCriteriaSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  scenario_id: Yup.string().required(),
});

const protocolAnalysisStatusUpdateSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  scenario_id: Yup.number().required(),
  criteria_type: Yup.string().required(),
  criteria_id: Yup.number().required(),
  criteria_text_uq: Yup.string().required(),
});

// ==============================|| PROTOCOL - FUNCTION ||============================== //

const protocolRepositoryDashboard = async (data: any) => {
  try {
    await protocolRepositoryDashboardSchema.validate(data);
    const response = await portalClient.post(
      "/protocol/repository/dashboard",
      data
    );
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception ||
          "Failed to fetch protocol repository dashboard"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching protocol repository dashboard"
      );
    }
  }
};

const protocolRepositoryAdd = async (data: any) => {
  try {
    await protocolRepositoryAddSchema.validate(data);
    const response = await portalClient.post("/protocol/repository/add", data);
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to add protocol repository"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding protocol repository"
      );
    }
  }
};

const protocolRepositoryUpdate = async (data: any) => {
  try {
    await protocolRepositoryUpdateSchema.validate(data);
    const response = await portalClient.post(
      "/protocol/repository/update",
      data
    );
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to update protocol repository"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating protocol repository"
      );
    }
  }
};

const protocolRepositoryDelete = async (data: any) => {
  try {
    await protocolRepositoryDeleteSchema.validate(data);
    const response = await portalClient.post(
      "/protocol/repository/delete",
      data
    );
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to delete protocol repository"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting protocol repository"
      );
    }
  }
};

const protocolSponsorTrialsDashboard = async (data: any) => {
  try {
    await protocolSponsorTrialsDashboardSchema.validate(data);
    const { org_id, ...queryParams } = data;
    const response = await portalClient.get(`/protocol/list/${org_id}`, {
      params: {
        ...queryParams,
        sort_by: queryParams.sort_by || "updated_at",
        sort_dir: queryParams.sort_dir || "desc",
      },
    });
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to fetch sponsor trials dashboard"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching sponsor trials dashboard"
      );
    }
  }
};

const protocolSponsorTrialsAdd = async (data: any) => {
  try {
    await protocolSponsorTrialsAddSchema.validate(data);
    const response = await portalClient.post(
      "/protocol/sponsor_trials/add",
      data
    );
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to add sponsor trial");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding sponsor trial"
      );
    }
  }
};

const protocolSponsorTrialsDetail = async (data: any) => {
  try {
    await protocolSponsorTrialsDetailSchema.validate(data);
    const response = await portalClient.post(
      "/protocol/sponsor_trials/detail",
      data
    );
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to fetch sponsor trial detail"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching sponsor trial detail"
      );
    }
  }
};

const protocolSponsorTrialsDelete = async (data: any) => {
  try {
    await protocolSponsorTrialsDeleteSchema.validate(data);
    const response = await portalClient.post(
      "/protocol/sponsor_trials/delete",
      data
    );
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to delete sponsor trial"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting sponsor trial"
      );
    }
  }
};

const protocolScenarioDashboard = async (data: any) => {
  try {
    await protocolScenarioDashboardSchema.validate(data);
    const response = await portalClient.post(
      "/protocol/scenario/dashboard",
      data
    );
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to fetch scenario dashboard"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching scenario dashboard"
      );
    }
  }
};

const protocolScenarioAdd = async (data: any) => {
  try {
    await protocolScenarioAddSchema.validate(data);
    const response = await portalClient.post("/protocol/scenario/add", data);
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to add scenario");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while adding scenario");
    }
  }
};

const protocolScenarioDelete = async (data: any) => {
  try {
    await protocolScenarioDeleteSchema.validate(data);
    const response = await portalClient.post("/protocol/scenario/delete", data);
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to delete scenario");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting scenario");
    }
  }
};

const protocolScenarioDetail = async (data: any) => {
  try {
    await protocolScenarioDetailSchema.validate(data);
    const response = await portalClient.post("/protocol/scenario/detail", data);
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to fetch scenario detail"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching scenario detail"
      );
    }
  }
};

const protocolRelevantDashboard = async (data: any) => {
  try {
    await protocolRelevantDashboardSchema.validate(data);
    const response = await portalClient.post(
      "/protocol/scenario/relevant/dashboard",
      data
    );
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to fetch relevant dashboard"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching relevant dashboard"
      );
    }
  }
};

const protocolRelevantAdd = async (data: any) => {
  try {
    await protocolRelevantAddSchema.validate(data);
    const response = await portalClient.post(
      "/protocol/scenario/relevant/add",
      data
    );
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to add relevant protocol"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding relevant protocol"
      );
    }
  }
};

const protocolRelevantDelete = async (data: any) => {
  try {
    await protocolRelevantDeleteSchema.validate(data);
    const response = await portalClient.post(
      "/protocol/scenario/relevant/delete",
      data
    );
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to delete relevant protocol"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting relevant protocol"
      );
    }
  }
};

const protocolAnalysisMedical = async (data: any) => {
  try {
    await protocolAnalysisMedicalSchema.validate(data);
    const response = await portalClient.post(
      "/protocol/analysis/medical",
      data
    );
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to fetch analysis medical"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching analysis medical"
      );
    }
  }
};

const protocolAnalysisGenerateCriteria = async (data: any) => {
  try {
    await protocolAnalysisGenerateCriteriaSchema.validate(data);
    const response = await portalClient.post(
      "/protocol/analysis/generate_criteria",
      data
    );
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to generate analysis criteria"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while generating analysis criteria"
      );
    }
  }
};

const protocolAnalysisStatusUpdate = async (data: any) => {
  try {
    await protocolAnalysisStatusUpdateSchema.validate(data);
    const response = await portalClient.post(
      "/protocol/analysis/status_update",
      data
    );
    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to update analysis status"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating analysis status"
      );
    }
  }
};

export {
  protocolRepositoryDashboard,
  protocolRepositoryAdd,
  protocolRepositoryUpdate,
  protocolRepositoryDelete,
  protocolSponsorTrialsDashboard,
  protocolSponsorTrialsAdd,
  protocolSponsorTrialsDetail,
  protocolSponsorTrialsDelete,
  protocolScenarioAdd,
  protocolScenarioDashboard,
  protocolScenarioDetail,
  protocolScenarioDelete,
  protocolRelevantDashboard,
  protocolRelevantAdd,
  protocolRelevantDelete,
  protocolAnalysisMedical,
  protocolAnalysisGenerateCriteria,
  protocolAnalysisStatusUpdate,
};
