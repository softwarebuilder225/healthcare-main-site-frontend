"use client";
import React, { useMemo } from "react";
import CatalogSelectModal, {
  type CatalogSelectColumn,
} from "@/components/ui/CatalogSelectModal";
import type { AddDeliverablesModalProps } from "@/types/my-trials";

export default function AddDeliverablesModal({
  isOpen,
  onClose,
  allDeliverables,
  selectedDeliverables,
  onToggleSelect,
  onRemoveSelected,
  searchValue,
  onSearchChange,
  onSave,
  isSaving,
  isLoading,
  totalCount,
  selectedCount,
}: AddDeliverablesModalProps) {
  const effectiveTotal =
    typeof totalCount === "number" ? totalCount : allDeliverables.length;
  const effectiveSelected =
    typeof selectedCount === "number"
      ? selectedCount
      : selectedDeliverables.length;

  const columns: CatalogSelectColumn<(typeof allDeliverables)[number]>[] =
    useMemo(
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
      title="Add Deliverable"
      selectionSummary={`${effectiveSelected} of ${effectiveTotal} deliverables selected`}
      items={allDeliverables}
      selectedIds={selectedDeliverables}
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