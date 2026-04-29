"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import type {
  WorkflowStage,
  SectionItem,
  DeliverableItem,
  ModuleItem,
  AvailableWorkflowItem,
  AvailableModuleItem,
  AvailableSectionItem,
  AvailableDeliverableItem,
} from "@/types/my-trial-manage";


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

export default function ModulesTab({
  setHeaderActions,
}: {
  setHeaderActions?: (node: React.ReactNode) => void;
}) {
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
  const isSavingStagesRef = useRef(false);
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
      id: section.section_uq_id,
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

  const handleOpenAddModule = useCallback(() => {
    setSelectedModuleIds([]);
    setModuleSearchValue("");
    setIsAddModuleOpen(true);
  }, []);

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
    if (isSavingStagesRef.current) return;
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
      isSavingStagesRef.current = true;
      setIsCreatingStages(true);
      // A section supports only one workflow at a time; use the first selected workflow.
      await adminCreateWorkflowStage(
        section.sectionId,
        trialId,
        parentModule.moduleId,
        parentDeliverable.deliverableId,
        Number(selectedStageIds[0])
      );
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
      isSavingStagesRef.current = false;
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

  const isAllExpanded = useMemo(() => {
    if (modules.length === 0) return false;
    return (
      modules.every((m) => expandedModules.has(String(m.id))) &&
      modules.every((m) =>
        m.deliverables.every((d) => expandedDeliverables.has(d.id))
      )
    );
  }, [modules, expandedModules, expandedDeliverables]);

  const handleToggleExpandAll = useCallback(() => {
    if (isAllExpanded) {
      setExpandedModules(new Set());
      setExpandedDeliverables(new Set());
    } else {
      setExpandedModules(new Set(modules.map((m) => String(m.id))));
      setExpandedDeliverables(
        new Set(modules.flatMap((m) => m.deliverables.map((d) => d.id)))
      );
    }
  }, [isAllExpanded, modules]);

  useEffect(() => {
    if (!setHeaderActions) return;
    setHeaderActions(
      <div className="flex items-center gap-2">
        {!isModulesLoading && modules.length > 0 && (
          <button
            type="button"
            onClick={handleToggleExpandAll}
            className="inline-flex items-center h-7 px-3 rounded-full bg-muted text-xs font-medium text-muted-foreground hover:bg-muted transition-colors"
          >
            {isAllExpanded ? "Collapse All" : "Expand All"}
          </button>
        )}
        <button
          type="button"
          onClick={handleOpenAddModule}
          className="inline-flex items-center gap-1 h-7 px-3.5 rounded-full bg-primary/5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
        >
          <PlusOutlined />
          Add Module
        </button>
      </div>
    );
  }, [setHeaderActions, isModulesLoading, modules.length, isAllExpanded, handleToggleExpandAll, handleOpenAddModule]);

  return (
    <div className="flex flex-col gap-4">

      {isModulesLoading ? (
        <div className="w-full flex justify-center py-10">
          <Spin size="large" />
        </div>
      ) : modules.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
          No components added yet.
        </div>
      ) : (
        modules.map((module) => (
          <div
            key={module.id}
            className="rounded-xl border border-border bg-card shadow-sm overflow-hidden"
          >
            {/* ── Module header ── */}
            <div
              className="flex items-center gap-2 py-1.5 px-4 cursor-pointer hover:bg-background transition-colors group"
              onClick={() => toggleExpanded(String(module.id), setExpandedModules)}
            >
              <span className="text-sm font-mono text-muted-foreground w-4 text-center flex-shrink-0 select-none">
                {expandedModules.has(String(module.id)) ? "−" : "+"}
              </span>
              <span className="text-sm font-semibold text-foreground">{module.name}</span>
              <span className="text-xs text-muted-foreground">
                {totalDeliverablesByModule.get(String(module.id)) || 0} deliverables
              </span>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); handleOpenAddDeliverable(module.id); }}
                className="inline-flex items-center gap-1 h-5 px-2.5 rounded-full bg-primary/5 text-[10px] font-medium text-primary hover:bg-primary/10 transition-colors ml-1"
              >
                Add Deliverable
              </button>
              <div className="ml-auto">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleOpenDeleteModule(module); }}
                  className="text-red-500 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <DeleteOutlined className="text-sm" />
                </button>
              </div>
            </div>

            {/* ── Expanded deliverables ── */}
            {expandedModules.has(String(module.id)) && (
              <div className="border-t border-border">
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={(event) => handleDeliverablesDragEnd(module.id, event)}
                >
                  <SortableContext
                    items={module.deliverables.map((d) => d.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {module.deliverables.map((deliverable, dIdx) => (
                      <SortableItem key={deliverable.id} id={deliverable.id}>
                        {({ dragHandleProps, isDragging }) => (
                          <div
                            className={`${isDragging ? "opacity-50" : ""} ${dIdx < module.deliverables.length - 1 ? "border-b border-border" : ""}`}
                          >
                            {/* Deliverable header row */}
                            <div
                              className="flex items-center gap-2 py-1.5 px-3 cursor-pointer hover:bg-background transition-colors group"
                              onClick={() => toggleExpanded(deliverable.id, setExpandedDeliverables)}
                            >
                              <button
                                type="button"
                                className="cursor-grab touch-none text-border hover:text-muted-foreground active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                                onClick={(e) => e.stopPropagation()}
                                {...dragHandleProps}
                              >
                                <HolderOutlined className="text-xs" />
                              </button>
                              <span className="text-xs font-mono text-muted-foreground w-4 text-center flex-shrink-0 select-none">
                                {expandedDeliverables.has(deliverable.id) ? "−" : "+"}
                              </span>
                              <span className="text-sm font-medium text-foreground">{deliverable.name}</span>
                              <span className="text-xs text-muted-foreground">
                                {totalSectionsByDeliverable.get(deliverable.id) || 0} sections
                              </span>
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); handleOpenAddSection(deliverable.id); }}
                                className="inline-flex items-center gap-1 h-5 px-2.5 rounded-full bg-primary/5 text-[10px] font-medium text-primary hover:bg-primary/10 transition-colors ml-1"
                              >
                                Add Section
                              </button>
                              <div className="ml-auto">
                                <button
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); handleOpenDeleteDeliverable(deliverable); }}
                                  className="text-red-500 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <DeleteOutlined className="text-xs" />
                                </button>
                              </div>
                            </div>

                            {/* Expanded sections (flat rows, stages inline) */}
                            {expandedDeliverables.has(deliverable.id) && (
                              <div className="ml-7 border-l border-border bg-background/30">
                                <DndContext
                                  sensors={sensors}
                                  collisionDetection={closestCenter}
                                  onDragEnd={(event) => handleSectionsDragEnd(deliverable, event)}
                                >
                                  <SortableContext
                                    items={deliverable.sections.map((s) => s.id)}
                                    strategy={verticalListSortingStrategy}
                                  >
                                    {deliverable.sections.map((section, sIdx) => (
                                      <SortableItem key={section.id} id={section.id}>
                                        {({ dragHandleProps: sectionDragHandleProps, isDragging: isSectionDragging }) => (
                                          <div
                                            className={`flex items-center gap-2 py-2 px-4 group${isSectionDragging ? " opacity-50" : ""}${sIdx < deliverable.sections.length - 1 ? " border-b border-border" : ""}`}
                                          >
                                            <button
                                              type="button"
                                              className="cursor-grab touch-none text-border hover:text-muted-foreground active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                                              {...sectionDragHandleProps}
                                            >
                                              <HolderOutlined className="text-xs" />
                                            </button>
                                            <span className="text-sm text-foreground">{section.name}</span>
                                            {section.stages.length > 0 ? (
                                              <div className="flex items-center gap-1 ml-2 flex-wrap">
                                                {section.stages.map((stage, stIdx) => (
                                                  <span key={stage.id} className="flex items-center gap-1">
                                                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                                                      {stage.name}
                                                    </span>
                                                    {stIdx < section.stages.length - 1 && (
                                                      <span className="text-[10px] text-muted-foreground">→</span>
                                                    )}
                                                  </span>
                                                ))}
                                              </div>
                                            ) : (
                                              <button
                                                type="button"
                                                onClick={() => handleOpenAddStage(section.id)}
                                                className="inline-flex items-center gap-1 h-5 px-2.5 rounded-full bg-primary/5 text-[10px] font-medium text-primary hover:bg-primary/10 transition-colors ml-2"
                                              >
                                                Add Workflow
                                              </button>
                                            )}
                                            <button
                                              type="button"
                                              onClick={() => handleOpenDeleteSection(section)}
                                              className="text-red-500 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity ml-auto flex-shrink-0"
                                            >
                                              <DeleteOutlined className="text-xs" />
                                            </button>
                                          </div>
                                        )}
                                      </SortableItem>
                                    ))}
                                  </SortableContext>
                                </DndContext>
                              </div>
                            )}
                          </div>
                        )}
                      </SortableItem>
                    ))}
                  </SortableContext>
                </DndContext>
              </div>
            )}
          </div>
        ))
      )}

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
          .map((s) => s.section_uq_id)}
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

