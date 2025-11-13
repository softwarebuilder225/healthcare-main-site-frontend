import * as Yup from "yup";
import apiClient from "../client";

// Schema definitions
const dashboardSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
});

const kitsaAdminOrgAddSchema = Yup.object().shape({
  org_type: Yup.string().required(),
  org_userid: Yup.string().required(),
  org_info: Yup.object().shape({
    org_name: Yup.string(),
    website: Yup.string(),
    address1: Yup.string(),
    address2: Yup.string(),
    city: Yup.string(),
    state: Yup.string(),
    zip_code: Yup.string(),
    country: Yup.object(),
    phone: Yup.string(),
  }),
});

const kitsaAdminAddCognitoSchema = Yup.object().shape({
  new_user_email: Yup.string().required(),
});

const kitsaAdminAddDbSchema = Yup.object().shape({
  new_user_email: Yup.string().required(),
  cognito_id: Yup.string().required(),
});

const kitsaAdminUserUpdateSchema = Yup.object().shape({
  org_id: Yup.string().required(),
  group_ids: Yup.array().required(),
  new_user_email: Yup.string(),
  new_user_id: Yup.string(),
});

const kitsaAdminUserInfoUpdateSchema = Yup.object().shape({
  user_id: Yup.string().required(),
  user_info: Yup.object().shape({
    first_name: Yup.string().nullable(),
    last_name: Yup.string().nullable(),
    phone: Yup.string().nullable(),
  }),
});

const kitsaAdminChangeUserDisplayNameSchema = Yup.object().shape({
  display_name: Yup.string().required(),
  user_id: Yup.string().required(),
  org_id: Yup.string().required(),
});

const kitsaAdminUserDeleteSchema = Yup.object().shape({
  user_id: Yup.string().required(),
  org_id: Yup.string().required(),
});

const kitsaAdminIEDashboardSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
});

const kitsaAdminIEPreProcessDetailSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  version_id: Yup.number().required(),
  processed_criteria: Yup.string(),
});

const kitsaAdminIEPreProcessNextSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
});

const kitsaAdminIESplitDetailSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  version_id: Yup.number().required(),
});

const kitsaAdminIESplitEditSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  version_id: Yup.number().required(),
  criteria: Yup.array().optional(),
});

const kitsaAdminIESplitGenerateSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  version_id: Yup.number().required(),
  source_criteria: Yup.string().optional(),
  confirm: Yup.boolean().required(),
});

const kitsaAdminIECQMDetailSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  version_id: Yup.number().required(),
});

const kitsaAdminIECQMEditSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  version_id: Yup.number().required(),
  criteria: Yup.array().required(),
});

const kitsaAdminIECQMGenerateSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  version_id: Yup.number().required(),
});

const kaIEGlobalQueriesLoadSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  version_id: Yup.number().required(),
});

const kaIEGlobalQueriesSaveSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  version_id: Yup.number().required(),
});

const kaIELocalQueriesLoadSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  version_id: Yup.number().required(),
});

const kaIELocalQueriesSaveSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  version_id: Yup.number().required(),
});

const kitsaAdminSmartJobsDashboardSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  orgIDs: Yup.array(Yup.string().required()).optional(),
  nctIDs: Yup.array(Yup.string().required()).optional(),
  statuses: Yup.array(Yup.string().required()).optional(),
  versionID: Yup.number().optional(),
  jobID: Yup.number().optional(),
});

const kitsaAdminSmartJobsPipelineSchema = Yup.object().shape({
  action: Yup.string().required(),
  orgID: Yup.string().required(),
  nctID: Yup.string().required(),
  versionID: Yup.number().required(),
  jobID: Yup.number().required(),
});

const kitsaAdminKitsaTrialsDashboardSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
});

const kitsaAdminKitsaTrialsAddUpdateSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
});

const kitsaAdminKitsaTrialsDetailSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  version_id: Yup.number().required(),
});

const kitsaAdminKitsaTrialsDeleteSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  version_id: Yup.number().required(),
});

const kitsaAdminEhrPipelineDashboardSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  ehr_filter_list: Yup.array(Yup.string()),
  org_filter_list: Yup.array(Yup.string()),
});

const kitsaAdminEhrPipelineDetailsSchema = Yup.object().shape({
  ehr: Yup.string().required(),
  org_id: Yup.string().required(),
  job_id: Yup.number().required(),
});

const kitsaAdminEhrPipelineRunJobSchema = Yup.object().shape({
  ehr: Yup.string().required(),
  org_id: Yup.string().required(),
  job_id: Yup.string().optional(),
  operation: Yup.array(Yup.string().required()).required(),
  since_days: Yup.string().optional(),
  cpu: Yup.number().optional(),
  memory: Yup.number().optional(),
});

const kitsaAdminKitsaTrialsUpdateSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  version_id: Yup.number().required(),
});

// Interface definitions
interface DashboardData {
  page: number;
  limit: number;
}

interface OrgAddData {
  org_type: string;
  org_userid: string;
  org_info: {
    org_name?: string;
    website?: string;
    address1?: string;
    address2?: string;
    city?: string;
    state?: string;
    zip_code?: string;
    country?: any;
    phone?: string;
  };
}

interface AddCognitoData {
  new_user_email: string;
}

interface AddDbData {
  new_user_email: string;
  cognito_id: string;
}

interface UserUpdateData {
  org_id: string;
  group_ids: string[];
  new_user_email?: string;
  new_user_id?: string;
}

interface UserInfoUpdateData {
  user_id: string;
  user_info: {
    first_name: string | null;
    last_name: string | null;
    phone: string | null;
  };
}

interface ChangeUserDisplayNameData {
  display_name: string;
  user_id: string;
  org_id: string;
}

interface UserDeleteData {
  user_id: string;
  org_id: string;
}

interface IEPreProcessDetailData {
  nct_id: string;
  version_id: number;
  processed_criteria?: string;
}

interface IEPreProcessNextData {
  nct_id: string;
}

interface IESplitDetailData {
  nct_id: string;
  version_id: number;
}

interface IESplitEditData {
  nct_id: string;
  version_id: number;
  criteria?: any[];
}

interface IESplitGenerateData {
  nct_id: string;
  version_id: number;
  source_criteria?: string;
  confirm: boolean;
}

interface IECQMDetailData {
  nct_id: string;
  version_id: number;
}

interface IECQMEditData {
  nct_id: string;
  version_id: number;
  criteria: any[];
}

interface IECQMGenerateData {
  nct_id: string;
  version_id: number;
}

interface IEGlobalQueriesData {
  nct_id: string;
  version_id: number;
}

interface IELocalQueriesData {
  trial_id: number;
  version_id: number;
}

interface SmartJobsDashboardData {
  page: number;
  limit: number;
  orgIDs?: string[];
  nctIDs?: string[];
  statuses?: string[];
  versionID?: number;
  jobID?: number;
}

interface SmartJobsPipelineData {
  action: string;
  orgID: string;
  nctID: string;
  versionID: number;
  jobID: number;
}

interface KitsaTrialsDetailData {
  trial_id: string;
  version_id: number;
}

interface EhrPipelineDashboardData {
  page: number;
  limit: number;
  ehr_filter_list?: string[];
  org_filter_list?: string[];
}

interface EhrPipelineDetailsData {
  ehr: string;
  org_id: string;
  job_id: number;
}

interface EhrPipelineRunJobData {
  ehr: string;
  org_id: string;
  job_id?: string;
  operation: string[];
  since_days?: string;
  cpu?: number;
  memory?: number;
}

// API functions
export const kitsaAdminOrgManagementDashboard = async (data: DashboardData) => {
  try {
    await dashboardSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/iam/org/dashboard",
      data
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to fetch org management dashboard"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching org management dashboard"
      );
    }
  }
};

export const kitsaAdminOrgAdd = async (data: OrgAddData) => {
  try {
    await kitsaAdminOrgAddSchema.validate(data);
    const response = await apiClient.post("/kitsa_admin/iam/org/add", data);
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to add organization");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while adding organization");
    }
  }
};

export const kitsaAdminUserManagementDashboard = async (
  data: DashboardData
) => {
  try {
    await dashboardSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/iam/user/dashboard",
      data
    );
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to fetch user management dashboard"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching user management dashboard"
      );
    }
  }
};

export const kitsaAdminUserAdd = async (
  data: UserUpdateData & AddCognitoData
) => {
  try {
    const addCognitoData: AddCognitoData = {
      new_user_email: data.new_user_email,
    };
    await kitsaAdminAddCognitoSchema.validate(addCognitoData);
    const cognitoResponse = await apiClient.post(
      "/users/iam/cognito/add",
      addCognitoData
    );

    if (!cognitoResponse.data?.cognito_id) {
      throw new Error("Cognito user creation failed: cognito_id not found.");
    }

    const addDbData: AddDbData = {
      new_user_email: data.new_user_email,
      cognito_id: cognitoResponse.data.cognito_id,
    };
    await kitsaAdminAddDbSchema.validate(addDbData);
    const dbResponse = await apiClient.post(
      "/kitsa_admin/iam/user/add",
      addDbData
    );

    if (!dbResponse?.data?.user_id) {
      throw new Error("Database user creation failed: user_id not found.");
    }

    const updateUserGroupData: UserUpdateData = {
      new_user_id: dbResponse.data.user_id,
      group_ids: data.group_ids,
      org_id: data.org_id,
      new_user_email: data.new_user_email,
    };
    await kitsaAdminUserUpdateSchema.validate(updateUserGroupData);
    const userGroupResponse = await apiClient.post(
      "/kitsa_admin/iam/user/update_user_group",
      updateUserGroupData
    );

    if (userGroupResponse.status === 200) {
      return userGroupResponse.data;
    } else {
      throw new Error(
        userGroupResponse.data.exception || "Failed to update user group"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while adding user");
    }
  }
};

export const kitsaAdminUserUpdate = async (data: UserUpdateData) => {
  try {
    await kitsaAdminUserUpdateSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/iam/user/update_user_group",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to update user");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while updating user");
    }
  }
};

export const kitsaAdminUserInfoUpdate = async (data: UserInfoUpdateData) => {
  try {
    await kitsaAdminUserInfoUpdateSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/iam/user/info_update",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to update user info");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while updating user info");
    }
  }
};

export const kitsaAdminChangeUserDisplayName = async (
  data: ChangeUserDisplayNameData
) => {
  try {
    await kitsaAdminChangeUserDisplayNameSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/iam/user/change_display_name",
      data
    );
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to change user display name"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while changing user display name"
      );
    }
  }
};

export const kitsaAdminUserDelete = async (data: UserDeleteData) => {
  try {
    await kitsaAdminUserDeleteSchema.validate(data);
    const response = await apiClient.post("/kitsa_admin/iam/user/delete", data);
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to delete user");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting user");
    }
  }
};

export const kitsaAdminIEDashboard = async (data: DashboardData) => {
  try {
    await kitsaAdminIEDashboardSchema.validate(data);
    const response = await apiClient.post("/kitsa_admin/ie/dashboard", data);
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to fetch IE dashboard");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching IE dashboard"
      );
    }
  }
};

export const kitsaAdminIEPreProcessDetail = async (
  data: IEPreProcessDetailData
) => {
  try {
    await kitsaAdminIEPreProcessDetailSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/ie/pre_process/detail",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to fetch pre-process detail"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching pre-process detail"
      );
    }
  }
};

export const kitsaAdminIEPreProcessNext = async (
  data: IEPreProcessNextData
) => {
  try {
    await kitsaAdminIEPreProcessNextSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/ie/pre_process/next",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to process next");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while processing next");
    }
  }
};

export const kitsaAdminIESplitDetail = async (data: IESplitDetailData) => {
  try {
    await kitsaAdminIESplitDetailSchema.validate(data);
    const response = await apiClient.post("/kitsa_admin/ie/split/detail", data);
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to fetch split detail");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching split detail"
      );
    }
  }
};

export const kitsaAdminIESplitEdit = async (data: IESplitEditData) => {
  try {
    await kitsaAdminIESplitEditSchema.validate(data);
    const response = await apiClient.post("/kitsa_admin/ie/split/edit", data);
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to edit split");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while editing split");
    }
  }
};

export const kitsaAdminIESplitGenerate = async (data: IESplitGenerateData) => {
  try {
    await kitsaAdminIESplitGenerateSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/ie/split/generate",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to generate split");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while generating split");
    }
  }
};

export const kitsaAdminIECQMDetail = async (data: IECQMDetailData) => {
  try {
    await kitsaAdminIECQMDetailSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/ie/criteria_query_map/detail",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to fetch CQM detail");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while fetching CQM detail");
    }
  }
};

export const kitsaAdminIECQMEdit = async (data: IECQMEditData) => {
  try {
    await kitsaAdminIECQMEditSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/ie/criteria_query_map/edit",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to edit CQM");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while editing CQM");
    }
  }
};

export const kitsaAdminIECQMGenerate = async (data: IECQMGenerateData) => {
  try {
    await kitsaAdminIECQMGenerateSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/ie/criteria_query_map/generate",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to generate CQM");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while generating CQM");
    }
  }
};

export const kaIEGlobalQueriesLoad = async (data: IEGlobalQueriesData) => {
  try {
    await kaIEGlobalQueriesLoadSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/ie/queries/global/dashboard",
      data
    );
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to load global queries");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while loading global queries"
      );
    }
  }
};

export const kaIEGlobalQueriesSave = async (data: IEGlobalQueriesData) => {
  try {
    await kaIEGlobalQueriesSaveSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/ie/queries/global/save",
      data
    );
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to save global queries");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while saving global queries"
      );
    }
  }
};

export const kaIELocalQueriesLoad = async (data: IELocalQueriesData) => {
  try {
    await kaIELocalQueriesLoadSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/ie/queries/local/dashboard",
      data
    );
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to load local queries");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while loading local queries"
      );
    }
  }
};

export const kaIELocalQueriesSave = async (data: IELocalQueriesData) => {
  try {
    await kaIELocalQueriesSaveSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/ie/queries/local/save",
      data
    );
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to save local queries");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while saving local queries"
      );
    }
  }
};

export const kitsaAdminSmartJobsDashboard = async (
  data: SmartJobsDashboardData
) => {
  try {
    await kitsaAdminSmartJobsDashboardSchema.validate(data);
    const {
      page,
      limit,
      orgIDs: org_filter_list = [],
      nctIDs: nct_id_filter_list = [],
      statuses: status_filter_list = [],
      versionID: version_id = null,
      jobID: job_id = null,
    } = data;

    const response = await apiClient.post("/kitsa_admin/smart_jobs/dashboard", {
      page,
      limit,
      org_filter_list,
      nct_id_filter_list,
      status_filter_list,
      version_id,
      job_id,
    });

    const responseData = response.data;
    if (responseData?.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to fetch smart jobs dashboard"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching smart jobs dashboard"
      );
    }
  }
};

export const kitsaAdminSmartJobsPipeline = async (
  data: SmartJobsPipelineData
) => {
  try {
    await kitsaAdminSmartJobsPipelineSchema.validate(data);
    const {
      action,
      orgID: org_id,
      nctID: nct_id,
      versionID: version_id,
      jobID: job_id,
    } = data;

    let endpoint;
    switch (action) {
      case "basic":
        endpoint = "/sm/pipeline/basic";
        break;
      case "interim":
        endpoint = "/sm/pipeline/interim";
        break;
      case "embed":
        endpoint = "/sm/ehr/embed";
        break;
      case "get_relevant_info":
        endpoint = "/sm/ehr/get_relevant_info";
        break;
      default:
        throw new Error(`Invalid action: ${action}`);
    }

    const response = await apiClient.post(endpoint, {
      org_id,
      nct_id,
      version_id,
      job_id,
    });

    const responseData = response.data;
    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to process pipeline");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while processing pipeline");
    }
  }
};

export const kitsaAdminKitsaTrialsDashboard = async (data: DashboardData) => {
  try {
    await kitsaAdminKitsaTrialsDashboardSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/kitsa_trials/dashboard",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to fetch kitsa trials dashboard"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching kitsa trials dashboard"
      );
    }
  }
};

export const kitsaAdminKitsaTrialsAddUpdate = async (data: {
  trial_id: string;
}) => {
  try {
    await kitsaAdminKitsaTrialsAddUpdateSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/kitsa_trials/add_update",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to add/update kitsa trial"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding/updating kitsa trial"
      );
    }
  }
};

export const kitsaAdminKitsaTrialsDetail = async (
  data: KitsaTrialsDetailData
) => {
  try {
    await kitsaAdminKitsaTrialsDetailSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/kitsa_trials/detail",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to fetch kitsa trial detail"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching kitsa trial detail"
      );
    }
  }
};

export const kitsaAdminKitsaTrialsDelete = async (
  data: KitsaTrialsDetailData
) => {
  try {
    await kitsaAdminKitsaTrialsDeleteSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/kitsa_trials/delete",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to delete kitsa trial");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting kitsa trial"
      );
    }
  }
};

export const kitsaAdminKitsaTrialsUpdate = async (
  data: KitsaTrialsDetailData
) => {
  try {
    await kitsaAdminKitsaTrialsUpdateSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/kitsa_trials/update",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to update kitsa trial");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating kitsa trial"
      );
    }
  }
};

export const kitsaAdminIERefreshSource = async () => {
  try {
    const response = await apiClient.post("/kitsa_admin/ie/refresh_source");
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to refresh source");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while refreshing source");
    }
  }
};

export const kitsaAdminEhrPipelineDashbaord = async (
  data: EhrPipelineDashboardData
) => {
  try {
    await kitsaAdminEhrPipelineDashboardSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/pipelines/ehr_etl/dashboard",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to fetch EHR pipeline dashboard"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching EHR pipeline dashboard"
      );
    }
  }
};

export const kitsaAdminEhrPipelineDetails = async (
  data: EhrPipelineDetailsData
) => {
  try {
    await kitsaAdminEhrPipelineDetailsSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/pipelines/ehr_etl/details",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to fetch EHR pipeline details"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching EHR pipeline details"
      );
    }
  }
};

export const kitsaAdminEhrPipelineRun = async (data: EhrPipelineRunJobData) => {
  try {
    await kitsaAdminEhrPipelineRunJobSchema.validate(data);
    const response = await apiClient.post(
      "/kitsa_admin/pipelines/ehr_etl/run",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to run EHR pipeline");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while running EHR pipeline"
      );
    }
  }
};
