"use client";

import React, { useMemo, useState } from "react";
import {
  PlusOutlined,
  DeleteOutlined,
  RightOutlined,
  DownOutlined,
  SettingOutlined,
  MenuOutlined,
} from "@ant-design/icons";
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
  stages: WorkflowStage[];
};

type StageCatalogItem = {
  id: string;
  name: string;
  section?: string;
  deliverable?: string;
};

type DeliverableItem = {
  id: string;
  name: string;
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
  deliverables: DeliverableItem[];
};

const mockModules: ModuleItem[] = [
  {
    id: "mod-1",
    name: "Regulatory Documents",
    deliverables: [
      {
        id: "del-1",
        name: "Protocol Synopsis",
        sections: [
          {
            id: "sec-1",
            name: "Protocol Synopsis",
            stages: [
              { id: "stage-1", name: "Draft", editable: true },
              { id: "stage-2", name: "Review" },
              { id: "stage-3", name: "Approved" },
            ],
          },
        ],
      },
      {
        id: "del-2",
        name: "Protocol",
        sections: [
          {
            id: "sec-2",
            name: "Objectives & Endpoints",
            stages: [
              { id: "stage-4", name: "Draft" },
              { id: "stage-5", name: "Review" },
              { id: "stage-6", name: "Approved" },
            ],
          },
          {
            id: "sec-3",
            name: "Eligibility Criteria",
            stages: [
              { id: "stage-7", name: "Draft" },
              { id: "stage-8", name: "Review" },
              { id: "stage-9", name: "Approved" },
            ],
          },
          {
            id: "sec-4",
            name: "Study Design",
            stages: [
              { id: "stage-10", name: "Draft" },
              { id: "stage-11", name: "Review" },
              { id: "stage-12", name: "Approved" },
            ],
          },
          {
            id: "sec-5",
            name: "Study Intervention",
            stages: [
              { id: "stage-13", name: "Draft" },
              { id: "stage-14", name: "Review" },
              { id: "stage-15", name: "Approved" },
            ],
          },
          {
            id: "sec-6",
            name: "Schedule of Activities",
            stages: [
              { id: "stage-16", name: "Draft" },
              { id: "stage-17", name: "Review" },
              { id: "stage-18", name: "Approved" },
            ],
          },
          {
            id: "sec-7",
            name: "Statistical Consideration",
            stages: [
              { id: "stage-19", name: "Draft" },
              { id: "stage-20", name: "Review" },
              { id: "stage-21", name: "Approved" },
            ],
          },
        ],
      },
      {
        id: "del-3",
        name: "SAP",
        sections: [
          {
            id: "sec-8",
            name: "SAP",
            stages: [
              { id: "stage-22", name: "Draft" },
              { id: "stage-23", name: "Review" },
              { id: "stage-24", name: "Approved" },
            ],
          },
        ],
      },
      {
        id: "del-4",
        name: "CSR",
        sections: [
          {
            id: "sec-9",
            name: "CSR",
            stages: [
              { id: "stage-25", name: "Draft" },
              { id: "stage-26", name: "Review" },
              { id: "stage-27", name: "Approved" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "mod-2",
    name: "Site Selection",
    deliverables: [
      {
        id: "del-5",
        name: "Site Selection",
        sections: [
          {
            id: "sec-10",
            name: "Site Selection",
            stages: [
              { id: "stage-28", name: "Draft" },
              { id: "stage-29", name: "Review" },
              { id: "stage-30", name: "Approved" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "mod-3",
    name: "PreScreening",
    deliverables: [
      {
        id: "del-6",
        name: "PreScreening",
        sections: [
          {
            id: "sec-11",
            name: "PreScreening",
            stages: [
              { id: "stage-31", name: "Draft" },
              { id: "stage-32", name: "Review" },
              { id: "stage-33", name: "Approved" },
            ],
          },
        ],
      },
    ],
  },
];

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

export default function ModulesTab() {
  const [modules, setModules] = useState<ModuleItem[]>(() => mockModules);
  const [isAddModuleOpen, setIsAddModuleOpen] = useState(false);
  const [isAddDeliverableOpen, setIsAddDeliverableOpen] = useState(false);
  const [isAddSectionOpen, setIsAddSectionOpen] = useState(false);
  const [isAddStageOpen, setIsAddStageOpen] = useState(false);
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

  const totalDeliverablesByModule = useMemo(() => {
    const map = new Map<string, number>();
    modules.forEach((m) => map.set(m.id, m.deliverables.length));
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
    const map = new Map<string, { id: string; name: string; deliverables: number }>();
    mockModules.forEach((module) => {
      map.set(module.id, {
        id: module.id,
        name: module.name,
        deliverables: module.deliverables.length,
      });
    });
    modules.forEach((module) => {
      map.set(module.id, {
        id: module.id,
        name: module.name,
        deliverables: module.deliverables.length,
      });
    });
    return Array.from(map.values());
  }, [modules]);

  const deliverableCatalog = useMemo(() => {
    const map = new Map<string, DeliverableCatalogItem>();
    modules.forEach((module) => {
      module.deliverables.forEach((deliverable) => {
        if (!map.has(deliverable.id)) {
          map.set(deliverable.id, {
            id: deliverable.id,
            name: deliverable.name,
            category: module.name,
            stage: "Draft",
          });
        }
      });
    });
    return Array.from(map.values());
  }, [modules]);

  const sectionCatalog = useMemo(() => {
    const map = new Map<string, SectionCatalogItem>();
    modules.forEach((module) => {
      module.deliverables.forEach((deliverable) => {
        deliverable.sections.forEach((section) => {
          if (!map.has(section.id)) {
            map.set(section.id, {
              id: section.id,
              name: section.name,
              deliverable: deliverable.name,
              stage: "Draft",
            });
          }
        });
      });
    });
    return Array.from(map.values());
  }, [modules]);

  const stageCatalog = useMemo(() => {
    const map = new Map<string, StageCatalogItem>();
    modules.forEach((module) => {
      module.deliverables.forEach((deliverable) => {
        deliverable.sections.forEach((section) => {
          section.stages.forEach((stage) => {
            if (!map.has(stage.id)) {
              map.set(stage.id, {
                id: stage.id,
                name: stage.name,
                section: section.name,
                deliverable: deliverable.name,
              });
            }
          });
        });
      });
    });
    return Array.from(map.values());
  }, [modules]);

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
    setIsAddDeliverableOpen(true);
  };

  const handleCloseAddDeliverable = () => {
    setIsAddDeliverableOpen(false);
    setActiveModuleId(null);
  };

  const handleOpenAddSection = (deliverableId: string) => {
    setActiveDeliverableId(deliverableId);
    setSelectedSectionIds([]);
    setSectionSearchValue("");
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

  const handleSaveModules = () => {
    setModules((prev) => {
      const existingById = new Map(prev.map((module) => [module.id, module]));
      const catalogById = new Map(
        mockModules.map((module) => [module.id, module])
      );

      const nextModules = [...prev];

      selectedModuleIds.forEach((moduleId) => {
        if (existingById.has(moduleId)) return;

        const catalogItem = catalogById.get(moduleId);
        if (catalogItem) {
          nextModules.push(catalogItem);
          existingById.set(moduleId, catalogItem);
          return;
        }

        const fallbackModule = {
          id: moduleId,
          name: `Module ${moduleId}`,
          deliverables: [],
        };
        nextModules.push(fallbackModule);
        existingById.set(moduleId, fallbackModule);
      });

      return nextModules;
    });

    setExpandedModules((prev) => {
      const next = new Set(prev);
      selectedModuleIds.forEach((id) => next.add(id));
      return next;
    });
    handleCloseAddModule();
  };

  const handleToggleDeliverable = (id: string) => {
    setSelectedDeliverableIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRemoveSelectedDeliverable = (id: string) => {
    setSelectedDeliverableIds((prev) => prev.filter((item) => item !== id));
  };

  const handleSaveDeliverables = () => {
    if (!activeModuleId) return;

    setModules((prev) =>
      prev.map((module) => {
        if (module.id !== activeModuleId) return module;

        const existingById = new Map(
          module.deliverables.map((deliverable) => [
            deliverable.id,
            deliverable,
          ])
        );
        const catalogById = new Map(
          deliverableCatalog.map((deliverable) => [deliverable.id, deliverable])
        );

        const nextDeliverables: DeliverableItem[] = [...module.deliverables];

        selectedDeliverableIds.forEach((deliverableId) => {
          if (existingById.has(deliverableId)) return;

          const catalogItem = catalogById.get(deliverableId);
          const nextItem = {
            id: deliverableId,
            name: catalogItem?.name ?? `Deliverable ${deliverableId}`,
            sections: [],
          };

          nextDeliverables.push(nextItem);
          existingById.set(deliverableId, nextItem);
        });

        return {
          ...module,
          deliverables: nextDeliverables,
        };
      })
    );

    setExpandedModules((prev) => new Set(prev).add(activeModuleId));
    setExpandedDeliverables((prev) => {
      const next = new Set(prev);
      selectedDeliverableIds.forEach((id) => next.add(id));
      return next;
    });
    handleCloseAddDeliverable();
  };

  const handleToggleSection = (id: string) => {
    setSelectedSectionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRemoveSelectedSection = (id: string) => {
    setSelectedSectionIds((prev) => prev.filter((item) => item !== id));
  };

  const handleSaveSections = () => {
    if (!activeDeliverableId) return;

    setModules((prev) =>
      prev.map((module) => ({
        ...module,
        deliverables: module.deliverables.map((deliverable) => {
          if (deliverable.id !== activeDeliverableId) return deliverable;

          const existingById = new Map(
            deliverable.sections.map((section) => [section.id, section])
          );
          const catalogById = new Map(
            sectionCatalog.map((section) => [section.id, section])
          );

          const nextSections: SectionItem[] = [...deliverable.sections];

          selectedSectionIds.forEach((sectionId) => {
            if (existingById.has(sectionId)) return;

            const catalogItem = catalogById.get(sectionId);
            const nextItem = {
              id: sectionId,
              name: catalogItem?.name ?? `Section ${sectionId}`,
              stages: [],
            };

            nextSections.push(nextItem);
            existingById.set(sectionId, nextItem);
          });

          return {
            ...deliverable,
            sections: nextSections,
          };
        }),
      }))
    );

    setExpandedDeliverables((prev) => new Set(prev).add(activeDeliverableId));
    setExpandedSections((prev) => {
      const next = new Set(prev);
      selectedSectionIds.forEach((id) => next.add(id));
      return next;
    });
    handleCloseAddSection();
  };

  const handleToggleStage = (id: string) => {
    setSelectedStageIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRemoveSelectedStage = (id: string) => {
    setSelectedStageIds((prev) => prev.filter((item) => item !== id));
  };

  const handleSaveStages = () => {
    if (!activeSectionId) return;

    setModules((prev) =>
      prev.map((module) => ({
        ...module,
        deliverables: module.deliverables.map((deliverable) => ({
          ...deliverable,
          sections: deliverable.sections.map((section) => {
            if (section.id !== activeSectionId) return section;

            const existingById = new Map(
              section.stages.map((stage) => [stage.id, stage])
            );
            const catalogById = new Map(
              stageCatalog.map((stage) => [stage.id, stage])
            );

            const nextStages: WorkflowStage[] = [...section.stages];

            selectedStageIds.forEach((stageId) => {
              if (existingById.has(stageId)) return;

              const catalogItem = catalogById.get(stageId);
              const nextItem = {
                id: stageId,
                name: catalogItem?.name ?? `Stage ${stageId}`,
              };

              nextStages.push(nextItem);
              existingById.set(stageId, nextItem);
            });

            return {
              ...section,
              stages: nextStages,
            };
          }),
        })),
      }))
    );

    setExpandedSections((prev) => new Set(prev).add(activeSectionId));
    handleCloseAddStage();
  };

  return (
    <div className="flex flex-col gap-4">
      {modules.map((module) => (
        <div
          key={module.id}
          className="rounded-xl border border-gray-200 bg-white shadow-sm"
        >
          <div className="flex items-center justify-between px-4 py-3">
            <button
              type="button"
              onClick={() => toggleExpanded(module.id, setExpandedModules)}
              className="flex items-center gap-2"
            >
              {expandedModules.has(module.id) ? (
                <DownOutlined className="text-gray-500 text-xs" />
              ) : (
                <RightOutlined className="text-gray-500 text-xs" />
              )}
              <span className="text-sm font-semibold text-gray-900">
                {module.name}
              </span>
              <CountPill
                count={totalDeliverablesByModule.get(module.id) || 0}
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
                className="text-red-500 hover:text-red-600"
              >
                <DeleteOutlined className="text-sm" />
              </button>
            </div>
          </div>

          {expandedModules.has(module.id) && (
            <div className="border-t border-gray-200 px-4 py-3">
              <div className="flex flex-col gap-3">
                {module.deliverables.map((deliverable) => (
                  <div
                    key={deliverable.id}
                    className="rounded-lg border border-gray-200 bg-white"
                  >
                    <div className="flex items-center justify-between px-4 py-3">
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
                            totalSectionsByDeliverable.get(deliverable.id) || 0
                          }
                          label="sections"
                        />
                      </button>

                      <div className="flex items-center gap-4">
                        <ActionButton
                          label="Section"
                          onClick={() => handleOpenAddSection(deliverable.id)}
                        />
                        <button
                          type="button"
                          className="text-red-500 hover:text-red-600"
                        >
                          <DeleteOutlined className="text-sm" />
                        </button>
                      </div>
                    </div>

                    {expandedDeliverables.has(deliverable.id) && (
                      <div className="border-t border-gray-200 px-4 py-3">
                        <div className="flex flex-col gap-3">
                          {deliverable.sections.map((section) => (
                            <div
                              key={section.id}
                              className="rounded-lg border border-gray-200 bg-white"
                            >
                              <div className="flex items-center justify-between px-4 py-3">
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
                                  {expandedSections.has(section.id) ? (
                                    <DownOutlined className="text-gray-500 text-xs" />
                                  ) : (
                                    <RightOutlined className="text-gray-500 text-xs" />
                                  )}
                                  <SettingOutlined className="text-gray-400 text-xs" />
                                  <span className="text-sm font-semibold text-gray-900">
                                    {section.name}
                                  </span>
                                </button>

                                <div className="flex items-center gap-4">
                                  <CountPill
                                    count={
                                      totalStagesBySection.get(section.id) || 0
                                    }
                                    label="stages"
                                  />
                                  <button
                                    type="button"
                                    className="text-red-500 hover:text-red-600"
                                  >
                                    <DeleteOutlined className="text-sm" />
                                  </button>
                                </div>
                              </div>

                              {expandedSections.has(section.id) && (
                                <div className="border-t border-gray-200 px-4 py-3">
                                  <div className="text-xs font-medium text-gray-600">
                                    Workflow Stages
                                  </div>
                                  <div className="mt-3 flex flex-wrap items-center gap-2">
                                    {section.stages.map((stage) => (
                                      <div
                                        key={stage.id}
                                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700"
                                      >
                                        <MenuOutlined className="text-gray-400 text-sx" />
                                        <span>{stage.name}</span>
                                        {stage.editable && (
                                          <span className="ml-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-gray-700 shadow-md">
                                            Editable
                                          </span>
                                        )}
                                      </div>
                                    ))}
                                    <ActionButton
                                      label="Add Stage"
                                      onClick={() => handleOpenAddStage(section.id)}
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}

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
        addedModules={modules.map((module) => module.id)}
        onToggleSelect={handleToggleModule}
        onRemoveSelected={handleRemoveSelectedModule}
        searchValue={moduleSearchValue}
        onSearchChange={setModuleSearchValue}
        onSave={handleSaveModules}
        isSaving={false}
        isLoading={false}
        totalCount={moduleCatalog.length}
        selectedCount={selectedModuleIds.length}
      />

      <AddDeliverableModal
        isOpen={isAddDeliverableOpen}
        onClose={handleCloseAddDeliverable}
        allDeliverables={deliverableCatalog}
        selectedDeliverables={selectedDeliverableIds}
        addedDeliverables={
          modules.find((m) => m.id === activeModuleId)?.deliverables.map((d) => d.id) ??
          []
        }
        onToggleSelect={handleToggleDeliverable}
        onRemoveSelected={handleRemoveSelectedDeliverable}
        searchValue={deliverableSearchValue}
        onSearchChange={setDeliverableSearchValue}
        onSave={handleSaveDeliverables}
        isSaving={false}
        isLoading={false}
        totalCount={deliverableCatalog.length}
        selectedCount={selectedDeliverableIds.length}
        moduleName={modules.find((m) => m.id === activeModuleId)?.name}
      />

      <AddSectionModal
        isOpen={isAddSectionOpen}
        onClose={handleCloseAddSection}
        allSections={sectionCatalog}
        selectedSections={selectedSectionIds}
        addedSections={
          modules
            .flatMap((module) => module.deliverables)
            .find((deliverable) => deliverable.id === activeDeliverableId)
            ?.sections.map((section) => section.id) ?? []
        }
        onToggleSelect={handleToggleSection}
        onRemoveSelected={handleRemoveSelectedSection}
        searchValue={sectionSearchValue}
        onSearchChange={setSectionSearchValue}
        onSave={handleSaveSections}
        isSaving={false}
        isLoading={false}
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
        addedStages={
          modules
            .flatMap((module) => module.deliverables)
            .flatMap((deliverable) => deliverable.sections)
            .find((section) => section.id === activeSectionId)
            ?.stages.map((stage) => stage.id) ?? []
        }
        onToggleSelect={handleToggleStage}
        onRemoveSelected={handleRemoveSelectedStage}
        searchValue={stageSearchValue}
        onSearchChange={setStageSearchValue}
        onSave={handleSaveStages}
        isSaving={false}
        isLoading={false}
        totalCount={stageCatalog.length}
        selectedCount={selectedStageIds.length}
        sectionName={modules
          .flatMap((module) => module.deliverables)
          .flatMap((deliverable) => deliverable.sections)
          .find((section) => section.id === activeSectionId)?.name}
      />
    </div>
  );
}

