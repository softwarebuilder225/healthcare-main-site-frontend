export type PipelineDefintionDashboard = {
  keyword?: string;
  page: number;
  limit: number;
};

export interface ResourceOption {
  cpu: number;
  memory: number;
}

export type PipelineStageDefinition = {
  id?: number;
  pipeline_id?: string;
  stage_id: string;
  stage_name: string;
  display_order: number;
  stage_description: string;
  stage_run_config: Object;
  details?: Object;
};

export type PipelineDefinition = {
  id: number;
  pipeline_id: string;
  pipeline_name: string;
  resource_config: ResourceOption;
  created_at: string;
  updated_at: string;
  stages: PipelineStageDefinition[];
};

export type PipelineStageDefinitionForm = {
  stage_id: string;
  stage_name: string;
  stage_description: string;
  display_order: number;
  stage_run_config: object;
};

export type PipelineDefinitionForm = {
  pipeline_id: string;
  pipeline_name: string;
  resource_config: ResourceOption;
  stages: PipelineStageDefinitionForm[];
};
