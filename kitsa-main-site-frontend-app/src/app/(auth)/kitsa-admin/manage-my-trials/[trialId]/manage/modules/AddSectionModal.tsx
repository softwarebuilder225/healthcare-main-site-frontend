"use client";

import React, { useMemo } from "react";
import CatalogSelectModal, {
  type CatalogSelectColumn,
} from "@/components/ui/CatalogSelectModal";

type SectionCatalogItem = {
  id: string;
  name: string;
  deliverable?: string;
  stage?: string;
};

type AddSectionModalProps = {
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

export default function AddSectionModal({
  isOpen,
  onClose,
  allSections,
  selectedSections,
  addedSections,
  onToggleSelect,
  onRemoveSelected,
  searchValue,
  onSearchChange,
  onSave,
  isSaving = false,
  isLoading = false,
  totalCount,
  selectedCount,
  deliverableName,
}: AddSectionModalProps) {
  const columns: CatalogSelectColumn<SectionCatalogItem>[] = useMemo(
    () => [
      { key: "name", label: "Name", sortable: true },
      { key: "deliverable", label: "Deliverable", sortable: true },
      { key: "stage", label: "Stage", sortable: true },
    ],
    []
  );

  return (
    <CatalogSelectModal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Sections"
      headerMeta={deliverableName ? `For deliverable: ${deliverableName}` : null}
      items={allSections}
      selectedIds={selectedSections}
      addedIds={addedSections}
      getId={(item) => item.id}
      getSelectedLabel={(item) => (item.name || "").slice(0, 30)}
      selectedFallbackLabel={(id) => `Section ${id}`}
      columns={columns}
      selectionLabel="Selected Sections"
      selectionEmptyText="No sections selected"
      searchPlaceholder="Search sections by name, id, deliverable..."
      noResultsText="No sections found."
      searchValue={searchValue}
      onSearchChange={onSearchChange}
      filterPredicate={(item, kw) =>
        (item.name || "").toLowerCase().includes(kw) ||
        String(item.id).includes(kw) ||
        (item.deliverable || "").toLowerCase().includes(kw)
      }
      onToggleSelect={onToggleSelect}
      onRemoveSelected={onRemoveSelected}
      onSave={onSave}
      isSaving={isSaving}
      isLoading={isLoading}
      addedAriaLabel="section-added"
    />
  );
}
