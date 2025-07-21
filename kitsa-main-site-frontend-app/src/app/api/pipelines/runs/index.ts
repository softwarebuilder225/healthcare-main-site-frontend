import * as Yup from "yup";
import apiClient from "../../client";

import { PipelineRunDashboard } from "@/types/pipelines";

const pipelineRunDashboardSchema = Yup.object().shape({
  keyword: Yup.string().optional(),
  page: Yup.number().required(),
  limit: Yup.number().required(),
});

export const filterPipelineRuns = async (data: PipelineRunDashboard) => {
  try {
    await pipelineRunDashboardSchema.validate(data);
    const response = await apiClient.get("/pipelines/runs", {
      params: data,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to fetch pipeline runs"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching pipeline runs"
      );
    }
  }
};
