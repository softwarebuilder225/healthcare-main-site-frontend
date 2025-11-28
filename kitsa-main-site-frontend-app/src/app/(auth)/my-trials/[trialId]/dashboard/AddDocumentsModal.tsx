"use client";
import React, { useMemo } from "react";
import { PlusOutlined, CheckOutlined, CloseOutlined } from "@ant-design/icons";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";

type DocumentItem = {
  id: number;
  document: string;
  category?: string;
  regulatory_stage?: string;
};

interface AddDocumentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  allDocuments: DocumentItem[];
  selectedDocuments: number[];
  onToggleSelect: (docId: number) => void;
  onRemoveSelected: (docId: number) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSave: () => void;
  isSaving: boolean;
}

export default function AddDocumentsModal({
  isOpen,
  onClose,
  allDocuments,
  selectedDocuments,
  onToggleSelect,
  onRemoveSelected,
  searchValue,
  onSearchChange,
  onSave,
  isSaving,
}: AddDocumentsModalProps) {
  const filteredDocuments = useMemo(() => {
    const kw = (searchValue || "").toLowerCase().trim();
    if (!kw) return allDocuments;
    return allDocuments.filter(
      (d) =>
        d.document.toLowerCase().includes(kw) ||
        String(d.id).includes(kw) ||
        (d.category || "").toLowerCase().includes(kw)
    );
  }, [searchValue, allDocuments]);

  // "Added" is driven ONLY by selectedDocuments so it updates
  // immediately when you remove in the modal or after save.
  const isAdded = (id: number) => selectedDocuments.includes(id);

  const isSelectionChanged = selectedDocuments.length > 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      showHeader={true}
      customHeader={
        <div className="flex items-center justify-between w-full">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Add Documents</h3>
            <p className="text-sm text-gray-600 mt-1">
              {selectedDocuments.length} of {allDocuments.length} documents selected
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
            Selected Documents ({selectedDocuments.length})
          </h4>
          <div className="bg-gray-50 p-4 rounded-lg min-h-[70px]">
            {selectedDocuments.length === 0 ? (
              <p className="text-gray-500 text-sm">No documents selected</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selectedDocuments.map((docId) => {
                  const doc = allDocuments.find((d) => d.id === docId);
                  return (
                    <div
                      key={docId}
                      className="flex items-center gap-1 bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full cursor-pointer hover:bg-blue-200"
                      onClick={() => onRemoveSelected(docId)}
                      title="Remove"
                    >
                      <span className="font-medium">
                        {doc ? doc.document.slice(0, 30) : `Document ${docId}`}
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
            placeholder="Search documents by name, id, category..."
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Documents List Table */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-700">
                  Document ID
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-700">
                  Name
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-700">
                  Category
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-700">
                  Stage
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredDocuments.map((doc) => {
                const added = isAdded(doc.id);
                return (
                  <tr key={doc.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 text-sm text-gray-700 font-mono">
                      {doc.id}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-900">
                      {doc.document}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-600">
                      {doc.category}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-600">
                      {doc.regulatory_stage}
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
              {filteredDocuments.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-sm text-center text-gray-500"
                  >
                    No documents found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Modal>
  );
}