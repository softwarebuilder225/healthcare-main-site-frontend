export interface ParameterTemplate {
  name: string;
  param_type: string;
  default: string;
  choices?: string[];
}

export interface PipelineStageTemplate {
  stage_id: string;
  stage_name: string;
  stage_description: string;
  parameters: ParameterTemplate[];
  stage_run_config: object;
}

export interface PipelineTemplate {
  pipeline_id: string;
  pipeline_name: string;
  pipeline_description: string;
  stages: PipelineStageTemplate[];
  parameters: ParameterTemplate[];
  ssm_parameter: string;
}
