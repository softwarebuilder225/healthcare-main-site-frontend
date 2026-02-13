"use client";

import React, { useMemo } from "react";
import CatalogSelectModal, {
  type CatalogSelectColumn,
} from "@/components/ui/CatalogSelectModal";

type StageCatalogItem = {
  id: string;
  name: string;
  section?: string;
  deliverable?: string;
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
      { key: "name", label: "Name", sortable: true },
      { key: "section", label: "Section", sortable: true },
      { key: "deliverable", label: "Deliverable", sortable: true },
    ],
    []
  );

  return (
    <CatalogSelectModal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Stage"
      headerMeta={sectionName ? `For section: ${sectionName}` : null}
      items={allStages}
      selectedIds={selectedStages}
      addedIds={addedStages}
      getId={(item) => item.id}
      getSelectedLabel={(item) => (item.name || "").slice(0, 30)}
      selectedFallbackLabel={(id) => `Stage ${id}`}
      columns={columns}
      selectionLabel="Selected Stages"
      selectionEmptyText="No stages selected"
      searchPlaceholder="Search stages by name, id, section..."
      noResultsText="No stages found."
      searchValue={searchValue}
      onSearchChange={onSearchChange}
      filterPredicate={(item, kw) =>
        (item.name || "").toLowerCase().includes(kw) ||
        String(item.id).includes(kw) ||
        (item.section || "").toLowerCase().includes(kw) ||
        (item.deliverable || "").toLowerCase().includes(kw)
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
