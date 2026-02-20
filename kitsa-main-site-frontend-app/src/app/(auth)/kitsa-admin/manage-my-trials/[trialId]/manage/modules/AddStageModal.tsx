"use client";

import React, { useMemo } from "react";
import CatalogSelectModal, {
  type CatalogSelectColumn,
} from "@/components/ui/CatalogSelectModal";

type StageCatalogItem = {
  id: string;
  name: string;
  stageCount?: number;
  stages?: { id: string; name: string; type: string | null; order: number | null }[];
};

type AddStageModalProps = {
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

export default function AddStageModal({
  isOpen,
  onClose,
  allStages,
  selectedStages,
  addedStages,
  onToggleSelect,
  onRemoveSelected,
  searchValue,
  onSearchChange,
  onSave,
  isSaving = false,
  isLoading = false,
  totalCount,
  selectedCount,
  sectionName,
}: AddStageModalProps) {
  const columns: CatalogSelectColumn<StageCatalogItem>[] = useMemo(
    () => [
      {
        key: "name",
        label: "Workflow",
        sortable: true,
        render: (item) => (
          <span className="font-medium text-gray-900">{item.name}</span>
        ),
      },
      {
        key: "stages",
        label: "Stages",
        render: (item) => {
          const stages = item.stages ?? [];
          if (stages.length === 0) {
            return <span className="text-gray-400 text-xs">No stages</span>;
          }
          return (
            <div className="flex items-center gap-1 flex-wrap">
              {stages.map((stage, idx) => (
                <React.Fragment key={stage.id}>
                  {idx > 0 && (
                    <span className="text-gray-400 text-xs select-none">→</span>
                  )}
                  <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 border border-blue-100">
                    {stage.name}
                  </span>
                </React.Fragment>
              ))}
            </div>
          );
        },
      },
      {
        key: "stageCount",
        label: "Count",
        sortable: true,
        render: (item) => (
          <span className="text-gray-500 text-xs">{item.stageCount ?? 0}</span>
        ),
      },
    ],
    []
  );

  return (
    <CatalogSelectModal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Workflow Stages"
      headerMeta={sectionName ? `For section: ${sectionName}` : null}
      items={allStages}
      selectedIds={selectedStages}
      addedIds={addedStages}
      getId={(item) => item.id}
      getSelectedLabel={(item) => item.name}
      selectedFallbackLabel={(id) => `Workflow ${id}`}
      columns={columns}
      selectionLabel="Selected Workflows"
      selectionEmptyText="No workflows selected"
      searchPlaceholder="Search workflows..."
      noResultsText="No workflows found."
      searchValue={searchValue}
      onSearchChange={onSearchChange}
      filterPredicate={(item, kw) =>
        (item.name || "").toLowerCase().includes(kw) ||
        String(item.id).includes(kw) ||
        (item.stages ?? []).some((s) =>
          s.name.toLowerCase().includes(kw) ||
          (s.type ?? "").toLowerCase().includes(kw)
        )
      }
      onToggleSelect={onToggleSelect}
      onRemoveSelected={onRemoveSelected}
      onSave={onSave}
      isSaving={isSaving}
      isLoading={isLoading}
      addedAriaLabel="stage-added"
    />
  );
}
