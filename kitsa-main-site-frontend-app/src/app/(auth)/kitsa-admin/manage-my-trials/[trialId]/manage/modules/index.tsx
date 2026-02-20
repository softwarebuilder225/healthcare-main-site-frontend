"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  PlusOutlined,
  DeleteOutlined,
  RightOutlined,
  DownOutlined,
  SettingOutlined,
  HolderOutlined,
} from "@ant-design/icons";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import {
  adminCreateDeliverables,
  adminCreateModules,
  adminCreateSections,
  adminCreateWorkflowStage,
  adminDeleteDeliverable,
  adminDeleteModule,
  adminDeleteSection,
  adminGetAvailableDeliverables,
  adminGetAvailableModules,
  adminGetAvailableSections,
  adminGetAvailableWorkflowStages,
  adminGetTrialComponentsDashboard,
  adminReorderDeliverables,
  adminReorderSections,
} from "@/app/api/kitsa-admin/manage/my-trials";
import ConfirmModal from "@/components/ui/ConfirmModal";
import AddModuleModal from "./AddModuleModal";
import AddDeliverableModal from "./AddDeliverableModal";
import AddSectionModal from "./AddSectionModal";
import AddStageModal from "./AddStageModal";

type WorkflowStage = {
  id: string;
  name: string;
  editable?: boolean;
};

type SectionItem = {
  id: string;
  name: string;
  sectionId?: number;
  stages: WorkflowStage[];
};

type StageCatalogItem = {
  id: string;
  name: string;
  stageCount?: number;
  stages?: { id: string; name: string; type: string | null; order: number | null }[];
};

type AvailableWorkflowItem = {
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

type DeliverableItem = {
  id: string;
  name: string;
  deliverableId?: number;
  sections: SectionItem[];
};

type SectionCatalogItem = {
  id: string;
  name: string;
  deliverable?: string;
  stage?: string;
};

type DeliverableCatalogItem = {
  id: string;
  name: string;
  category?: string;
  stage?: string;
};

type ModuleItem = {
  id: string;
  name: string;
  moduleId?: number;
  deliverables: DeliverableItem[];
};

type AvailableModuleItem = {
  module_uq_id: string;
  name: string;
  description?: string | null;
  sequence_order?: number | null;
  is_added: boolean;
  module_id?: number | null;
};

type AvailableSectionItem = {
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

type AvailableDeliverableItem = {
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

const CountPill = ({ count, label }: { count: number; label: string }) => (
  <span className="ml-2 inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
    {count} {label}
  </span>
);

const ActionButton = ({
  label,
  onClick,
}: {
  label: string;
  onClick?: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center gap-1 text-xs font-medium text-[#1677FF] hover:text-blue-700"
  >
    <PlusOutlined />
    {label}
  </button>
);

function SortableItem({
  id,
  children,
}: {
  id: string;
  children: (props: {
    dragHandleProps: React.HTMLAttributes<HTMLElement>;
    isDragging: boolean;
  }) => React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  return (
    <div ref={setNodeRef} style={style}>
      {children({ dragHandleProps: { ...attributes, ...listeners }, isDragging })}
    </div>
  );
}

export default function ModulesTab() {
  const params = useParams();
  const trialIdParam = params?.trialId;
  const trialId = Number(Array.isArray(trialIdParam) ? trialIdParam[0] : trialIdParam);
  const [modules, setModules] = useState<ModuleItem[]>([]);
  const [availableModules, setAvailableModules] = useState<AvailableModuleItem[]>([]);
  const [isModulesLoading, setIsModulesLoading] = useState(false);
  const [isAvailableModulesLoading, setIsAvailableModulesLoading] = useState(false);
  const [availableDeliverables, setAvailableDeliverables] = useState<AvailableDeliverableItem[]>([]);
  const [isAvailableDeliverablesLoading, setIsAvailableDeliverablesLoading] = useState(false);
  const [availableSections, setAvailableSections] = useState<AvailableSectionItem[]>([]);
  const [isAvailableSectionsLoading, setIsAvailableSectionsLoading] = useState(false);
  const [isCreatingModules, setIsCreatingModules] = useState(false);
  const [isCreatingDeliverables, setIsCreatingDeliverables] = useState(false);
  const [isCreatingSections, setIsCreatingSections] = useState(false);
  const [isDeletingModule, setIsDeletingModule] = useState(false);
  const [isAddModuleOpen, setIsAddModuleOpen] = useState(false);
  const [isAddDeliverableOpen, setIsAddDeliverableOpen] = useState(false);
  const [isAddSectionOpen, setIsAddSectionOpen] = useState(false);
  const [isAddStageOpen, setIsAddStageOpen] = useState(false);
  const [availableWorkflows, setAvailableWorkflows] = useState<AvailableWorkflowItem[]>([]);
  const [isAvailableWorkflowsLoading, setIsAvailableWorkflowsLoading] = useState(false);
  const [isCreatingStages, setIsCreatingStages] = useState(false);
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [activeDeliverableId, setActiveDeliverableId] = useState<string | null>(
    null
  );
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [deliverableSearchValue, setDeliverableSearchValue] = useState("");
  const [selectedDeliverableIds, setSelectedDeliverableIds] = useState<string[]>(
    []
  );
  const [moduleSearchValue, setModuleSearchValue] = useState("");
  const [selectedModuleIds, setSelectedModuleIds] = useState<string[]>([]);
  const [sectionSearchValue, setSectionSearchValue] = useState("");
  const [selectedSectionIds, setSelectedSectionIds] = useState<string[]>([]);
  const [stageSearchValue, setStageSearchValue] = useState("");
  const [selectedStageIds, setSelectedStageIds] = useState<string[]>([]);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    () => new Set()
  );
  const [expandedDeliverables, setExpandedDeliverables] = useState<Set<string>>(
    () => new Set()
  );
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    () => new Set()
  );
  const [moduleToDelete, setModuleToDelete] = useState<{
    uqId: string;
    name: string;
    moduleId: number | null;
  } | null>(null);
  const [deliverableToDelete, setDeliverableToDelete] = useState<{
    id: string;
    name: string;
    deliverableId: number | null;
  } | null>(null);
  const [isDeletingDeliverable, setIsDeletingDeliverable] = useState(false);
  const [sectionToDelete, setSectionToDelete] = useState<{
    id: string;
    name: string;
    sectionId: number | null;
  } | null>(null);
  const [isDeletingSection, setIsDeletingSection] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const totalDeliverablesByModule = useMemo(() => {
    const map = new Map<string, number>();
    modules.forEach((m) => map.set(String(m.id), m.deliverables.length));
    return map;
  }, [modules]);

  const totalSectionsByDeliverable = useMemo(() => {
    const map = new Map<string, number>();
    modules.forEach((m) =>
      m.deliverables.forEach((d) => map.set(d.id, d.sections.length))
    );
    return map;
  }, [modules]);

  const totalStagesBySection = useMemo(() => {
    const map = new Map<string, number>();
    modules.forEach((m) =>
      m.deliverables.forEach((d) =>
        d.sections.forEach((s) => map.set(s.id, s.stages.length))
      )
    );
    return map;
  }, [modules]);

  const moduleCatalog = useMemo(() => {
    return availableModules.map((module) => ({
      id: module.module_uq_id,
      name: module.name,
      deliverables: 0,
    }));
  }, [availableModules]);

  const deliverableCatalog = useMemo(() => {
    return availableDeliverables.map((d) => ({
      id: d.deliverable_uq_id,
      name: d.name,
      category: d.category ?? undefined,
      stage: d.stage ?? undefined,
    }));
  }, [availableDeliverables]);

  const sectionCatalog = useMemo(() => {
    return availableSections.map((section) => ({
      id: section.section_type,
      name: section.title,
      stage: section.section_type,
    }));
  }, [availableSections]);

  const stageCatalog = useMemo(() => {
    return availableWorkflows.map((w) => ({
      id: String(w.workflow_id),
      name: `Workflow ${w.workflow_id}`,
      stageCount: w.stage_count,
      stages: w.stages
        .slice()
        .sort((a, b) => (a.sequence_order ?? 0) - (b.sequence_order ?? 0))
        .map((s) => ({
          id: s.stage_uq_id,
          name: s.stage_name,
          type: s.stage_type,
          order: s.sequence_order,
        })),
    }));
  }, [availableWorkflows]);

  const toggleExpanded = (
    id: string,
    setState: React.Dispatch<React.SetStateAction<Set<string>>>
  ) => {
    setState((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleOpenAddModule: () => void = () => {
    setSelectedModuleIds([]);
    setModuleSearchValue("");
    setIsAddModuleOpen(true);
  };

  const handleCloseAddModule = () => {
    setIsAddModuleOpen(false);
  };

  const handleOpenAddDeliverable = (moduleId: string) => {
    setActiveModuleId(moduleId);
    setSelectedDeliverableIds([]);
    setDeliverableSearchValue("");
    setAvailableDeliverables([]);
    setIsAddDeliverableOpen(true);
  };

  const mapDashboardToModules = (components: any[]): ModuleItem[] => {
    return components.map((module: any, moduleIndex: number) => ({
      id: module.module_uq_id ?? `module-${moduleIndex}`,
      name: module.name ?? "Unnamed Component",
      moduleId: typeof module.id === "number" ? module.id : undefined,
      deliverables: (module.deliverables ?? []).map(
        (deliverable: any, deliverableIndex: number) => ({
          id:
            deliverable.deliverable_uq_id ??
            `${module.module_uq_id || moduleIndex}-deliverable-${deliverableIndex}`,
          name: deliverable.name ?? "Unnamed Deliverable",
          deliverableId: typeof deliverable.id === "number" ? deliverable.id : undefined,
          sections: (deliverable.sections ?? []).map(
            (section: any, sectionIndex: number) => ({
              id:
                section.section_uq_id ??
                `${deliverable.deliverable_uq_id || deliverableIndex}-section-${sectionIndex}`,
              name: section.name ?? "Unnamed Section",
              sectionId: typeof section.id === "number" ? section.id : undefined,
              stages: (section.stages ?? []).map(
                (stage: any, stageIndex: number) => ({
                  id:
                    stage.stage_uq_id ??
                    `${section.section_uq_id || sectionIndex}-stage-${stageIndex}`,
                  name: stage.name ?? "Unnamed Stage",
                })
              ),
            })
          ),
        })
      ),
    }));
  };

  const loadTrialComponents = async () => {
    const data = await adminGetTrialComponentsDashboard(trialId);
    const components = Array.isArray(data?.components) ? data.components : [];
    setModules(mapDashboardToModules(components));
  };

  const handleOpenDeleteModule = (module: ModuleItem) => {
    const availableMatch = availableModules.find(
      (item) => item.module_uq_id === module.id
    );
    setModuleToDelete({
      uqId: module.id,
      name: module.name,
      moduleId: availableMatch?.module_id ?? null,
    });
  };

  const handleConfirmDeleteModule = async () => {
    if (!moduleToDelete?.moduleId) {
      showErrorToast("Unable to delete this component.");
      return;
    }

    try {
      setIsDeletingModule(true);
      await adminDeleteModule(moduleToDelete.moduleId);
      showSuccessToast("Component deleted successfully");
      await loadTrialComponents();
      const available = await adminGetAvailableModules(trialId);
      setAvailableModules(Array.isArray(available?.modules) ? available.modules : []);
      setExpandedModules((prev) => {
        const next = new Set(prev);
        next.delete(moduleToDelete.uqId);
        return next;
      });
      setModuleToDelete(null);
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : "Failed to delete component"
      );
    } finally {
      setIsDeletingModule(false);
    }
  };

  const handleCloseAddDeliverable = () => {
    setIsAddDeliverableOpen(false);
    setActiveModuleId(null);
  };

  const handleOpenDeleteDeliverable = (deliverable: DeliverableItem) => {
    setDeliverableToDelete({
      id: deliverable.id,
      name: deliverable.name,
      deliverableId: deliverable.deliverableId ?? null,
    });
  };

  const handleConfirmDeleteDeliverable = async () => {
    if (!deliverableToDelete?.deliverableId) {
      showErrorToast("Unable to delete this deliverable.");
      return;
    }
    try {
      setIsDeletingDeliverable(true);
      await adminDeleteDeliverable(deliverableToDelete.deliverableId);
      showSuccessToast("Deliverable deleted successfully");
      await loadTrialComponents();
      setExpandedDeliverables((prev) => {
        const next = new Set(prev);
        next.delete(deliverableToDelete.id);
        return next;
      });
      setDeliverableToDelete(null);
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : "Failed to delete deliverable"
      );
    } finally {
      setIsDeletingDeliverable(false);
    }
  };

  const handleOpenDeleteSection = (section: SectionItem) => {
    setSectionToDelete({
      id: section.id,
      name: section.name,
      sectionId: section.sectionId ?? null,
    });
  };

  const handleConfirmDeleteSection = async () => {
    if (!sectionToDelete?.sectionId) {
      showErrorToast("Unable to delete this section.");
      return;
    }
    try {
      setIsDeletingSection(true);
      await adminDeleteSection(sectionToDelete.sectionId);
      showSuccessToast("Section deleted successfully");
      await loadTrialComponents();
      setExpandedSections((prev) => {
        const next = new Set(prev);
        next.delete(sectionToDelete.id);
        return next;
      });
      setSectionToDelete(null);
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : "Failed to delete section"
      );
    } finally {
      setIsDeletingSection(false);
    }
  };

  const handleOpenAddSection = (deliverableId: string) => {
    setActiveDeliverableId(deliverableId);
    setSelectedSectionIds([]);
    setSectionSearchValue("");
    setAvailableSections([]);
    setIsAddSectionOpen(true);
  };

  const handleCloseAddSection = () => {
    setIsAddSectionOpen(false);
    setActiveDeliverableId(null);
  };

  const handleOpenAddStage = (sectionId: string) => {
    setActiveSectionId(sectionId);
    setSelectedStageIds([]);
    setStageSearchValue("");
    setAvailableWorkflows([]);
    setIsAddStageOpen(true);
  };

  const handleCloseAddStage = () => {
    setIsAddStageOpen(false);
    setActiveSectionId(null);
  };

  const handleToggleModule = (id: string) => {
    setSelectedModuleIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRemoveSelectedModule = (id: string) => {
    setSelectedModuleIds((prev) => prev.filter((item) => item !== id));
  };

  const handleSaveModules = async () => {
    if (!trialId || selectedModuleIds.length === 0) {
      handleCloseAddModule();
      return;
    }

    try {
      setIsCreatingModules(true);
      await adminCreateModules(trialId, selectedModuleIds);
      showSuccessToast("Components added successfully");
      await loadTrialComponents();
      const available = await adminGetAvailableModules(trialId);
      setAvailableModules(Array.isArray(available?.modules) ? available.modules : []);
      setExpandedModules((prev) => {
        const next = new Set(prev);
        selectedModuleIds.forEach((id) => {
          next.add(id);
        });
        return next;
      });
      handleCloseAddModule();
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : "Failed to add components"
      );
    } finally {
      setIsCreatingModules(false);
    }
  };

  useEffect(() => {
    if (!trialId) return;
    const loadModules = async () => {
      try {
        setIsModulesLoading(true);
        await loadTrialComponents();
        const available = await adminGetAvailableModules(trialId);
        setAvailableModules(Array.isArray(available?.modules) ? available.modules : []);
      } catch (error) {
        showErrorToast(
          error instanceof Error ? error.message : "Failed to load components"
        );
      } finally {
        setIsModulesLoading(false);
      }
    };

    loadModules();
  }, [trialId]);

  useEffect(() => {
    if (!isAddModuleOpen || !trialId) return;
    const loadAvailableModules = async () => {
      try {
        setIsAvailableModulesLoading(true);
        const data = await adminGetAvailableModules(trialId);
        setAvailableModules(Array.isArray(data?.modules) ? data.modules : []);
      } catch (error) {
        showErrorToast(
          error instanceof Error ? error.message : "Failed to load components"
        );
      } finally {
        setIsAvailableModulesLoading(false);
      }
    };

    loadAvailableModules();
  }, [isAddModuleOpen, trialId]);

  useEffect(() => {
    if (!isAddDeliverableOpen || !activeModuleId) return;
    const loadAvailableDeliverables = async () => {
      try {
        setIsAvailableDeliverablesLoading(true);
        const module = modules.find((m) => m.id === activeModuleId);
        const data = await adminGetAvailableDeliverables(
          activeModuleId,
          module?.moduleId
        );
        setAvailableDeliverables(Array.isArray(data?.deliverables) ? data.deliverables : []);
      } catch (error) {
        showErrorToast(
          error instanceof Error ? error.message : "Failed to load deliverables"
        );
      } finally {
        setIsAvailableDeliverablesLoading(false);
      }
    };
    loadAvailableDeliverables();
  }, [isAddDeliverableOpen, activeModuleId]);

  useEffect(() => {
    if (!isAddSectionOpen || !activeDeliverableId) return;
    const loadAvailableSections = async () => {
      try {
        setIsAvailableSectionsLoading(true);
        const deliverable = modules
          .flatMap((m) => m.deliverables)
          .find((d) => d.id === activeDeliverableId);
        const data = await adminGetAvailableSections(
          activeDeliverableId,
          deliverable?.deliverableId
        );
        setAvailableSections(Array.isArray(data?.sections) ? data.sections : []);
      } catch (error) {
        showErrorToast(
          error instanceof Error ? error.message : "Failed to load sections"
        );
      } finally {
        setIsAvailableSectionsLoading(false);
      }
    };
    loadAvailableSections();
  }, [isAddSectionOpen, activeDeliverableId]);

  useEffect(() => {
    if (!isAddStageOpen || !activeSectionId) return;
    const loadAvailableWorkflows = async () => {
      try {
        setIsAvailableWorkflowsLoading(true);
        const section = modules
          .flatMap((m) => m.deliverables)
          .flatMap((d) => d.sections)
          .find((s) => s.id === activeSectionId);
        const data = await adminGetAvailableWorkflowStages(section?.sectionId);
        setAvailableWorkflows(Array.isArray(data?.workflows) ? data.workflows : []);
      } catch (error) {
        showErrorToast(
          error instanceof Error ? error.message : "Failed to load workflow stages"
        );
      } finally {
        setIsAvailableWorkflowsLoading(false);
      }
    };
    loadAvailableWorkflows();
  }, [isAddStageOpen, activeSectionId]);

  const handleToggleDeliverable = (id: string) => {
    setSelectedDeliverableIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRemoveSelectedDeliverable = (id: string) => {
    setSelectedDeliverableIds((prev) => prev.filter((item) => item !== id));
  };

  const handleSaveDeliverables = async () => {
    if (!activeModuleId || selectedDeliverableIds.length === 0) {
      handleCloseAddDeliverable();
      return;
    }

    const module = modules.find((m) => m.id === activeModuleId);
    if (!module?.moduleId) {
      showErrorToast("Unable to add deliverables: module is missing its ID.");
      return;
    }

    try {
      setIsCreatingDeliverables(true);
      await adminCreateDeliverables(trialId, module.moduleId, selectedDeliverableIds);
      showSuccessToast("Deliverables added successfully");
      await loadTrialComponents();
      const data = await adminGetAvailableDeliverables(activeModuleId, module.moduleId);
      setAvailableDeliverables(Array.isArray(data?.deliverables) ? data.deliverables : []);
      setExpandedModules((prev) => new Set(prev).add(String(activeModuleId)));
      setExpandedDeliverables((prev) => {
        const next = new Set(prev);
        selectedDeliverableIds.forEach((id) => next.add(id));
        return next;
      });
      handleCloseAddDeliverable();
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : "Failed to add deliverables"
      );
    } finally {
      setIsCreatingDeliverables(false);
    }
  };

  const handleToggleSection = (id: string) => {
    setSelectedSectionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRemoveSelectedSection = (id: string) => {
    setSelectedSectionIds((prev) => prev.filter((item) => item !== id));
  };

  const handleSaveSections = async () => {
    if (!activeDeliverableId || selectedSectionIds.length === 0) {
      handleCloseAddSection();
      return;
    }

    const parentModule = modules.find((m) =>
      m.deliverables.some((d) => d.id === activeDeliverableId)
    );
    const deliverable = parentModule?.deliverables.find(
      (d) => d.id === activeDeliverableId
    );

    if (!parentModule?.moduleId || !deliverable?.deliverableId) {
      showErrorToast("Unable to add sections: missing module or deliverable ID.");
      return;
    }

    try {
      setIsCreatingSections(true);
      await adminCreateSections(
        trialId,
        parentModule.moduleId,
        deliverable.deliverableId,
        selectedSectionIds
      );
      showSuccessToast("Sections added successfully");
      await loadTrialComponents();
      const data = await adminGetAvailableSections(
        activeDeliverableId,
        deliverable.deliverableId
      );
      setAvailableSections(Array.isArray(data?.sections) ? data.sections : []);
      setExpandedDeliverables((prev) => new Set(prev).add(activeDeliverableId));
      setExpandedSections((prev) => {
        const next = new Set(prev);
        selectedSectionIds.forEach((id) => next.add(id));
        return next;
      });
      handleCloseAddSection();
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : "Failed to add sections"
      );
    } finally {
      setIsCreatingSections(false);
    }
  };

  const handleToggleStage = (id: string) => {
    setSelectedStageIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRemoveSelectedStage = (id: string) => {
    setSelectedStageIds((prev) => prev.filter((item) => item !== id));
  };

  const handleSaveStages = async () => {
    if (!activeSectionId || selectedStageIds.length === 0) {
      handleCloseAddStage();
      return;
    }

    // Walk up the tree to find section, deliverable, and module with numeric IDs
    let parentModule: ModuleItem | undefined;
    let parentDeliverable: DeliverableItem | undefined;
    let section: SectionItem | undefined;
    for (const m of modules) {
      for (const d of m.deliverables) {
        const s = d.sections.find((sec) => sec.id === activeSectionId);
        if (s) {
          parentModule = m;
          parentDeliverable = d;
          section = s;
          break;
        }
      }
      if (section) break;
    }

    if (
      !parentModule?.moduleId ||
      !parentDeliverable?.deliverableId ||
      !section?.sectionId
    ) {
      showErrorToast(
        "Unable to add workflow stages: missing module, deliverable, or section ID."
      );
      return;
    }

    try {
      setIsCreatingStages(true);
      // Each selected id is a workflow_id (string); create each in sequence
      for (const workflowIdStr of selectedStageIds) {
        await adminCreateWorkflowStage(
          section.sectionId,
          trialId,
          parentModule.moduleId,
          parentDeliverable.deliverableId,
          Number(workflowIdStr)
        );
      }
      showSuccessToast("Workflow stages added successfully");
      await loadTrialComponents();
      const data = await adminGetAvailableWorkflowStages(section.sectionId);
      setAvailableWorkflows(Array.isArray(data?.workflows) ? data.workflows : []);
      setExpandedSections((prev) => new Set(prev).add(activeSectionId));
      handleCloseAddStage();
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : "Failed to add workflow stages"
      );
    } finally {
      setIsCreatingStages(false);
    }
  };

  const handleDeliverablesDragEnd = async (
    moduleId: string,
    event: DragEndEvent
  ) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const module = modules.find((m) => m.id === moduleId);
    if (!module) return;

    const oldIndex = module.deliverables.findIndex((d) => d.id === active.id);
    const newIndex = module.deliverables.findIndex((d) => d.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const newDeliverables = arrayMove(module.deliverables, oldIndex, newIndex);

    setModules((prev) =>
      prev.map((m) =>
        m.id === moduleId ? { ...m, deliverables: newDeliverables } : m
      )
    );

    const deliverableIds = newDeliverables
      .map((d) => d.deliverableId)
      .filter((id): id is number => typeof id === "number");

    if (deliverableIds.length !== newDeliverables.length) {
      showErrorToast("Unable to reorder: some deliverables are missing IDs.");
      return;
    }

    try {
      await adminReorderDeliverables(trialId, deliverableIds);
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : "Failed to reorder deliverables"
      );
      await loadTrialComponents();
    }
  };

  const handleSectionsDragEnd = async (
    deliverable: DeliverableItem,
    event: DragEndEvent
  ) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = deliverable.sections.findIndex((s) => s.id === active.id);
    const newIndex = deliverable.sections.findIndex((s) => s.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const newSections = arrayMove(deliverable.sections, oldIndex, newIndex);

    setModules((prev) =>
      prev.map((m) => ({
        ...m,
        deliverables: m.deliverables.map((d) =>
          d.id === deliverable.id ? { ...d, sections: newSections } : d
        ),
      }))
    );

    if (!deliverable.deliverableId) {
      showErrorToast("Unable to reorder: deliverable is missing its ID.");
      return;
    }

    const sectionIds = newSections
      .map((s) => s.sectionId)
      .filter((id): id is number => typeof id === "number");

    if (sectionIds.length !== newSections.length) {
      showErrorToast("Unable to reorder: some sections are missing IDs.");
      return;
    }

    try {
      await adminReorderSections(
        trialId,
        deliverable.deliverableId,
        sectionIds
      );
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : "Failed to reorder sections"
      );
      await loadTrialComponents();
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {isModulesLoading ? (
        <div className="w-full flex justify-center py-10">
          <Spin size="large" />
        </div>
      ) : modules.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">
          No components added yet.
        </div>
      ) : (
        modules.map((module) => (
          <div
            key={module.id}
            className="rounded-xl border border-gray-200 bg-white shadow-sm"
          >
            <div className="flex items-center justify-between px-4 py-3">
              <button
                type="button"
                onClick={() => toggleExpanded(String(module.id), setExpandedModules)}
                className="flex items-center gap-2"
              >
                {expandedModules.has(String(module.id)) ? (
                  <DownOutlined className="text-gray-500 text-xs" />
                ) : (
                  <RightOutlined className="text-gray-500 text-xs" />
                )}
                <span className="text-sm font-semibold text-gray-900">
                  {module.name}
                </span>
                <CountPill
                  count={totalDeliverablesByModule.get(String(module.id)) || 0}
                  label="deliverables"
                />
              </button>

              <div className="flex items-center gap-4">
                <ActionButton
                  label="Deliverable"
                  onClick={() => handleOpenAddDeliverable(module.id)}
                />
                <button
                  type="button"
                  onClick={() => handleOpenDeleteModule(module)}
                  className="text-red-500 hover:text-red-600"
                >
                  <DeleteOutlined className="text-sm" />
                </button>
              </div>
            </div>

            {expandedModules.has(String(module.id)) && (
              <div className="border-t border-gray-200 px-4 py-3">
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={(event) =>
                    handleDeliverablesDragEnd(module.id, event)
                  }
                >
                  <SortableContext
                    items={module.deliverables.map((d) => d.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="flex flex-col gap-3">
                      {module.deliverables.map((deliverable) => (
                        <SortableItem key={deliverable.id} id={deliverable.id}>
                          {({ dragHandleProps, isDragging }) => (
                            <div
                              className={`rounded-lg border border-gray-200 bg-white${isDragging ? " opacity-50" : ""
                                }`}
                            >
                              <div className="flex items-center justify-between px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    className="cursor-grab touch-none text-gray-300 hover:text-gray-500 active:cursor-grabbing"
                                    {...dragHandleProps}
                                  >
                                    <HolderOutlined className="text-xs" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      toggleExpanded(
                                        deliverable.id,
                                        setExpandedDeliverables
                                      )
                                    }
                                    className="flex items-center gap-2"
                                  >
                                    {expandedDeliverables.has(deliverable.id) ? (
                                      <DownOutlined className="text-gray-500 text-xs" />
                                    ) : (
                                      <RightOutlined className="text-gray-500 text-xs" />
                                    )}
                                    <span className="text-sm font-semibold text-gray-900">
                                      {deliverable.name}
                                    </span>
                                    <CountPill
                                      count={
                                        totalSectionsByDeliverable.get(
                                          deliverable.id
                                        ) || 0
                                      }
                                      label="sections"
                                    />
                                  </button>
                                </div>

                                <div className="flex items-center gap-4">
                                  <ActionButton
                                    label="Section"
                                    onClick={() =>
                                      handleOpenAddSection(deliverable.id)
                                    }
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleOpenDeleteDeliverable(deliverable)}
                                    className="text-red-500 hover:text-red-600"
                                  >
                                    <DeleteOutlined className="text-sm" />
                                  </button>
                                </div>
                              </div>

                              {expandedDeliverables.has(deliverable.id) && (
                                <div className="border-t border-gray-200 px-4 py-3">
                                  <DndContext
                                    sensors={sensors}
                                    collisionDetection={closestCenter}
                                    onDragEnd={(event) =>
                                      handleSectionsDragEnd(deliverable, event)
                                    }
                                  >
                                    <SortableContext
                                      items={deliverable.sections.map(
                                        (s) => s.id
                                      )}
                                      strategy={verticalListSortingStrategy}
                                    >
                                      <div className="flex flex-col gap-3">
                                        {deliverable.sections.map((section) => (
                                          <SortableItem
                                            key={section.id}
                                            id={section.id}
                                          >
                                            {({
                                              dragHandleProps: sectionDragHandleProps,
                                              isDragging: isSectionDragging,
                                            }) => (
                                              <div
                                                className={`rounded-lg border border-gray-200 bg-white${isSectionDragging
                                                  ? " opacity-50"
                                                  : ""
                                                  }`}
                                              >
                                                <div className="flex items-center justify-between px-4 py-3">
                                                  <div className="flex items-center gap-2">
                                                    <button
                                                      type="button"
                                                      className="cursor-grab touch-none text-gray-300 hover:text-gray-500 active:cursor-grabbing"
                                                      {...sectionDragHandleProps}
                                                    >
                                                      <HolderOutlined className="text-xs" />
                                                    </button>
                                                    <button
                                                      type="button"
                                                      onClick={() =>
                                                        toggleExpanded(
                                                          section.id,
                                                          setExpandedSections
                                                        )
                                                      }
                                                      className="flex items-center gap-2"
                                                    >
                                                      {expandedSections.has(
                                                        section.id
                                                      ) ? (
                                                        <DownOutlined className="text-gray-500 text-xs" />
                                                      ) : (
                                                        <RightOutlined className="text-gray-500 text-xs" />
                                                      )}
                                                      <SettingOutlined className="text-gray-400 text-xs" />
                                                      <span className="text-sm font-semibold text-gray-900">
                                                        {section.name}
                                                      </span>
                                                    </button>
                                                  </div>

                                                  <div className="flex items-center gap-4">
                                                    <CountPill
                                                      count={
                                                        totalStagesBySection.get(
                                                          section.id
                                                        ) || 0
                                                      }
                                                      label="stages"
                                                    />
                                                    <button
                                                      type="button"
                                                      onClick={() => handleOpenDeleteSection(section)}
                                                      className="text-red-500 hover:text-red-600"
                                                    >
                                                      <DeleteOutlined className="text-sm" />
                                                    </button>
                                                  </div>
                                                </div>

                                                {expandedSections.has(
                                                  section.id
                                                ) && (
                                                    <div className="border-t border-gray-200 px-4 py-3">
                                                      <div className="text-xs font-medium text-gray-600">
                                                        Workflow Stages
                                                      </div>
                                                      <div className="mt-3 flex flex-wrap items-center gap-2">
                                                        {section.stages.map(
                                                          (stage) => (
                                                            <div
                                                              key={stage.id}
                                                              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700"
                                                            >
                                                              <HolderOutlined className="text-gray-400 text-sx" />
                                                              <span>
                                                                {stage.name}
                                                              </span>
                                                              {stage.editable && (
                                                                <span className="ml-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-gray-700 shadow-md">
                                                                  Editable
                                                                </span>
                                                              )}
                                                            </div>
                                                          )
                                                        )}
                                                        <ActionButton
                                                          label="Add Stage"
                                                          onClick={() =>
                                                            handleOpenAddStage(
                                                              section.id
                                                            )
                                                          }
                                                        />
                                                      </div>
                                                    </div>
                                                  )}
                                              </div>
                                            )}
                                          </SortableItem>
                                        ))}
                                      </div>
                                    </SortableContext>
                                  </DndContext>
                                </div>
                              )}
                            </div>
                          )}
                        </SortableItem>
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              </div>
            )}
          </div>
        ))
      )}

      <div>
        <button
          type="button"
          onClick={handleOpenAddModule}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-900 shadow-sm hover:bg-gray-50"
        >
          <PlusOutlined />
          Add Component
        </button>
      </div>

      <AddModuleModal
        isOpen={isAddModuleOpen}
        onClose={handleCloseAddModule}
        allModules={moduleCatalog}
        selectedModules={selectedModuleIds}
        addedModules={availableModules
          .filter((module) => module.is_added)
          .map((module) => module.module_uq_id)}
        onToggleSelect={handleToggleModule}
        onRemoveSelected={handleRemoveSelectedModule}
        searchValue={moduleSearchValue}
        onSearchChange={setModuleSearchValue}
        onSave={handleSaveModules}
        isSaving={isCreatingModules}
        isLoading={isAvailableModulesLoading}
        totalCount={moduleCatalog.length}
        selectedCount={selectedModuleIds.length}
      />

      <AddDeliverableModal
        isOpen={isAddDeliverableOpen}
        onClose={handleCloseAddDeliverable}
        allDeliverables={deliverableCatalog}
        selectedDeliverables={selectedDeliverableIds}
        addedDeliverables={availableDeliverables
          .filter((d) => d.is_added)
          .map((d) => d.deliverable_uq_id)
        }
        onToggleSelect={handleToggleDeliverable}
        onRemoveSelected={handleRemoveSelectedDeliverable}
        searchValue={deliverableSearchValue}
        onSearchChange={setDeliverableSearchValue}
        onSave={handleSaveDeliverables}
        isSaving={isCreatingDeliverables}
        isLoading={isAvailableDeliverablesLoading}
        totalCount={deliverableCatalog.length}
        selectedCount={selectedDeliverableIds.length}
        moduleName={modules.find((m) => m.id === activeModuleId)?.name}
      />

      <AddSectionModal
        isOpen={isAddSectionOpen}
        onClose={handleCloseAddSection}
        allSections={sectionCatalog}
        selectedSections={selectedSectionIds}
        addedSections={availableSections
          .filter((s) => s.is_added)
          .map((s) => s.section_type)}
        onToggleSelect={handleToggleSection}
        onRemoveSelected={handleRemoveSelectedSection}
        searchValue={sectionSearchValue}
        onSearchChange={setSectionSearchValue}
        onSave={handleSaveSections}
        isSaving={isCreatingSections}
        isLoading={isAvailableSectionsLoading}
        totalCount={sectionCatalog.length}
        selectedCount={selectedSectionIds.length}
        deliverableName={modules
          .flatMap((module) => module.deliverables)
          .find((deliverable) => deliverable.id === activeDeliverableId)?.name}
      />

      <AddStageModal
        isOpen={isAddStageOpen}
        onClose={handleCloseAddStage}
        allStages={stageCatalog}
        selectedStages={selectedStageIds}
        addedStages={availableWorkflows
          .filter((w) => w.is_added)
          .map((w) => String(w.workflow_id))
        }
        onToggleSelect={handleToggleStage}
        onRemoveSelected={handleRemoveSelectedStage}
        searchValue={stageSearchValue}
        onSearchChange={setStageSearchValue}
        onSave={handleSaveStages}
        isSaving={isCreatingStages}
        isLoading={isAvailableWorkflowsLoading}
        totalCount={stageCatalog.length}
        selectedCount={selectedStageIds.length}
        sectionName={modules
          .flatMap((module) => module.deliverables)
          .flatMap((deliverable) => deliverable.sections)
          .find((section) => section.id === activeSectionId)?.name}
      />

      {moduleToDelete && (
        <ConfirmModal
          isOpen={Boolean(moduleToDelete)}
          onClose={() => {
            if (!isDeletingModule) {
              setModuleToDelete(null);
            }
          }}
          onConfirm={handleConfirmDeleteModule}
          title="Confirm to delete"
          description={
            <>
              Are you sure to delete the <b>{moduleToDelete.name}</b> component?
            </>
          }
          loading={isDeletingModule}
          confirmText={isDeletingModule ? "Deleting..." : "Delete"}
          confirmLoadingEndIcon={<Spin size="small" color="white" />}
          cancelText="Cancel"
        />
      )}

      {deliverableToDelete && (
        <ConfirmModal
          isOpen={Boolean(deliverableToDelete)}
          onClose={() => {
            if (!isDeletingDeliverable) {
              setDeliverableToDelete(null);
            }
          }}
          onConfirm={handleConfirmDeleteDeliverable}
          title="Confirm to delete"
          description={
            <>
              Are you sure to delete the <b>{deliverableToDelete.name}</b> deliverable?
            </>
          }
          loading={isDeletingDeliverable}
          confirmText={isDeletingDeliverable ? "Deleting..." : "Delete"}
          confirmLoadingEndIcon={<Spin size="small" color="white" />}
          cancelText="Cancel"
        />
      )}

      {sectionToDelete && (
        <ConfirmModal
          isOpen={Boolean(sectionToDelete)}
          onClose={() => {
            if (!isDeletingSection) {
              setSectionToDelete(null);
            }
          }}
          onConfirm={handleConfirmDeleteSection}
          title="Confirm to delete"
          description={
            <>
              Are you sure to delete the <b>{sectionToDelete.name}</b> section?
            </>
          }
          loading={isDeletingSection}
          confirmText={isDeletingSection ? "Deleting..." : "Delete"}
          confirmLoadingEndIcon={<Spin size="small" color="white" />}
          cancelText="Cancel"
        />
      )}
    </div>
  );
}

