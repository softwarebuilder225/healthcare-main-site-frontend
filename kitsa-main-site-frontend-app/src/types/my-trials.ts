export interface MyTrial {
  trial_id: string;
  trial_display_id?: string;
  trial_title?: string;
  my_trials_version_name?: string;
  conditions?: string[];
  trial_info?: string;
  status?: string;
  tags?: string[];
  notes?: string;
  trial_documentation?: any[];
  trial_identifiers?: string[];
  official_title?: string;
  interventions?: string[];
  phase?: string;
  study_type?: string;
  primary_sponsors?: string[];
  all_sponsors?: string[];
  study_duration?: string;
  target_enrollment?: number | string;
  brief_summary?: string;
  detailed_description?: string;
}

export interface MyTrialFormProps {
  trial: MyTrial;
  isAddMode: boolean;
  isAdmin?: boolean;
  initialFilterValues?: MyTrialsDashboardFilterValues | null;
  docFiles: Array<{ id: number; name?: string }>;
  onChange: (field: string) => (e: any) => void;
  onAddDocFile: () => void;
  onChangeDocFile: (file: File, id: number) => void;
  onRemoveDocFile: (id: number) => void;
  onChangeConditions: (values: string[]) => void;
}

export interface MyTrialsDashboardFilterValues {
  tags: string[];
  trial_identifiers: string[];
  conditions: string[];
  interventions: string[];
  primary_sponsors: string[];
  all_sponsors: string[];
  status: { value: string; label: string }[];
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
  section_uq_id: string;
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

export interface AddDeliverablesModalProps {
  isOpen: boolean;
  onClose: () => void;
  allDeliverables: DeliverableRow[];
  selectedDeliverables: number[];
  onToggleSelect: (deliverableId: number) => void;
  onRemoveSelected: (deliverableId: number) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSave: () => void;
  isSaving: boolean;
  isLoading: boolean;
  totalCount?: number;
  selectedCount?: number;
}

export interface EditDeliverableModalProps {
  isOpen: boolean;
  onClose: () => void;
  deliverable: DeliverableRow | null;
  isSaving: boolean;
  statusOptions: { value: string; label: string }[];
  availableTags: { value: string; label: string }[];
  onSave: (payload: {
    description?: string;
    stage?: string;
    category?: string;
    notes?: string;
    status?: string;
    tags?: string[];
  }) => Promise<void> | void;
}
