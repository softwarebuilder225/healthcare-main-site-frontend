import * as Yup from "yup";
import { CriteriaQueryOperation } from "@/types/ie";
import apiClient from "../../client";

interface IECMQDetailsData {
  trial_id: number;
  inclusion?: number[];
  exclusion?: number[];
}

interface IECQMEditData {
  trial_id: number;
  criteria: CriteriaQueryOperation[];
}

interface IECQMGenerateData {
  trial_id: number;
  criteria_id_list: {
    inclusion?: number[];
    exclusoin?: number[];
  };
  generate_all?: boolean;
  batch_size?: number;
  max_workers?: number;
}

export const adminGetIECQMDetails = async (data: IECMQDetailsData) => {
  try {
    const { trial_id, ...params } = data;
    const response = await apiClient.get(`/manage/ie/${trial_id}/map/details`, {
      params: params,
    });
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to fetch query map detail"
      );
    }

    return responseData.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching query map detail"
      );
    }
  }
};

export const adminUpdateIECQM = async (data: IECQMEditData) => {
  try {
    const { trial_id, ...others } = data;
    const response = await apiClient.patch(
      `/manage/ie/${trial_id}/map/edit`,
      others
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData.message || "Failed to edit query map");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while editing query map");
    }
  }
};

export const adminGenerateIECQM = async (data: IECQMGenerateData) => {
  try {
    const { trial_id, ...others } = data;
    const response = await apiClient.post(
      `/manage/ie/${trial_id}/map/generate`,
      others
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to generate query map");
    }

    return responseData.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while generating query map"
      );
    }
  }
};
