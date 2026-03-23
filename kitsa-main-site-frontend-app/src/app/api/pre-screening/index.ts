import * as Yup from "yup";
import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

const filterPrescreeningSchema = Yup.object().shape({
  page: Yup.number().default(0).required(),
  limit: Yup.number().default(10).required(),
  status: Yup.array().optional().nullable(),
  trial_name: Yup.string().optional().nullable(),
  tags: Yup.array().optional().nullable(),
  notes: Yup.string().optional().nullable(),
});

const updatePrescreeningSchema = Yup.object().shape({
  prescreening_id: Yup.number().required(),
  trial_title: Yup.string().optional(),
  conditions: Yup.array().of(Yup.string()).optional(),
  sponsors: Yup.array().of(Yup.string()).optional(),
  protocol_version_name: Yup.string().optional(),
  status: Yup.string().optional(),
  notes: Yup.string().optional().nullable(),
  tags: Yup.array().of(Yup.string()).optional(),
});

const filterPrescreeningTrialsSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  page: Yup.number().default(0).required(),
  limit: Yup.number().default(10).required(),
  get_next_volunteer_id: Yup.number().optional(),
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
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to fetch prescreenings",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while fetching prescreenings");
  }
};

export const getPrescreeningDetails = async (prescreeningId: number) => {
  try {
    const response = await apiClient.get(
      `/prescreening/${prescreeningId}/details`
    );
    const responseData = handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to fetch PreScreening details",
    });

    if (responseData.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to fetch PreScreening details"
      );
    }

    return responseData;
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while fetching PreScreening details");
  }
};

export const updatePrescreeningDetails = async (data: any) => {
  try {
    await updatePrescreeningSchema.validate(data);
    const { prescreening_id } = data;
    const response = await apiClient.patch(
      `/prescreening/${prescreening_id}/update`,
      data
    );
    const responseData = handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to update prescreening details",
    });

    if (responseData?.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to update prescreening details"
      );
    }

    return responseData;
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while updating prescreening details");
  }
};

export const requestPrescreeningSmartMatch = async (trialId: number) => {
  try {
    const response = await apiClient.post(
      `/prescreening/${trialId}/smartmatch`,
      {}
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to request smart match",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while requesting smart match");
  }
};

export const filterPrescreeningTrials = async (data: any) => {
  try {
    await filterPrescreeningTrialsSchema.validate(data);
    const { trial_id, ...others } = data;
    const response = await apiClient.get(
      `/prescreening/${trial_id}/smartmatch/list`,
      { params: others }
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to fetch trial dashboard",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while fetching trial dashboard");
  }
};
