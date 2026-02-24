import * as Yup from "yup";
import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

// ============================================================================
// SCHEMA DEFINITIONS
// ============================================================================
const ListVolunteersSchema = Yup.object().shape({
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
  volunteer_id: Yup.string().optional().nullable(),
});

const ExecuteVolunteersQueriesSchema = Yup.object().shape({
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

const DownloadVolunteersReportSchema = Yup.object().shape({
  s3_key: Yup.string(),
});

const UpdateVolunteersDetailsSchema = Yup.object().shape({
  volunteer_id: Yup.number().required(),
  notes: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  observation: Yup.string().optional(),
  list_observation: Yup.boolean().optional(),
  archive_observation: Yup.string().optional(),
});

const CreateVolunteersQueriesSchema = Yup.object().shape({
  query_title: Yup.string().required(),
  query: Yup.object().required(),
});

const UpdateVolunteersQueriesSchema = Yup.object().shape({
  id: Yup.number().required(),
  query_title: Yup.string().required(),
  query: Yup.object().required(),
});

// Interface definitions
interface ExecuteVolunteersQueriesData {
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

interface DownloadVolunteersReportData {
  s3_key: string;
}

interface CreateVolunteersQueriesData {
  query_title: string;
  query: any;
}

interface UpdateVolunteersQueriesData {
  id: number;
  query_title: string;
  query: any;
}

// ============================================================================
// API FUNCTIONS
// ============================================================================

export const listVolunteers = async (data: any) => {
  try {
    await ListVolunteersSchema.validate(data);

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
      volunteer_id: data?.volunteer_id,
    };
    const response = await apiClient.get("/volunteers/list", { params });
    return handleApiResponse(response);
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching volunteers dashboard"
    );
  }
};

export const getVolunteersDetails = async (volunteerId: number) => {
  try {
    const response = await apiClient.get(`/volunteers/details/${volunteerId}`);
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to fetch volunteer details",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching volunteer details"
    );
  }
};

export const executeVolunteersQueries = async (
  data: ExecuteVolunteersQueriesData
) => {
  try {
    await ExecuteVolunteersQueriesSchema.validate(data);
    const {
      conditions,
      operators,
      leftBrackets: left_brackets,
      rightBrackets: right_brackets,
    } = data;

    const response = await apiClient.post("/volunteers/queries/execute", {
      query: {
        conditions,
        operators,
        left_brackets,
        right_brackets,
      },
    });
    return handleApiResponse(response, {
      checkSuccess: true,
      defaultErrorMessage: "Failed to query volunteers",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while querying volunteers"
    );
  }
};

export const downloadVolunteersReport = async (
  data: DownloadVolunteersReportData
) => {
  try {
    await DownloadVolunteersReportSchema.validate(data);
    const response = await apiClient.post("/volunteers/documents/url", data);
    return handleApiResponse(response, {
      checkHttpStatus: 200,
      defaultErrorMessage: "Failed to download report",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while downloading report"
    );
  }
};

export const updateVolunteersDetails = async (data: any) => {
  try {
    await UpdateVolunteersDetailsSchema.validate(data);
    const { volunteer_id, ...params } = data;
    const response = await apiClient.patch(
      `/volunteers/update/${volunteer_id}`,
      params
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to update volunteer details",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating volunteer details"
    );
  }
};

export const createVolunteersQueries = async (
  data: CreateVolunteersQueriesData
) => {
  try {
    await CreateVolunteersQueriesSchema.validate(data);
    const response = await apiClient.post("/volunteers/queries/create", data);
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to create query",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while creating query");
  }
};

export const updateVolunteersQueries = async (
  data: UpdateVolunteersQueriesData
) => {
  try {
    await UpdateVolunteersQueriesSchema.validate(data);
    const { id: queryId, ...params } = data;
    const response = await apiClient.patch(
      `/volunteers/queries/update/${queryId}`,
      params
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to edit query",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while editing query");
  }
};

export const listVolunteersQueries = async (data: any) => {
  try {
    const { page = 0, limit = 25 } = data;
    const response = await apiClient.get(
      `/volunteers/queries/list?page=${page}&limit=${limit}`
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to load queries",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while loading queries");
  }
};

export const deleteVolunteersQueries = async (queryId: number) => {
  try {
    const response = await apiClient.delete(
      `/volunteers/queries/delete/${queryId}`
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to delete query",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while deleting query");
  }
};
