import * as Yup from "yup";
import apiClient from "../client";

// Schema definitions
const MyVolunteersDashboardSchema = Yup.object().shape({
  page: Yup.number().default(0).required(),
  limit: Yup.number().default(10).required(),
  conditions: Yup.string().optional().nullable(),
  conditions_not: Yup.boolean().optional().nullable(),
  minimum_age: Yup.number().optional().nullable(),
  maximum_age: Yup.number().optional().nullable(),
  gender: Yup.array()
    .of(Yup.string().oneOf(["male", "female", "other"]))
    .optional()
    .nullable(),
  race: Yup.array().optional().nullable(),
  ethnicity: Yup.array().optional().nullable(),
  tags: Yup.array().optional().nullable(),
  notes: Yup.string().optional().nullable(),
  medications: Yup.string().optional().nullable(),
  medications_not: Yup.boolean().optional().nullable(),
  last_seen_days: Yup.number().optional().nullable(),
  volunteer_name: Yup.string().optional().nullable(),
});

const MyVolunteersDetailsSchema = Yup.object().shape({
  volunteer_id: Yup.string().required(),
});

const MyVolunteersInfoSchema = Yup.object().shape({
  volunteer_id: Yup.string().required(),
  info: Yup.array().required(),
  relevant_info: Yup.object(),
});

const MyVolunteersQuerySchema = Yup.object().shape({
  conditions: Yup.array(
    Yup.object().shape({
      table: Yup.string().required(),
      column: Yup.string().required(),
      comparator: Yup.string().required(),
      value: Yup.mixed()
        .test(
          (value) =>
            typeof value === "string" ||
            (Array.isArray(value) &&
              value.every((item) => typeof item === "string"))
        )
        .required(),
    })
  ),
  operators: Yup.array(Yup.string().required()),
  leftBrackets: Yup.array(Yup.number().required()),
  rightBrackets: Yup.array(Yup.number().required()),
});

const MyVolunteersDeleteSchema = Yup.object().shape({
  volunteer_id_list: Yup.array().required(),
});

const addDummyVolunteersSchema = Yup.object().shape({});

const MyVolunteersStageUpdateSchema = Yup.object().shape({
  volunteer_id: Yup.string().required(),
  nct_id: Yup.string().required(),
  stage_id: Yup.string().required(),
  job_id: Yup.string(),
  version_id: Yup.string(),
});

const MyVolunteersStageStatusUpdateSchema = Yup.object().shape({
  volunteer_id: Yup.string().required(),
  nct_id: Yup.string().required(),
  stage_id: Yup.string().required(),
  stage_status_id: Yup.string().required(),
});

const MyVolunteersTrialDashboardSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  page: Yup.number(),
  limit: Yup.number(),
  job_id: Yup.string(),
  stage_id: Yup.string(),
});

const MyVolunteersActivityDashboardSchema = Yup.object().shape({
  volunteer_id: Yup.string().required(),
  nct_id: Yup.string().required(),
  page: Yup.number().default(0).required(),
  limit: Yup.number().default(10).required(),
});

const MyVolunteersActivityAddSchema = Yup.object().shape({
  volunteer_id: Yup.string().required(),
  nct_id: Yup.string().required(),
  activity_type: Yup.string().required(),
  activity_details: Yup.object().required(),
});

const MyVolunteersUploadReportSchema = Yup.object().shape({
  filename: Yup.string(),
});

const MyVolunteersDownloadReportSchema = Yup.object().shape({
  report_s3_key: Yup.string(),
});

const MyVolunteersUpdateDetailsSchema = Yup.object().shape({
  volunteer_id: Yup.string().required(),
  notes: Yup.string(),
  volunteer_list_names: Yup.array(),
  observation: Yup.string(),
  list_observation: Yup.boolean(),
  archive_observation: Yup.string(),
});

const MyVolunteersDSUploadSchema = Yup.object().shape({
  volunteer_id: Yup.string().required(),
});

const MyVolunteersDSAddSchema = Yup.object().shape({
  volunteer_id: Yup.string().required(),
});

const MyVolunteersDSDashboardSchema = Yup.object().shape({
  volunteer_id: Yup.string().required(),
  page: Yup.number().default(0).required(),
  limit: Yup.number().default(10).required(),
});

const MyVolunteersDSLastDataIdSchema = Yup.object().shape({
  volunteer_id: Yup.string().required(),
});

const MyVolunteersQueriesSaveSchema = Yup.object().shape({
  query_title: Yup.string().required(),
  query: Yup.object().required(),
});

const MyVolunteersQueriesEditSchema = Yup.object().shape({
  id: Yup.number().required(),
  query_title: Yup.string().required(),
  query: Yup.object().required(),
});

const MyVolunteersQueriesDeleteSchema = Yup.object().shape({
  id: Yup.number().required(),
});

// Interface definitions
interface MyVolunteersDashboardData {
  page: number;
  limit: number;
  conditions?: string;
}

interface MyVolunteersDetailsData {
  volunteer_id: string;
}

interface MyVolunteersInfoData {
  volunteer_id: string;
  info: any[];
  relevant_info?: any;
}

interface MyVolunteersQueryData {
  conditions: Array<{
    table: string;
    column: string;
    comparator: string;
    value: string | string[];
  }>;
  operators: string[];
  leftBrackets: number[];
  rightBrackets: number[];
}

interface MyVolunteersDeleteData {
  volunteer_id_list: any[];
}

interface MyVolunteersStageUpdateData {
  volunteer_id: string;
  nct_id: string;
  stage_id: string;
  job_id?: string;
  version_id?: string;
}

interface MyVolunteersStageStatusUpdateData {
  volunteer_id: string;
  nct_id: string;
  stage_id: string;
  stage_status_id: string;
}

interface MyVolunteersTrialDashboardData {
  nct_id: string;
  page?: number;
  limit?: number;
  job_id?: string;
  stage_id?: string;
}

interface MyVolunteersActivityDashboardData {
  volunteer_id: string;
  nct_id: string;
  page: number;
  limit: number;
}

interface MyVolunteersActivityAddData {
  volunteer_id: string;
  nct_id: string;
  activity_type: string;
  activity_details: any;
}

interface MyVolunteersUploadReportData {
  filename: string;
}

interface MyVolunteersDownloadReportData {
  report_s3_key: string;
}

interface MyVolunteersUpdateDetailsData {
  volunteer_id: string;
  notes?: string;
  volunteer_list_names?: any[];
  observation?: string;
  list_observation?: boolean;
  archive_observation?: string;
}

interface MyVolunteersDSUploadData {
  volunteer_id: string;
}

interface MyVolunteersDSAddData {
  volunteer_id: string;
}

interface MyVolunteersDSDashboardData {
  volunteer_id: string;
  page: number;
  limit: number;
}

interface MyVolunteersDSLastDataIdData {
  volunteer_id: string;
}

interface MyVolunteersQueriesSaveData {
  query_title: string;
  query: any;
}

interface MyVolunteersQueriesLoadData {
  page: number;
  limit: number;
}

interface MyVolunteersQueriesEditData {
  id: number;
  query_title: string;
  query: any;
}

interface MyVolunteersQueriesDeleteData {
  id: number;
}

// API functions
export const addDummyVolunteers = async (data: Record<string, any>) => {
  try {
    await addDummyVolunteersSchema.validate(data);
    const response = await apiClient.post(
      "/my_volunteers/add_volunteers",
      data
    );
    const responseData = response.data;

    if (responseData.status === "SUCCESS") {
      return responseData.message;
    } else {
      throw new Error(responseData.message || "Failed to add dummy volunteers");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding dummy volunteers"
      );
    }
  }
};

export const myVolunteersDashboard = async (data: any) => {
  try {
    await MyVolunteersDashboardSchema.validate(data);

    const params: Record<string, string | number | undefined> = {
      page: data.page,
      limit: data.limit,
      conditions: data?.conditions,
      conditions_not: data?.conditions_not,
      minimum_age: data?.minimum_age,
      maximum_age: data?.maximum_age,
      gender: data?.gender,
      race: data?.race,
      ethnicity: data?.ethnicity,
      tags: data?.tags,
      notes: data?.notes,
      medications: data?.medications,
      medications_not: data?.medications_not,
      last_seen_days: data?.last_seen_days,
      volunteer_name: data?.volunteer_name,
    };
    const response = await apiClient.get("/volunteers/list", params);
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching volunteers dashboard"
      );
    }
  }
};

export const myVolunteersDetails = async (data: MyVolunteersDetailsData) => {
  try {
    await MyVolunteersDetailsSchema.validate(data);
    const response = await apiClient.post(
      "/my_volunteers/volunteer_details",
      data
    );
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to fetch volunteer details"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching volunteer details"
      );
    }
  }
};

export const myVolunteersInfo = async (data: MyVolunteersInfoData) => {
  try {
    await MyVolunteersInfoSchema.validate(data);
    const response = await apiClient.post(
      "/my_volunteers/volunteer_info",
      data
    );
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to fetch volunteer info");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching volunteer info"
      );
    }
  }
};

export const myVolunteersQueryStructure = async () => {
  try {
    const response = await apiClient.get("/volunteers/queries");
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to fetch table structure"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching table structure"
      );
    }
  }
};

export const myVolunteersQuery = async (data: MyVolunteersQueryData) => {
  try {
    await MyVolunteersQuerySchema.validate(data);
    const {
      conditions,
      operators,
      leftBrackets: left_brackets,
      rightBrackets: right_brackets,
    } = data;

    const response = await apiClient.post("/my_volunteers/query", {
      action: "query",
      query: {
        conditions,
        operators,
        left_brackets,
        right_brackets,
      },
    });
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to query volunteers");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while querying volunteers");
    }
  }
};

export const myVolunteersDelete = async (data: MyVolunteersDeleteData) => {
  try {
    await MyVolunteersDeleteSchema.validate(data);
    const response = await apiClient.post(
      "/my_volunteers/delete_volunteers",
      data
    );
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to delete volunteers");
    }

    return responseData.message;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting volunteers");
    }
  }
};

export const myVolunteersStageUpdate = async (
  data: MyVolunteersStageUpdateData
) => {
  try {
    await MyVolunteersStageUpdateSchema.validate(data);
    const response = await apiClient.post("/my_volunteers/stage_update", data);
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating workflow stage"
      );
    }
  }
};

export const myVolunteersStageStatusUpdate = async (
  data: MyVolunteersStageStatusUpdateData
) => {
  try {
    await MyVolunteersStageStatusUpdateSchema.validate(data);
    const response = await apiClient.post(
      "/my_volunteers/stage_status_update",
      data
    );
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating workflow stage status"
      );
    }
  }
};

export const myVolunteersTrialDashboard = async (
  data: MyVolunteersTrialDashboardData
) => {
  try {
    await MyVolunteersTrialDashboardSchema.validate(data);
    const response = await apiClient.post(
      "/my_volunteers/trial_dashboard",
      data
    );
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching trial dashboard"
      );
    }
  }
};

export const myVolunteersActivityDashboard = async (
  data: MyVolunteersActivityDashboardData
) => {
  try {
    await MyVolunteersActivityDashboardSchema.validate(data);
    const response = await apiClient.post(
      "/my_volunteers/activity/dashboard",
      data
    );
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching activity dashboard"
      );
    }
  }
};

export const myVolunteersActivityAdd = async (
  data: MyVolunteersActivityAddData
) => {
  try {
    await MyVolunteersActivityAddSchema.validate(data);
    const response = await apiClient.post("/my_volunteers/activity/add", data);
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while adding activity");
    }
  }
};

export const myVolunteersUploadReport = async (
  data: MyVolunteersUploadReportData
) => {
  try {
    await MyVolunteersUploadReportSchema.validate(data);
    const response = await apiClient.post(
      "/my_volunteers/activity/upload_report",
      data
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to upload report");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while uploading report");
    }
  }
};

export const myVolunteersDownloadReport = async (
  data: MyVolunteersDownloadReportData
) => {
  try {
    await MyVolunteersDownloadReportSchema.validate(data);
    const response = await apiClient.post(
      "/my_volunteers/activity/download_report",
      data
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to download report");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while downloading report");
    }
  }
};

export const myVolunteersUpdateDetails = async (
  data: MyVolunteersUpdateDetailsData
) => {
  try {
    await MyVolunteersUpdateDetailsSchema.validate(data);
    const response = await apiClient.post(
      "/my_volunteers/update_volunteer_details",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to update volunteer details"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating volunteer details"
      );
    }
  }
};

export const myVolunteersDSUpload = async (data: MyVolunteersDSUploadData) => {
  try {
    await MyVolunteersDSUploadSchema.validate(data);
    const response = await apiClient.post(
      "/my_volunteers/data_store/upload",
      data
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to upload data store");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while uploading data store"
      );
    }
  }
};

export const myVolunteersDSAdd = async (data: MyVolunteersDSAddData) => {
  try {
    await MyVolunteersDSAddSchema.validate(data);
    const response = await apiClient.post(
      "/my_volunteers/data_store/add",
      data
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to add data store");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while adding data store");
    }
  }
};

export const myVolunteersDSDashboard = async (
  data: MyVolunteersDSDashboardData
) => {
  try {
    await MyVolunteersDSDashboardSchema.validate(data);
    const response = await apiClient.post(
      "/my_volunteers/data_store/dashboard",
      data
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to fetch data store dashboard"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching data store dashboard"
      );
    }
  }
};

export const myVolunteersDSLastDataId = async (
  data: MyVolunteersDSLastDataIdData
) => {
  try {
    await MyVolunteersDSLastDataIdSchema.validate(data);
    const response = await apiClient.post(
      "/my_volunteers/data_store/last_data_id",
      data
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to fetch last data ID"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching last data ID"
      );
    }
  }
};

export const myVolunteersQueriesSave = async (
  data: MyVolunteersQueriesSaveData
) => {
  try {
    await MyVolunteersQueriesSaveSchema.validate(data);
    const response = await apiClient.post("/my_volunteers/queries/save", data);
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to save query");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while saving query");
    }
  }
};

export const myVolunteersQueriesEdit = async (
  data: MyVolunteersQueriesEditData
) => {
  try {
    await MyVolunteersQueriesEditSchema.validate(data);
    const response = await apiClient.post("/my_volunteers/queries/edit", data);
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to edit query");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while editing query");
    }
  }
};

export const myVolunteersQueriesLoad = async () => {
  try {
    const response = await apiClient.get("/volunteers/queries");
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to load queries");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while loading queries");
    }
  }
};

export const myVolunteersQueriesDelete = async (
  data: MyVolunteersQueriesDeleteData
) => {
  try {
    await MyVolunteersQueriesDeleteSchema.validate(data);
    const response = await apiClient.post(
      "/my_volunteers/queries/delete",
      data
    );
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to delete query");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting query");
    }
  }
};
