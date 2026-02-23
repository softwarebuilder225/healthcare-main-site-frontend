"use client";

import React, { useMemo } from "react";
import CatalogSelectModal, {
  type CatalogSelectColumn,
} from "@/components/ui/CatalogSelectModal";
import type { ModuleCatalogItem, AddModuleModalProps } from "@/types/my-trial-manage";

export default function AddModuleModal({
  isOpen,
  onClose,
  allModules,
  selectedModules,
  addedModules,
  onToggleSelect,
  onRemoveSelected,
  searchValue,
  onSearchChange,
  onSave,
  isSaving = false,
  isLoading = false,
  totalCount,
  selectedCount,
}: AddModuleModalProps) {
  const columns: CatalogSelectColumn<ModuleCatalogItem>[] = useMemo(
    () => [
      { key: "name", label: "Name", sortable: true },
      {
        key: "deliverables",
        label: "Deliverables",
        sortable: true,
        sortValue: (item) => String(item.deliverables ?? 0),
      },
    ],
    []
  );

  return (
    <CatalogSelectModal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Components"
      items={allModules}
      selectedIds={selectedModules}
      addedIds={addedModules}
      getId={(item) => item.id}
      getSelectedLabel={(item) => (item.name || "").slice(0, 30)}
      selectedFallbackLabel={(id) => `Component ${id}`}
      columns={columns}
      selectionLabel="Selected Components"
      selectionEmptyText="No components selected"
      searchPlaceholder="Search components by name, id..."
      noResultsText="No components found."
      searchValue={searchValue}
      onSearchChange={onSearchChange}
      filterPredicate={(item, kw) =>
        (item.name || "").toLowerCase().includes(kw) ||
        String(item.id).includes(kw)
      }
      onToggleSelect={onToggleSelect}
      onRemoveSelected={onRemoveSelected}
      onSave={onSave}
      isSaving={isSaving}
      isLoading={isLoading}
      addedAriaLabel="component-added"
    />
  );
}
