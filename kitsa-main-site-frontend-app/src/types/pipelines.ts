export type PipelineDefintionDashboard = {
  keyword?: string;
  page: number;
  limit: number;
};

export type PipelineResourceConfig = {
  cpu: number;
  memory: number;
};

export type PipelineDefinition = {
  pipeline_id: string;
  pipeline_name: string;
  resource_config: PipelineResourceConfig;
  created_at: string;
  updated_at: string;
};
