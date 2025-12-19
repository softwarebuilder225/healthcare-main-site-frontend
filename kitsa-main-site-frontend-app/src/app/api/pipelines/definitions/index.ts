import * as Yup from "yup";
import apiClient from "../../client";
import {
  PipelineDefintionDashboard,
  PipelineDefinitionForm,
  PipelineParameterForm,
  PipelineRunForm,
} from "@/types/pipelines";

const pipelineDefinitionDashboardSchema = Yup.object().shape({
  keyword: Yup.string().optional(),
  page: Yup.number().required(),
  limit: Yup.number().required(),
});

const pipelineDefinitionCreateSchema = Yup.object().shape({
  pipeline_id: Yup.string().required(),
  pipeline_name: Yup.string().required(),
  ecs_params: Yup.string().required(),
  resource_config: Yup.object().shape({
    cpu: Yup.number().required(),
    memory: Yup.number().required(),
  }),
  parameters: Yup.array()
    .of(
      Yup.object().shape({
        name: Yup.string().required(),
        param_type: Yup.string()
          .oneOf(["text", "number", "select", "organization"])
          .required(),
        default: Yup.string().required(),
        choices: Yup.array(Yup.string()).notRequired(),
      })
    )
    .required(),
});

const pipelineDefinitionUpdateSchema = Yup.object().shape({
  pipeline_name: Yup.string().required(),
  resource_config: Yup.object().shape({
    cpu: Yup.number().required(),
    memory: Yup.number().required(),
  }),
  ecs_params: Yup.string().required(),
  parameters: Yup.array()
    .of(
      Yup.object().shape({
        id: Yup.number().nullable(),
        name: Yup.string().required(),
        param_type: Yup.string()
          .oneOf(["text", "number", "select", "organization"])
          .required(),
        default: Yup.string().required(),
        choices: Yup.array(Yup.string()).notRequired(),
      })
    )
    .required(),
});

const pipelineParameterSchema = Yup.object().shape({
  parameters: Yup.array(
    Yup.object().shape({
      name: Yup.string().required(),
      param_type: Yup.string()
        .oneOf(["text", "number", "select", "organization"])
        .required(),
      default: Yup.string().required(),
      choices: Yup.array(Yup.string()).notRequired(),
      stages: Yup.array(
        Yup.object().shape({
          id: Yup.number().required(),
          stage_id: Yup.string().required(),
        })
      ).required(),
    })
  ),
});

export const pipelineRunSchema = Yup.object().shape({
  stages: Yup.array(Yup.number().required()),
  parameters: Yup.array(
    Yup.object().shape({
      parameter_id: Yup.number().required(),
      parameter_value: Yup.string().required(),
    })
  ),
  resource_config: Yup.object().shape({
    cpu: Yup.number().required(),
    memory: Yup.number().required(),
  }),
});

export const filterPipelineDefinitions = async (
  data: PipelineDefintionDashboard
) => {
  try {
    await pipelineDefinitionDashboardSchema.validate(data);
    const response = await apiClient.get("/manage/pipelines/definitions", {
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

export const createPipelineDefinition = async (
  data: PipelineDefinitionForm
) => {
  try {
    await pipelineDefinitionCreateSchema.validate(data);
    const response = await apiClient.post(`/manage/pipelines/definitions`, {
      pipeline_id: data.pipeline_id,
      pipeline_name: data.pipeline_name,
      ecs_params: data.ecs_params,
      resource_config: data.resource_config,
      stages: data.stages,
      parameters: data.parameters,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to create pipeline definitions"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while creating pipeline definitions"
      );
    }
  }
};

export const retrievePipelineDefinition = async (pipeline_id: string) => {
  try {
    const response = await apiClient.get(
      `/manage/pipelines/definitions/${pipeline_id}`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to retrieve pipeline definitions"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while retrieving pipeline definitions"
      );
    }
  }
};

export const retrievePipelineParameters = async (pipeline_id: string) => {
  try {
    const response = await apiClient.get(
      `/manage/pipelines/definitions/${pipeline_id}/parameters`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to retrieve pipeline parameters"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while retrieving pipeline parameters"
      );
    }
  }
};

export const updatePipelineDefinition = async (
  data: PipelineDefinitionForm
) => {
  try {
    await pipelineDefinitionUpdateSchema.validate(data);
    const response = await apiClient.put(
      `/manage/pipelines/definitions/${data.pipeline_id}`,
      {
        pipeline_name: data.pipeline_name,
        resource_config: data.resource_config,
        stages: data.stages,
        parameters: data.parameters,
        ecs_params: data.ecs_params,
      }
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to update pipeline definitions"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating pipeline definitions"
      );
    }
  }
};

export const updatePipelineParameters = async (
  pipeline_id: string,
  data: PipelineParameterForm
) => {
  try {
    await pipelineParameterSchema.validate(data);
    const response = await apiClient.put(
      `/manage/pipelines/definitions/${pipeline_id}/parameters`,
      {
        parameters: data.parameters.map((param) => ({
          ...param,
          stages: param.stages.map(({ id }) => id),
        })),
      }
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to update pipeline parameters"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating pipeline parameters"
      );
    }
  }
};

export const deletePipelineDefinition = async (pipeline_id: string) => {
  try {
    const response = await apiClient.delete(
      `/manage/pipelines/definitions/${pipeline_id}`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to delete pipeline definitions"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting pipeline definitions"
      );
    }
  }
};

export const runPipeline = async (
  pipeline_id: string,
  data: PipelineRunForm
) => {
  try {
    await pipelineRunSchema.validate(data);
    const response = await apiClient.put(
      `/manage/pipelines/definitions/${pipeline_id}/run`,
      data
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to run pipeline");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while running pipeline");
    }
  }
};
