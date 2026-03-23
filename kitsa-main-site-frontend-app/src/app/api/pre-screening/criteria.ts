import * as Yup from "yup";
import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

interface EligibilityCriteriaData {
  trial_id: number;
  criteria_weights: {
    inclusion: object[];
    exclusion: object[];
  };
  batch_size?: number;
}

const eligibilityCriteriaSaveSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  criteria_weights: Yup.object()
    .shape({
      inclusion: Yup.array().of(Yup.object().shape({})).required(),
      exclusion: Yup.array().of(Yup.object().shape({})).required(),
    })
    .required(),
  batch_size: Yup.number().optional(),
});

interface IELocalQueriesData {
  trial_id: number;
  query: object;
  query_title?: string;
  query_display?: string;
}

const localQuerySaveSchema = Yup.object().shape({
  trial_id: Yup.number().required(),
  query: Yup.object().shape({}),
  query_title: Yup.string().optional(),
  query_display: Yup.string().optional(),
});

export const filterEligibilityCriteria = async (trial_id: number) => {
  try {
    const response = await apiClient.get(
      `/prescreening/${trial_id}/criteria/list`
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to fetch criteria dashboard",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while fetching criteria dashboard");
  }
};

export const saveEligibilityCriteria = async (
  data: EligibilityCriteriaData
) => {
  try {
    await eligibilityCriteriaSaveSchema.validate(data);

    const { trial_id, ...others } = data;
    const response = await apiClient.patch(
      `/prescreening/${trial_id}/criteria/update`,
      others
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to save criteria",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while saving criteria");
  }
};

export const getCriteriaLocalQuery = async (trial_id: number) => {
  try {
    const response = await apiClient.get(
      `/prescreening/${trial_id}/queries/list`
    );
    const responseData = handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to load local queries",
    });

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to load local queries");
    }

    return responseData;
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while loading local queries");
  }
};

export const saveCriteriaLocalQuery = async (data: IELocalQueriesData) => {
  try {
    await localQuerySaveSchema.validate(data);
    const { trial_id, ...others } = data;
    const response = await apiClient.patch(
      `/prescreening/${trial_id}/query/update`,
      others
    );
    const responseData = handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to save local queries",
    });

    if (responseData.status === "FAILED") {
      throw new Error(responseData.message || "Failed to save local queries");
    }

    return responseData;
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while saving local queries");
  }
};
