import { ResourceOption } from "./pipelines";

export interface ParameterTemplate {
  name: string;
  param_type: string;
  default: string;
  choices?: string[];
  readonly?: boolean;
}

export interface PipelineStageTemplate {
  stage_id: string;
  stage_name: string;
  stage_description: string;
  parameters: ParameterTemplate[];
  resource_config: ResourceOption;
  stage_run_config: object;
}

export interface PipelineTemplate {
  pipeline_id: string;
  pipeline_name: string;
  pipeline_description: string;
  stages: PipelineStageTemplate[];
  parameters: ParameterTemplate[];
  ecs_params: string;
}
