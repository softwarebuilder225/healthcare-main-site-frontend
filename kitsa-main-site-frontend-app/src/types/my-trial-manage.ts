// ── Shared types for the Access tab and its sub-components ───────────────────

export type ApiUser = {
  id: number;
  user_id: number;
  org_id: number;
  name?: string;
  full_name?: string;
  initials?: string;
  email?: string;
  org_name?: string;
  profile_photo_thumbnail_url?: string | null;
  role?: string;
  is_owner?: boolean;
  added_at?: string;
};

export type ApiTeamMember = {
  id?: number;
  user_id: number;
  org_id: number;
  name?: string;
  full_name?: string;
  initials?: string;
  email?: string;
  org_name?: string;
  profile_photo_thumbnail_url?: string | null;
  added_at?: string;
};

export type ApiTeam = {
  id: number;
  name: string;
  description?: string;
  members: ApiTeamMember[];
};

export type OrgWithUsers = {
  org_id: number | string;
  name: string;
  users: {
    user_id: number;
    name?: string;
    full_name?: string;
    email?: string;
    role?: string | null;
    is_email_verified?: boolean;
    profile_photo_thumbnail_url?: string | null;
  }[];
};

export type OrgUsersPagination = {
  has_next: boolean;
  current_page: number;
};

export type OrgUser = {
  user_id: number;
  org_id: number;
  org_name?: string;
  name?: string;
  full_name?: string;
  email?: string;
  profile_photo_thumbnail_url?: string | null;
};

export type ScopeComponent = {
  component_type: "trial" | "module" | "deliverable" | "section";
  component_id: number;
  component_name: string;
  parent_id: number | null;
  depth: number;
  access_level: "view" | "member" | "admin" | "deny" | null;
};

export type PermissionLevel = "view" | "member" | "admin" | "deny";

export function getInitials(name?: string): string {
  if (!name) return "?";
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

// ── Modules ───────────────────────────────────────────────────────────────────

export type WorkflowStage = {
  id: string;
  name: string;
  editable?: boolean;
};

export type SectionItem = {
  id: string;
  name: string;
  sectionId?: number;
  stages: WorkflowStage[];
};

export type DeliverableItem = {
  id: string;
  name: string;
  deliverableId?: number;
  sections: SectionItem[];
};

export type ModuleItem = {
  id: string;
  name: string;
  moduleId?: number;
  deliverables: DeliverableItem[];
};

export type AvailableWorkflowItem = {
  workflow_id: number;
  is_added: boolean;
  stage_count: number;
  stages: {
    stage_uq_id: string;
    stage_name: string;
    stage_type: string | null;
    sequence_order: number | null;
    description: string | null;
    is_required: boolean;
    can_skip: boolean;
    min_approvers: number | null;
    max_approvers: number | null;
  }[];
};

export type AvailableModuleItem = {
  module_uq_id: string;
  name: string;
  description?: string | null;
  sequence_order?: number | null;
  is_added: boolean;
  module_id?: number | null;
};

export type AvailableSectionItem = {
  section_uq_id: string;
  section_type: string;
  title: string;
  description?: string | null;
  sequence_order?: number | null;
  section_number?: string | null;
  is_virtual: boolean;
  is_added: boolean;
  section_id?: number | null;
};

export type AvailableDeliverableItem = {
  deliverable_uq_id: string;
  module_uq_id: string;
  name: string;
  description?: string | null;
  stage?: string | null;
  category?: string | null;
  sequence_order?: number | null;
  is_added: boolean;
  deliverable_id?: number | null;
};

// ── Modal catalog item types ──────────────────────────────────────────────────

export type ModuleCatalogItem = {
  id: string;
  name: string;
  deliverables?: number;
};

export type DeliverableCatalogItem = {
  id: string;
  name: string;
  category?: string;
  stage?: string;
};

export type SectionCatalogItem = {
  id: string;
  name: string;
  deliverable?: string;
  stage?: string;
};

export type StageCatalogItem = {
  id: string;
  name: string;
  stageCount?: number;
  stages?: { id: string; name: string; type: string | null; order: number | null }[];
};

// ── Modal prop types ──────────────────────────────────────────────────────────

export type AddModuleModalProps = {
  isOpen: boolean;
  onClose: () => void;
  allModules: ModuleCatalogItem[];
  selectedModules: string[];
  addedModules?: string[];
  onToggleSelect: (id: string) => void;
  onRemoveSelected: (id: string) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSave: () => void;
  isSaving?: boolean;
  isLoading?: boolean;
  totalCount?: number;
  selectedCount?: number;
};

export type AddDeliverableModalProps = {
  isOpen: boolean;
  onClose: () => void;
  allDeliverables: DeliverableCatalogItem[];
  selectedDeliverables: string[];
  addedDeliverables?: string[];
  onToggleSelect: (id: string) => void;
  onRemoveSelected: (id: string) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSave: () => void;
  isSaving?: boolean;
  isLoading?: boolean;
  totalCount?: number;
  selectedCount?: number;
  moduleName?: string;
};

export type AddSectionModalProps = {
  isOpen: boolean;
  onClose: () => void;
  allSections: SectionCatalogItem[];
  selectedSections: string[];
  addedSections?: string[];
  onToggleSelect: (id: string) => void;
  onRemoveSelected: (id: string) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSave: () => void;
  isSaving?: boolean;
  isLoading?: boolean;
  totalCount?: number;
  selectedCount?: number;
  deliverableName?: string;
};

export type AddStageModalProps = {
  isOpen: boolean;
  onClose: () => void;
  allStages: StageCatalogItem[];
  selectedStages: string[];
  addedStages?: string[];
  onToggleSelect: (id: string) => void;
  onRemoveSelected: (id: string) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSave: () => void;
  isSaving?: boolean;
  isLoading?: boolean;
  totalCount?: number;
  selectedCount?: number;
  sectionName?: string;
};
