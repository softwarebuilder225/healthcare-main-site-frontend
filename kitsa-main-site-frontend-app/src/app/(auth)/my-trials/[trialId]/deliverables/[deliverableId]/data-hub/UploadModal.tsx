////tsx
// filepath: /home/work/kitsa/kitsa-main-site-frontend/kitsa-main-site-frontend-app/src/app/(auth)/my-trials/[trialId]/document-hub/UploadModal.tsx
"use client";

import React, { useState, useEffect } from "react";
import { DeleteOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import FileUploader from "@/components/ui/FileUploader";
import Modal from "@/components/ui/Modal";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";

export type UploadFormEntry = {
  id: number;
  title: string;
  category: string;
  file: File | null;
  // New fields for edit mode
  tags?: string[];
  notes?: string;
};

type UploadDocumentsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entries: UploadFormEntry[]) => void;
  // New: mode and initial row for editing
  mode?: "add" | "edit";
  initialRow?: {
    id: number;
    title: string;
    category: string;
    tags: string[];
    notes: string;
  } | null;
  tagOptions?: string[]; // optional tag options for chips/autocomplete
};

const UploadDocumentsModal: React.FC<UploadDocumentsModalProps> = ({
  isOpen,
  onClose,
  onSave,
  mode = "add",
  initialRow = null,
  tagOptions = [],
}) => {
  const [entries, setEntries] = useState<UploadFormEntry[]>([]);

  // Reset form each time modal is opened
  useEffect(() => {
    if (!isOpen) return;

    if (mode === "edit" && initialRow) {
      // Single-entry edit form (title readonly)
      setEntries([
        {
          id: initialRow.id,
          title: initialRow.title || "",
          category: initialRow.category || "",
          file: null, // not used in edit
          tags: Array.isArray(initialRow.tags) ? initialRow.tags : [],
          notes: initialRow.notes || "",
        },
      ]);
    } else {
      const now = Date.now();
      setEntries([
        {
          id: now,
          title: "",
          category: "",
          file: null,
          tags: [],
          notes: "",
        },
      ]);
    }
  }, [isOpen, mode, initialRow]);

  const handleTitleChange = (id: number, value: string) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, title: value } : e))
    );
  };

  const handleCategoryChange = (id: number, value: string) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, category: value } : e))
    );
  };

  const handleTagsChange = (id: number, value: string[]) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, tags: value } : e))
    );
  };

  const handleNotesChange = (id: number, value: string) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, notes: value } : e))
    );
  };

  const handleFileChange = (id: number, file: File) => {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, file } : e)));
  };

  const handleAddEntry = () => {
    if (mode === "edit") return; // no multi-rows in edit
    const now = Date.now();
    setEntries((prev) => [
      ...prev,
      {
        id: now,
        title: "",
        category: "",
        file: null,
        tags: [],
        notes: "",
      },
    ]);
  };

  const handleRemoveEntry = (id: number) => {
    if (mode === "edit") return; // no remove in edit
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const handleSave = () => {
    if (mode === "edit") {
      // Save single entry (no file requirement)
      const entry = entries[0];
      if (!entry) return;
      onSave([entry]);
      onClose();
      return;
    }

    // Add mode: require file and title
    const validEntries = entries.filter((e) => e.file && e.title.trim());
    if (validEntries.length === 0) return;
    onSave(validEntries);
    onClose();
  };

  // Modal body
  const body = (
    <div className="space-y-4 p-6">
      {entries.map((entry, idx) => (
        <div
          key={entry.id}
          className="flex flex-col gap-4 border border-gray-200 rounded-lg p-4"
        >
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-semibold text-gray-800">
              {mode === "add" && `File ${idx + 1}`}
            </h4>
            {mode === "add" && (
              <button
                onClick={() => handleRemoveEntry(entry.id)}
                disabled={entries.length === 1}
                className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <DeleteOutlined />
              </button>
            )}
          </div>

          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12">
              <label className="block text-sm font-medium text-gray-900 mb-1">
                Title {mode === "add" && <span className="text-red-500">*</span>}
              </label>
              <TextField
                placeholder="Enter document title"
                value={entry.title}
                onChange={(e) => handleTitleChange(entry.id, e.target.value)}
                variant="primary"
                className="w-full"
                disabled={mode === "edit"}
              />
            </div>

            <div className="col-span-12">
              <label className="block text-sm font-medium text-gray-900 mb-1">
                Category
              </label>
              <TextField
                placeholder="Enter category"
                value={entry.category}
                onChange={(e) => handleCategoryChange(entry.id, e.target.value)}
                variant="primary"
                className="w-full"
              />
            </div>

            {/* Tags */}
            <div className="col-span-12">
              <label className="block text-sm font-medium text-gray-900 mb-1">
                Tags
              </label>
              <CreatableAutocomplete
                isMulti
                fullWidth
                value={(entry.tags || []).map((t) => ({ label: t, value: t }))}
                options={(tagOptions || []).map((t) => ({ label: t, value: t }))}
                placeholder="Add or select tags"
                onChange={(selected: any) => {
                  const values = selected
                    ? selected
                      .map((opt: any) => opt?.value)
                      .filter((v: any) => v !== undefined)
                    : [];
                  handleTagsChange(entry.id, values as string[]);
                }}
              />
            </div>

            {/* Notes */}
            <div className="col-span-12">
              <label className="block text-sm font-medium text-gray-900 mb-1">
                Notes
              </label>
              <TextField
                multiple
                rows={2}
                placeholder="Notes"
                value={entry.notes || ""}
                onChange={(e) => handleNotesChange(entry.id, e.target.value)}
                variant="primary"
                className="w-full"
              />
            </div>

            {/* Upload only in add mode */}
            {mode === "add" && (
              <div className="col-span-12">
                <label className="block text-sm font-medium text-gray-900 mb-1">
                  Upload File <span className="text-red-500">*</span>
                </label>
                <FileUploader
                  handleChange={(file) => handleFileChange(entry.id, file)}
                  name={`doc-hub-upload-${entry.id}`}
                  types={["PDF", "DOC", "DOCX"]}
                  compact
                />
                <p className="mt-1 text-xs text-gray-500">
                  {entry.file
                    ? `Selected: ${entry.file.name}`
                    : "Supported types: PDF, DOC, DOCX"}
                </p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  // Modal footer
  const footer = (
    <div className="flex justify-between items-center">
      {mode === "add" ? (
        <Button variant="primary" title="Add Another File" onClick={handleAddEntry} />
      ) : (
        <div />
      )}
      <div className="flex gap-2">
        <Button variant="tertiary" title="Cancel" onClick={onClose} />
        <Button variant="secondary" title="Save" onClick={handleSave} />
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "edit" ? "Edit Document" : "Upload Files"}
      size="lg"
      footer={footer}
    >
      {body}
    </Modal>
  );
};

export default UploadDocumentsModal;