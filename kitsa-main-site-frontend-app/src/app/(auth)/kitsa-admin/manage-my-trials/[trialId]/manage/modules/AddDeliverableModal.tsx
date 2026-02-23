"use client";

import React, { useMemo } from "react";
import CatalogSelectModal, {
  type CatalogSelectColumn,
} from "@/components/ui/CatalogSelectModal";
import type { DeliverableCatalogItem, AddDeliverableModalProps } from "@/types/my-trial-manage";

export default function AddDeliverableModal({
  isOpen,
  onClose,
  allDeliverables,
  selectedDeliverables,
  addedDeliverables,
  onToggleSelect,
  onRemoveSelected,
  searchValue,
  onSearchChange,
  onSave,
  isSaving = false,
  isLoading = false,
  totalCount,
  selectedCount,
  moduleName,
}: AddDeliverableModalProps) {
  const columns: CatalogSelectColumn<DeliverableCatalogItem>[] = useMemo(
    () => [
      { key: "name", label: "Name", sortable: true },
      { key: "category", label: "Category", sortable: true },
      { key: "stage", label: "Stage", sortable: true },
    ],
    []
  );

  return (
    <CatalogSelectModal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Deliverables"
      headerMeta={moduleName ? `For module: ${moduleName}` : null}
      items={allDeliverables}
      selectedIds={selectedDeliverables}
      addedIds={addedDeliverables}
      getId={(item) => item.id}
      getSelectedLabel={(item) => (item.name || "").slice(0, 30)}
      selectedFallbackLabel={(id) => `Deliverable ${id}`}
      columns={columns}
      selectionLabel="Selected Deliverables"
      selectionEmptyText="No deliverables selected"
      searchPlaceholder="Search deliverables by name, id, category..."
      noResultsText="No deliverables found."
      searchValue={searchValue}
      onSearchChange={onSearchChange}
      filterPredicate={(item, kw) =>
        (item.name || "").toLowerCase().includes(kw) ||
        String(item.id).includes(kw) ||
        (item.category || "").toLowerCase().includes(kw)
      }
      onToggleSelect={onToggleSelect}
      onRemoveSelected={onRemoveSelected}
      onSave={onSave}
      isSaving={isSaving}
      isLoading={isLoading}
      addedAriaLabel="document-added"
    />
  );
}
