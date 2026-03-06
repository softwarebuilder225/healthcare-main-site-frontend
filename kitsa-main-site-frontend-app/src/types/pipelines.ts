export type PipelineDefintionDashboard = {
  keyword?: string;
  page: number;
  limit: number;
};

export interface ResourceOption {
  cpu: number;
  memory: number;
}

export interface StageReference {
  id: number;
  stage_id: string;
}

export interface Parameter {
  id?: number;
  name: string;
  param_type: string;
  stages: StageReference[];
  default: string;
  choices?: string[];
}

export type ParameterForm = {
  id?: number;
  name: string;
  param_type: string;
  stages: number[];
  default: string;
  choices?: string;
};

export interface ParameterValue {
  parameter_id: number;
  parameter_name: string;
  param_type: string;
  parameter_value: string;
  choices?: string[];
  stages: StageReference[];
}

export type PipelineStageDefinition = {
  id?: number;
  pipeline_id?: string;
  stage_id: string;
  stage_name: string;
  display_order: number;
  stage_description?: string;
  stage_run_config: Object;
  details?: Object;
  parameters?: Parameter[];
};

export type RecurringRun = {
  id?: number;
  recurring_run_name: string;
  pipeline_id: string;
  schedule_type: string;
  schedule_expression: string;
  start_date?: string;
  end_date?: string;
  status: string;
};

export type PipelineDefinition = {
  id: number;
  pipeline_id: string;
  pipeline_name: string;
  ecs_params: string;
  resource_config: ResourceOption;
  created_at: string;
  updated_at: string;
  stages: PipelineStageDefinition[];
  parameters: Parameter[];
  recurring_run: RecurringRun | null;
  latest_successful_run_resource_config?: ResourceOption | null;
};

export type PipelineStageDefinitionForm = {
  stage_id: string;
  stage_name: string;
  stage_description?: string;
  display_order: number;
  stage_run_config: object;
};

export type PipelineDefinitionForm = {
  pipeline_id: string;
  pipeline_name: string;
  ecs_params: string;
  resource_config: ResourceOption;
  stages: PipelineStageDefinitionForm[];
  parameters: ParameterForm[];
};

export type PipelineParameterForm = {
  parameters: Parameter[];
};

export interface AutocompleteOption {
  label: string;
  value: string;
}

export type PipelineRunForm = {
  stages: number[];
  parameters: ParameterValue[];
  resource_config: ResourceOption;
};

export type PipelineRunDashboard = {
  keyword?: string;
  page: number;
  limit: number;
};

export type PipelineRunStatus =
  | "initiated"
  | "queued"
  | "running"
  | "completed"
  | "failed"
  | "cancelled"
  | "timeout";

export type PipelineStageStatus =
  | "pending"
  | "queued"
  | "running"
  | "completed"
  | "failed"
  | "skipped"
  | "cancelled"
  | "timeout";

export interface PipelineRunStage {
  id: number;
  pipeline_stage_id: number;
  pipeline_stage_key: string;
  pipeline_stage_name: string;
  stage_status: string;
  details: object;
  run_count: number;
  stage_order: number;
  started_at?: string;
  completed_at?: string;
}

export interface PipelineRun {
  id: number;
  pipeline_id: string;
  pipeline_name: string;
  recurring_run_id?: number;
  status: PipelineRunStatus;
  stages: PipelineRunStage[];
  parameters: Parameter[];
  started_at: string;
  completed_at?: string;
  run_owner?: number;
  team_info?: number[];
  run_config: Record<string, any>;
  run_summary: Record<string, any>;
  run_count: number;
  error_details?: Record<string, any>;
  notify_on_failure: boolean;
  notify_on_success: boolean;
  tags: string[];
  notes?: string;
  created_at: string;
  updated_at: string;
}
