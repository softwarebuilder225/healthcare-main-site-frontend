import * as Yup from "yup";
import apiClient from "../client";

const filterPrescreeningSchema = Yup.object().shape({
  page: Yup.number().default(0).required(),
  limit: Yup.number().default(10).required(),
  status: Yup.array().optional().nullable(),
  trial_name: Yup.string().optional().nullable(),
  tags: Yup.array().optional().nullable(),
  notes: Yup.string().optional().nullable(),
});

const updatePrescreeningSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  status: Yup.string().optional(),
  notes: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
});

const filterPrescreeningTrialsSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  page: Yup.number().default(0).required(),
  limit: Yup.number().default(10).required(),
  job_id: Yup.string().optional(),
});

export const filterPrescreenings = async (data: any) => {
  try {
    await filterPrescreeningSchema.validate(data);

    const params: Record<string, string | number | undefined> = {
      page: data.page,
      limit: data.limit,
      status: data?.status,
      trial_name: data?.trial_name,
      tags: data?.tags,
      notes: data?.notes,
    };
    const response = await apiClient.get("/prescreening/list", { params });
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching prescreenings"
      );
    }
  }
};

export const getPrescreeningDetails = async (trialId: string) => {
  try {
    const response = await apiClient.get(`/prescreening/details/${trialId}`);
    const responseData = response.data;

    if (responseData.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to fetch PreScreening details"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching PreScreening details"
      );
    }
  }
};

export const updatePrescreeningDetails = async (data: any) => {
  try {
    await updatePrescreeningSchema.validate(data);
    const { trial_id } = data;
    const response = await apiClient.patch(
      `/prescreening/update/${trial_id}`,
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to update prescreening details"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating prescreening details"
      );
    }
  }
};

export const requestPrescreeningSmartMatch = async (trialId: string) => {
  try {
    const response = await apiClient.post(
      `/prescreening/smartmatch/${trialId}`,
      {}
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

export const filterPrescreeningTrials = async (data: any) => {
  try {
    await filterPrescreeningTrialsSchema.validate(data);
    const { trial_id } = data;
    const response = await apiClient.get(
      `/prescreening/smartmatch/${trial_id}/list`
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
