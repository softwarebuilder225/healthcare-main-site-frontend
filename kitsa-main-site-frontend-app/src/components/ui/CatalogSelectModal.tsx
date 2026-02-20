"use client";

import React, { useMemo, useState } from "react";
import {
  PlusOutlined,
  CheckOutlined,
  CloseOutlined,
  CaretUpOutlined,
  CaretDownOutlined,
} from "@ant-design/icons";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";

export type CatalogSelectColumn<T> = {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (item: T) => React.ReactNode;
  sortValue?: (item: T) => string;
};

export type CatalogSelectModalProps<T, Id extends string | number> = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  headerMeta?: React.ReactNode;
  selectionSummary?: string;
  size?: "sm" | "md" | "lg" | "xl";
  items: T[];
  selectedIds: Id[];
  addedIds?: Id[];
  getId: (item: T) => Id;
  getSelectedLabel: (item: T) => string;
  selectedFallbackLabel: (id: Id) => string;
  columns: CatalogSelectColumn<T>[];
  selectionLabel: string;
  selectionEmptyText: string;
  searchPlaceholder: string;
  noResultsText: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  filterPredicate?: (item: T, keyword: string) => boolean;
  onToggleSelect: (id: Id) => void;
  onRemoveSelected: (id: Id) => void;
  onSave: () => void;
  isSaving?: boolean;
  isLoading?: boolean;
  addedLabel?: string;
  addedAriaLabel?: string;
  addedTitle?: string;
};

export default function CatalogSelectModal<T, Id extends string | number>({
  isOpen,
  onClose,
  title,
  headerMeta,
  selectionSummary,
  size = "xl",
  items,
  selectedIds,
  addedIds,
  getId,
  getSelectedLabel,
  selectedFallbackLabel,
  columns,
  selectionLabel,
  selectionEmptyText,
  searchPlaceholder,
  noResultsText,
  searchValue,
  onSearchChange,
  filterPredicate,
  onToggleSelect,
  onRemoveSelected,
  onSave,
  isSaving = false,
  isLoading = false,
  addedLabel = "Added",
  addedAriaLabel = "item-added",
  addedTitle = "Added",
}: CatalogSelectModalProps<T, Id>) {
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
    null
  );

  const filteredItems = useMemo(() => {
    const kw = (searchValue || "").toLowerCase().trim();
    if (!filterPredicate || !kw) return items;
    return items.filter((item) => filterPredicate(item, kw));
  }, [items, searchValue, filterPredicate]);

  const sortedItems = useMemo(() => {
    if (!sortBy || !sortDirection) return filteredItems;
    const column = columns.find((col) => col.key === sortBy);
    if (!column) return filteredItems;

    const rows = [...filteredItems];
    rows.sort((a, b) => {
      const aVal = (column.sortValue
        ? column.sortValue(a)
        : ((a as Record<string, unknown>)[sortBy] ?? "")
      )
        .toString()
        .toLowerCase();
      const bVal = (column.sortValue
        ? column.sortValue(b)
        : ((b as Record<string, unknown>)[sortBy] ?? "")
      )
        .toString()
        .toLowerCase();
      if (aVal === bVal) return 0;
      if (sortDirection === "asc") return aVal < bVal ? -1 : 1;
      return aVal > bVal ? -1 : 1;
    });

    return rows;
  }, [filteredItems, sortBy, sortDirection, columns]);

  const selectedIdSet = useMemo(
    () => new Set(selectedIds.map((id) => String(id))),
    [selectedIds]
  );

  const addedIdSet = useMemo(
    () => new Set((addedIds ?? []).map((id) => String(id))),
    [addedIds]
  );

  const itemById = useMemo(() => {
    const map = new Map<string, T>();
    items.forEach((item) => map.set(String(getId(item)), item));
    return map;
  }, [items, getId]);

  const handleSortClick = (columnKey: string, sortable?: boolean) => {
    if (!sortable) return;
    if (sortBy !== columnKey) {
      setSortBy(columnKey);
      setSortDirection("asc");
    } else if (sortDirection === "asc") {
      setSortDirection("desc");
    } else if (sortDirection === "desc") {
      setSortBy(null);
      setSortDirection(null);
    } else {
      setSortDirection("asc");
    }
  };

  const renderCaret = (columnKey: string) => (
    <span className="flex flex-col ml-1 gap-[2px]">
      <CaretUpOutlined
        className={`text-xs ${sortBy === columnKey && sortDirection === "asc"
          ? "text-[#D9D9D9] font-semibold"
          : "text-[#8C8C8C]"
          }`}
        style={{ fontSize: "10px" }}
      />
      <CaretDownOutlined
        className={`text-xs -mt-1 ${sortBy === columnKey && sortDirection === "desc"
          ? "text-[#D9D9D9] font-semibold"
          : "text-[#8C8C8C]"
          }`}
        style={{ fontSize: "10px" }}
      />
    </span>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size={size}
      showHeader={true}
      customHeader={
        <div className="flex items-center justify-between w-full">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            {selectionSummary ? (
              <p className="text-sm text-gray-600 mt-1">{selectionSummary}</p>
            ) : null}
            {headerMeta ? (
              <p className="text-sm text-gray-600 mt-1">{headerMeta}</p>
            ) : null}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100"
            aria-label="Close modal"
          >
            <CloseOutlined />
          </button>
        </div>
      }
      footer={
        <div className="flex justify-end gap-3">
          <Button title="Cancel" onClick={onClose} variant="primary" />
          <Button
            title="Save Selection"
            onClick={onSave}
            variant="secondary"
            disabled={isSaving || selectedIds.length === 0}
            endIcon={isSaving ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      <div className="p-6">
        <div className="mb-6">
          <h4 className="font-medium text-gray-900 mb-3">
            {selectionLabel} ({selectedIds.length})
          </h4>
          <div className="bg-gray-50 p-4 rounded-lg min-h-[70px]">
            {selectedIds.length === 0 ? (
              <p className="text-gray-500 text-sm">{selectionEmptyText}</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selectedIds.map((id) => {
                  const item = itemById.get(String(id));
                  return (
                    <div
                      key={String(id)}
                      className="flex items-center gap-1 bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full cursor-pointer hover:bg-blue-200"
                      onClick={() => onRemoveSelected(id)}
                      title="Remove"
                    >
                      <span className="font-medium">
                        {item ? getSelectedLabel(item) : selectedFallbackLabel(id)}
                      </span>
                      <CloseOutlined className="text-[10px]" />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="mb-4">
          <TextField
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            variant="primary"
            className="w-full"
            disabled={isLoading}
          />
        </div>

        <div className="border border-gray-200 rounded-lg overflow-hidden min-h-[200px]">
          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <Spin size="large" />
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      className={`px-4 py-2 text-left text-xs font-medium text-gray-700 select-none ${column.sortable ? "cursor-pointer" : "cursor-default"
                        }`}
                      onClick={() => handleSortClick(column.key, column.sortable)}
                    >
                      <span className="inline-flex items-center gap-1">
                        {column.label}
                        {column.sortable ? renderCaret(column.key) : null}
                      </span>
                    </th>
                  ))}
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedItems.map((item, index) => {
                  const id = getId(item);
                  const isAdded = addedIdSet.has(String(id));
                  const isSelected = !isAdded && selectedIdSet.has(String(id));
                  return (
                    <tr
                      key={`${String(id) || "no-id"}-${index}`}
                      className="hover:bg-gray-50"
                    >
                      {columns.map((column) => (
                        <td
                          key={column.key}
                          className="px-4 py-2 text-sm text-gray-900"
                        >
                          {column.render
                            ? column.render(item)
                            : ((item as Record<string, unknown>)[column.key] as
                              | React.ReactNode
                              | undefined)}
                        </td>
                      ))}
                      <td className="px-4 py-2">
                        {isAdded ? (
                          <span
                            className="inline-flex items-center gap-1 px-3 py-1 rounded text-xs font-medium bg-green-100 text-green-700"
                            aria-label={addedAriaLabel}
                            title={addedTitle}
                          >
                            <CheckOutlined className="text-[10px]" /> {addedLabel}
                          </span>
                        ) : isSelected ? (
                          <button
                            type="button"
                            onClick={() => onToggleSelect(id)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors"
                            title="Click to deselect"
                          >
                            <CheckOutlined className="text-[10px]" /> Selected
                          </button>
                        ) : (
                          <Button
                            variant="primary"
                            title=""
                            onClick={() => onToggleSelect(id)}
                            startIcon={<PlusOutlined />}
                            className="h-8 px-3 text-xs"
                            noGap={true}
                          />
                        )}
                      </td>
                    </tr>
                  );
                })}
                {sortedItems.length === 0 && (
                  <tr>
                    <td
                      colSpan={columns.length + 1}
                      className="px-4 py-6 text-sm text-center text-gray-500"
                    >
                      {noResultsText}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Modal>
  );
}
