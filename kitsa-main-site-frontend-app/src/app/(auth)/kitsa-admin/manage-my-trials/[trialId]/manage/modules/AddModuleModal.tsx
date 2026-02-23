"use client";

import React, { useMemo } from "react";
import CatalogSelectModal, {
  type CatalogSelectColumn,
} from "@/components/ui/CatalogSelectModal";

type ModuleCatalogItem = {
  id: string;
  name: string;
  deliverables?: number;
};

type AddModuleModalProps = {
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
