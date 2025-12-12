import * as Yup from "yup";
import apiClient from "../../client";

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

export const rerunPipeline = async (run_id: number, data: PipelineRunForm) => {
  try {
    await pipelineRunSchema.validate(data);
    const response = await apiClient.put(
      `/manage/pipelines/runs/${run_id}/rerun`,
      data
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to rerun pipeline");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while running pipeline");
    }
  }
};
