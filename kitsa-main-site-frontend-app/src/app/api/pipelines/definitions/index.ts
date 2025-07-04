import * as Yup from "yup";
import apiClient from "../../client";
import { PipelineDefintionDashboard } from "@/types/pipelines";

const pipelineDefinitionDashboardSchema = Yup.object().shape({
  keyword: Yup.string().optional(),
  page: Yup.number().required(),
  limit: Yup.number().required(),
});

export const filterPipelineDefinitions = async (
  data: PipelineDefintionDashboard
) => {
  try {
    await pipelineDefinitionDashboardSchema.validate(data);
    const response = await apiClient.get("/pipelines/definitions", {
      params: data,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to fetch pipeline definitions"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching pipeline definitions"
      );
    }
  }
};
