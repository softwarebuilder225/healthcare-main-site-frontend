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
import type { DeliverableRow } from "@/types/my-trials";


interface AddDeliverablesModalProps {
  isOpen: boolean;
  onClose: () => void;
  allDeliverables: DeliverableRow[];
  selectedDeliverables: number[];
  onToggleSelect: (deliverableId: number) => void;
  onRemoveSelected: (deliverableId: number) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSave: () => void;
  isSaving: boolean;
  isLoading: boolean;
}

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
}: AddDeliverablesModalProps) {
  const [sortBy, setSortBy] = useState<"name" | "category" | "stage" | null>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>("asc");

  const filteredDocuments = useMemo(() => {
    const kw = (searchValue || "").toLowerCase().trim();
    if (!kw) return allDeliverables;
    return allDeliverables.filter(
      (d) =>
        (d.name || "").toLowerCase().includes(kw) ||
        String(d.id).includes(kw) ||
        (d.category || "").toLowerCase().includes(kw)
    );
  }, [searchValue, allDeliverables]);

  const sortedDocuments = useMemo(() => {
    if (!sortBy || !sortDirection) return filteredDocuments;
    const docs = [...filteredDocuments];

    docs.sort((a, b) => {
      const aVal = (a[sortBy] ?? "").toString().toLowerCase();
      const bVal = (b[sortBy] ?? "").toString().toLowerCase();
      if (aVal === bVal) return 0;
      if (sortDirection === "asc") return aVal < bVal ? -1 : 1;
      return aVal > bVal ? -1 : 1;
    });

    return docs;
  }, [filteredDocuments, sortBy, sortDirection]);

  const isAdded = (id: number) => selectedDeliverables.includes(id);
  const isSelectionChanged = selectedDeliverables.length > 0;

  const handleSortClick = (column: "name" | "category" | "stage") => {
    if (sortBy !== column) {
      setSortBy(column);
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

  const renderCaret = (column: "name" | "category" | "stage") => (
    <span className="flex flex-col ml-1 gap-[2px]">
      <CaretUpOutlined
        className={`text-xs ${sortBy === column && sortDirection === "asc"
          ? "text-[#D9D9D9] font-semibold"
          : "text-[#8C8C8C]"
          }`}
        style={{ fontSize: "10px" }}
      />
      <CaretDownOutlined
        className={`text-xs -mt-1 ${sortBy === column && sortDirection === "desc"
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
      size="xl"
      showHeader={true}
      customHeader={
        <div className="flex items-center justify-between w-full">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Add Deliverable</h3>
            <p className="text-sm text-gray-600 mt-1">
              {selectedDeliverables.length} of {allDeliverables.length} deliverables selected
            </p>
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
            disabled={isSaving || !isSelectionChanged}
            endIcon={isSaving ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      <div className="p-6">
        {/* Selected Documents */}
        <div className="mb-6">
          <h4 className="font-medium text-gray-900 mb-3">
            Selected Deliverables ({selectedDeliverables.length})
          </h4>
          <div className="bg-gray-50 p-4 rounded-lg min-h-[70px]">
            {selectedDeliverables.length === 0 ? (
              <p className="text-gray-500 text-sm">No deliverables selected</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selectedDeliverables.map((deliverableId) => {
                  const doc = allDeliverables.find((d) => d.id === deliverableId);
                  return (
                    <div
                      key={deliverableId}
                      className="flex items-center gap-1 bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full cursor-pointer hover:bg-blue-200"
                      onClick={() => onRemoveSelected(deliverableId)}
                      title="Remove"
                    >
                      <span className="font-medium">
                        {doc ? (doc.name || "").slice(0, 30) : `Deliverable ${deliverableId}`}
                      </span>
                      <CloseOutlined className="text-[10px]" />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="mb-4">
          <TextField
            placeholder="Search deliverables by name, id, category..."
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            variant="primary"
            className="w-full"
            disabled={isLoading}
          />
        </div>

        {/* Documents List Table */}
        <div className="border border-gray-200 rounded-lg overflow-hidden min-h-[200px]">
          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <Spin size="large" />
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    className="px-4 py-2 text-left text-xs font-medium text-gray-700 cursor-pointer select-none group"
                    onClick={() => handleSortClick("name")}
                  >
                    <span className="inline-flex items-center gap-1">
                      Name
                      {renderCaret("name")}
                    </span>
                  </th>
                  <th
                    className="px-4 py-2 text-left text-xs font-medium text-gray-700 cursor-pointer select-none group"
                    onClick={() => handleSortClick("category")}
                  >
                    <span className="inline-flex items-center gap-1">
                      Category
                      {renderCaret("category")}
                    </span>
                  </th>
                  <th
                    className="px-4 py-2 text-left text-xs font-medium text-gray-700 cursor-pointer select-none group"
                    onClick={() => handleSortClick("stage")}
                  >
                    <span className="inline-flex items-center gap-1">
                      Stage
                      {renderCaret("stage")}
                    </span>
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedDocuments.map((doc, index) => {
                  const added = isAdded(doc.id);
                  return (
                    <tr
                      key={`${doc.id ?? "no-id"}-${index}`}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-4 py-2 text-sm text-gray-900">
                        {doc.name}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-600">
                        {doc.category}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-600">
                        {doc.stage}
                      </td>
                      <td className="px-4 py-2">
                        {added ? (
                          <span
                            className="inline-flex items-center gap-1 px-3 py-1 rounded text-xs font-medium bg-green-100 text-green-700"
                            aria-label="document-added"
                            title="Added"
                          >
                            <CheckOutlined className="text-[10px]" /> Added
                          </span>
                        ) : (
                          <Button
                            variant="primary"
                            title=""
                            onClick={() => onToggleSelect(doc.id)}
                            startIcon={<PlusOutlined />}
                            className="h-8 px-3 text-xs"
                            noGap={true}
                          />
                        )}
                      </td>
                    </tr>
                  );
                })}
                {sortedDocuments.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-sm text-center text-gray-500"
                    >
                      No deliverables found.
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