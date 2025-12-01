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
  description?: string | null;
  stage?: string | null;
  category?: string | null;
  notes?: string | null;
  tags: string[];
  status?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};
