"use client";

import React, { useState, useEffect } from "react";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Modal from "@/components/ui/Modal";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";

// Inline file picker to match TextField height
const InlineFilePicker: React.FC<{
  id: string | number;
  value: File | null;
  onChange: (file: File) => void;
  disabled?: boolean;
}> = ({ id, value, onChange, disabled }) => {
  const inputId = `inline-file-${id}`;
  return (
    <div className="w-full">
      <input
        id={inputId}
        type="file"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onChange(file);
        }}
        disabled={disabled}
        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      />
      <label htmlFor={inputId} className="w-full">
        <div
          className={`flex items-center justify-between border border-gray-300 rounded px-3 h-10 cursor-pointer ${disabled ? "bg-gray-100 cursor-not-allowed" : "bg-white hover:border-gray-400"}`}
          title={value ? value.name : "Choose a file"}
        >
          <span className={`text-sm ${value ? "text-gray-800 truncate" : "text-gray-500"}`}>
            {value ? value.name : "Select file..."}
          </span>
          <span className="text-xs text-[#1677ff]">Browse</span>
        </div>
      </label>
    </div>
  );
};

export type UploadFormEntry = {
  id: number;
  title: string;
  category: string;
  file: File | null;
  tags?: string[];
  notes?: string;
};

type UploadDocumentsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entries: UploadFormEntry[]) => void;
  mode?: "add" | "edit";
  initialRow?: {
    id: number;
    title: string;
    category: string;
    tags: string[];
    notes: string;
  } | null;
  tagOptions?: string[];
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

  useEffect(() => {
    if (!isOpen) return;

    if (mode === "edit" && initialRow) {
      setEntries([
        {
          id: initialRow.id,
          title: initialRow.title || "",
          category: initialRow.category || "",
          file: null,
          tags: Array.isArray(initialRow.tags) ? initialRow.tags : [],
          notes: initialRow.notes || "",
        },
      ]);
    } else {
      const now = Date.now();
      setEntries([
        { id: now, title: "", category: "", file: null, tags: [], notes: "" },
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
    if (mode === "edit") return;
    const now = Date.now();
    setEntries((prev) => [
      ...prev,
      { id: now, title: "", category: "", file: null, tags: [], notes: "" },
    ]);
  };

  const handleRemoveEntry = (id: number) => {
    if (mode === "edit") return;
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const handleSave = () => {
    if (mode === "edit") {
      const entry = entries[0];
      if (!entry) return;
      onSave([entry]);
      onClose();
      return;
    }
    const validEntries = entries.filter((e) => e.file && e.title.trim());
    if (validEntries.length === 0) return;
    onSave(validEntries);
    onClose();
  };

  // Modal body
  const body = (
    <div className="space-y-4 p-6">
      {mode === "add" && (
        <div className="flex items-center justify-end">
          <Button
            variant="tertiary"
            title="Add File"
            size="small"
            onClick={handleAddEntry}
            startIcon={<PlusOutlined />}
          />
        </div>
      )}

      <div className="border border-gray-200 rounded-lg p-4">
        {entries.map((entry) => (
          <div key={entry.id} className="mb-6 last:mb-0">
            {mode === "add" ? (
              // ADD MODE: align Title, File, Delete in one row
              <div className="grid grid-cols-12 gap-4 items-center">
                <div className="col-span-5">
                  <label className="block text-sm font-medium text-gray-900 mb-1">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <TextField
                    placeholder="Enter document title"
                    value={entry.title}
                    onChange={(e) => handleTitleChange(entry.id, e.target.value)}
                    variant="primary"
                    className="w-full h-10"
                  />
                </div>
                <div className="col-span-6">
                  <label className="block text-sm font-medium text-gray-900 mb-1">
                    Upload File <span className="text-red-500">*</span>
                  </label>
                  <InlineFilePicker
                    id={entry.id}
                    value={entry.file}
                    onChange={(file) => handleFileChange(entry.id, file)}
                  />
                </div>
                <div className="col-span-1 flex items-end mt-6">
                  <button
                    onClick={() => handleRemoveEntry(entry.id)}
                    disabled={entries.length === 1}
                    className="p-2 text-red-500 hover:bg-red-100 rounded h-10"
                    aria-label="Remove file row"
                    title="Remove"
                  >
                    <DeleteOutlined />
                  </button>
                </div>
              </div>
            ) : (
              // EDIT MODE: keep existing fields, and allow updating file
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-12">
                  <label className="block text-sm font-medium text-gray-900 mb-1">
                    Title
                  </label>
                  <TextField
                    placeholder="Enter document title"
                    value={entry.title}
                    onChange={(e) => handleTitleChange(entry.id, e.target.value)}
                    variant="primary"
                    className="w-full"
                    disabled
                  />
                </div>

                <div className="col-span-12">
                  <label className="block text-sm font-medium text-gray-900 mb-1">
                    Replace File
                  </label>
                  <InlineFilePicker
                    id={entry.id}
                    value={entry.file}
                    onChange={(file) => handleFileChange(entry.id, file)}
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Select a file to replace the existing upload. Supported types: PDF, DOC, DOCX
                  </p>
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
                        ? selected.map((opt: any) => opt?.value).filter((v: any) => v !== undefined)
                        : [];
                      handleTagsChange(entry.id, values as string[]);
                    }}
                  />
                </div>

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
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const footer = (
    <div className="flex justify-end items-center gap-2">
      <Button variant="tertiary" title="Cancel" onClick={onClose} />
      <Button variant="secondary" title="Save" onClick={handleSave} />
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