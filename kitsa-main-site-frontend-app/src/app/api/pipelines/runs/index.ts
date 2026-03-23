import * as Yup from "yup";
import apiClient from "../../client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

import { PipelineRunDashboard, PipelineRunForm } from "@/types/pipelines";
import { pipelineRunSchema } from "../definitions";

const pipelineRunDashboardSchema = Yup.object().shape({
  keyword: Yup.string().optional(),
  page: Yup.number().required(),
  limit: Yup.number().required(),
});

export const filterPipelineRuns = async (data: PipelineRunDashboard) => {
  try {
    await pipelineRunDashboardSchema.validate(data);
    const response = await apiClient.get("/manage/pipelines/runs", {
      params: data,
    });
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to fetch pipeline runs",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while fetching pipeline runs");
  }
};

export const rerunPipeline = async (run_id: number, data: PipelineRunForm) => {
  try {
    await pipelineRunSchema.validate(data);
    const response = await apiClient.put(
      `/manage/pipelines/runs/${run_id}/rerun`,
      data
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to rerun pipeline",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while running pipeline");
  }
};
