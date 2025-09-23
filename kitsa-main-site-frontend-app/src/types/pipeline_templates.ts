export interface PipelineStageTemplate {
  stage_id: string;
  stage_name: string;
  stage_description: string;
  parameters: object;
}

export interface PipelineTemplate {
  pipeline_id: string;
  pipeline_name: string;
  pipeline_description: string;
  stages: PipelineStageTemplate[];
  parameters: object;
  ssm_parameter: string;
}
