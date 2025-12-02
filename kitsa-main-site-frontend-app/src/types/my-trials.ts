export interface MyTrial {
  trial_id: string;
  trial_title?: string;
  my_trials_version_name?: string;
  conditions?: string[];
  trial_info?: string;
  status?: string;
  tags?: string[];
  notes?: string;
  trial_documentation?: any[];
}

export interface MyTrialFormProps {
  trial: MyTrial;
  isAddMode: boolean;
  isAdmin?: boolean;
  docFiles: Array<{ id: number; name?: string }>;
  onChange: (field: string) => (e: any) => void;
  onAddDocFile: () => void;
  onChangeDocFile: (file: File, id: number) => void;
  onRemoveDocFile: (id: number) => void;
  onChangeConditions: (values: string[]) => void;
}

export type DeliverableRow = {
  id: number;
  deliverable_uq_id: string;
  name: string;
  description?: string;
  stage?: string;
  category?: string;
  notes?: string | null;
  tags?: string[];
  status?: string;
  created_at?: string;
  updated_at?: string;
  display_order?: number;
};

export interface DeliverableSection {
  id: number;
  deliverable_id: number;
  section_type: string;
  section_number: string;
  title: string;
  status: string;
  tags: string[];
  notes: string | null;
  created_at: string;
  updated_at: string;
}


export interface SectionInfo {
  id: number;
  info_content: string;
  info_type: string;
}

export interface WorkflowInstance {
  stage_name: string;
  stage_type: string;
  status: string;
  member_ids: number[];
}

export interface SectionDetailResponse {
  additional_background: string;
  notes?: string;
  section_type: string;
  status: string;
  section_info: SectionInfo;
  workflow_instances: WorkflowInstance[];
}