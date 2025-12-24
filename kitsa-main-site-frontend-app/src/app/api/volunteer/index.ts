import * as Yup from "yup";
import apiClient from "@/app/api/client";

// Schema definitions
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

// API functions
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
    };
    const response = await apiClient.get("/volunteers/list", { params });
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

export const getVolunteersDetails = async (volunteerId: number) => {
  try {
    const response = await apiClient.get(`/volunteers/details/${volunteerId}`);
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
    const responseData = response.data;

    if (responseData.status !== "success") {
      throw new Error(responseData?.message || "Failed to query volunteers");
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

export const downloadVolunteersReport = async (
  data: DownloadVolunteersReportData
) => {
  try {
    await DownloadVolunteersReportSchema.validate(data);
    const response = await apiClient.post("/volunteers/documents/url", data);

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

export const updateVolunteersDetails = async (data: any) => {
  try {
    await UpdateVolunteersDetailsSchema.validate(data);
    const { volunteer_id, ...params } = data;
    const response = await apiClient.patch(
      `/volunteers/update/${volunteer_id}`,
      params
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

export const createVolunteersQueries = async (
  data: CreateVolunteersQueriesData
) => {
  try {
    await CreateVolunteersQueriesSchema.validate(data);
    const response = await apiClient.post("/volunteers/queries/create", data);
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to create query");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while creating query");
    }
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

export const listVolunteersQueries = async (data: any) => {
  try {
    const { page = 0, limit = 25 } = data;
    const response = await apiClient.get(
      `/volunteers/queries/list?page=${page}&limit=${limit}`
    );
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

export const deleteVolunteersQueries = async (queryId: number) => {
  try {
    const response = await apiClient.delete(
      `/volunteers/queries/delete/${queryId}`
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
