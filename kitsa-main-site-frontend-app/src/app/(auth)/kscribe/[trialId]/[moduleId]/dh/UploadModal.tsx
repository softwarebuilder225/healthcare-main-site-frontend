"use client";

import React, { useState, useEffect } from "react";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import FileUploader from "@/components/ui/FileUploader";
import TextField from "@/components/ui/TextField";
import Modal from "@/components/ui/Modal";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import Autocomplete from "@/components/ui/Autocomplete";

const ALLOWED_UPLOAD_TYPES = ["PDF", "DOC", "DOCX"] as const;

const DocumentDropzone: React.FC<{
  id: string | number;
  value: File | null;
  onChange: (file: File) => void;
  disabled?: boolean;
  currentFileName?: string;
  compact?: boolean;
}> = ({ id, value, onChange, disabled, currentFileName, compact = false }) => {
  const displayName = value?.name || currentFileName || "";
  const hasFileName = Boolean(displayName);

  return (
    <FileUploader
      name={`document-upload-${id}`}
      types={[...ALLOWED_UPLOAD_TYPES]}
      handleChange={onChange}
      disabled={disabled}
      compact={compact}
      className={compact ? "h-10 flex items-center justify-center" : ""}
    >
      {compact ? (
        <div className="w-full px-2 flex items-center justify-between gap-3">
          <div
            className={`text-sm truncate ${hasFileName ? "text-foreground" : "text-muted-foreground"}`}
            title={hasFileName ? displayName : undefined}
          >
            {hasFileName ? displayName : "Drag & drop or click to upload (PDF, DOC, DOCX)"}
          </div>
          <div className="text-xs text-primary whitespace-nowrap">
            {hasFileName ? "Change" : "Browse"}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="text-sm text-muted-foreground">
            <span className="font-medium text-primary">Click to upload</span> or drag and drop
          </div>
          <div className="text-xs text-muted-foreground">PDF, DOC, DOCX</div>
          {hasFileName && (
            <div className="text-sm text-foreground truncate" title={displayName}>
              {value ? "Selected: " : "Current: "}
              <span className="font-medium">{displayName}</span>
            </div>
          )}
        </div>
      )}
    </FileUploader>
  );
};

export type UploadFormEntry = {
  id: number;
  title: string;
  category: string;
  source?: string;
  file: File | null;
  currentFileName?: string; // NEW: keep current filename for display
  tags?: string[];
  notes?: string;
  associatedDeliverables?: Array<{ id: number; name: string; label?: string; value?: any }>;
};

type UploadDocumentsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entries: UploadFormEntry[]) => Promise<void> | void;
  mode?: "add" | "edit";
  initialRow?: {
    id: number;
    title: string;
    category: string;
    source?: string;
    tags: string[];
    notes: string;
    file_name?: string; // NEW: pass current filename from page
    associatedDeliverables?: Array<{ id: number; name: string; label?: string; value?: any }>;
  } | null;
  tagOptions?: string[];
  categoryOptions?: string[];
  sourceOptions?: string[];
  deliverableOptions?: Array<{ id: number; name: string }>;
};

const UploadDocumentsModal: React.FC<UploadDocumentsModalProps> = ({
  isOpen,
  onClose,
  onSave,
  mode = "add",
  initialRow = null,
  tagOptions = [],
  categoryOptions = [],
  sourceOptions = [],
  deliverableOptions = [],
}) => {
  const [entries, setEntries] = useState<UploadFormEntry[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (mode === "edit" && initialRow) {
      setEntries([
        {
          id: initialRow.id,
          title: initialRow.title || "",
          category: initialRow.category || "",
          source: initialRow.source || "",
          file: null,
          currentFileName: initialRow.file_name || "", // NEW: set current filename
          tags: Array.isArray(initialRow.tags) ? initialRow.tags : [],
          notes: initialRow.notes || "",
          associatedDeliverables: initialRow.associatedDeliverables || [],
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

  const handleSourceChange = (id: number, value: string) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, source: value } : e))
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

  const handleAssocDeliverablesChange = (id: number, next: any[]) => {
    setEntries((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, associatedDeliverables: next } : e
      )
    );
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

  const handleSave = async () => {
    if (saving) return;
    if (mode === "edit") {
      const entry = entries[0];
      if (!entry) return;
      try {
        setSaving(true);
        await onSave([entry]);
        onClose(); // close only after successful save
      } catch (e) {
        console.error(e);
      } finally {
        setSaving(false);
      }
      return;
    }

    const validEntries = entries.filter((e) => e.file && e.title.trim());
    if (validEntries.length === 0) return;
    try {
      setSaving(true);
      await onSave(validEntries);
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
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

      <div className="border border-border rounded-lg p-4">
        {entries.map((entry) => (
          <div key={entry.id} className="mb-6 last:mb-0">
            {mode === "add" ? (
              // ADD MODE: align Title, File, Delete in one row
              <div className="grid grid-cols-12 gap-4 items-center">
                <div className="col-span-5">
                  <label className="block text-sm font-medium text-foreground mb-1">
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
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Upload File <span className="text-red-500">*</span>
                  </label>
                  <DocumentDropzone
                    id={entry.id}
                    value={entry.file}
                    onChange={(file) => handleFileChange(entry.id, file)}
                    disabled={saving}
                    compact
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
              // EDIT MODE: update title, file, category, tags, notes, and associated deliverables
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-12">
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Title
                  </label>
                  <TextField
                    placeholder="Enter document title"
                    value={entry.title}
                    onChange={(e) => handleTitleChange(entry.id, e.target.value)}
                    variant="primary"
                    className="w-full"
                  />
                </div>

                <div className="col-span-12">
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Upload File
                  </label>
                  <DocumentDropzone
                    id={entry.id}
                    value={entry.file}
                    currentFileName={entry.currentFileName}
                    onChange={(file) => handleFileChange(entry.id, file)}
                    disabled={saving}
                  />
                  <p className="mt-1 text-xs text-muted-foreground">
                    Select a file to replace the existing upload. Supported types: PDF, DOC, DOCX
                  </p>
                </div>

                <div className="col-span-12">
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Category
                  </label>
                  <CreatableAutocomplete
                    fullWidth
                    value={entry.category ? { label: entry.category, value: entry.category } : null}
                    options={categoryOptions.map((c) => ({ label: c, value: c }))}
                    placeholder="Select or create category"
                    onChange={(selected: any) => {
                      handleCategoryChange(entry.id, selected?.value ?? "");
                    }}
                    menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                    menuPosition="fixed"
                  />
                </div>

                <div className="col-span-12">
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Source
                  </label>
                  <CreatableAutocomplete
                    fullWidth
                    value={entry.source ? { label: entry.source, value: entry.source } : null}
                    options={sourceOptions.map((s) => ({ label: s, value: s }))}
                    placeholder="Select or create source"
                    onChange={(selected: any) => {
                      handleSourceChange(entry.id, selected?.value ?? "");
                    }}
                    menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                    menuPosition="fixed"
                  />
                </div>

                <div className="col-span-12">
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Associated Deliverables
                  </label>
                  <Autocomplete
                    fullWidth
                    isMulti
                    options={deliverableOptions || []}
                    value={entry.associatedDeliverables || []}
                    placeholder="Select deliverables"
                    onChange={(selected: any) => {
                      const next = Array.isArray(selected) ? selected : selected ? [selected] : [];
                      handleAssocDeliverablesChange(entry.id, next);
                    }}
                    menuPortalTarget={typeof window !== "undefined" ? document.body : null}
                    styles={{
                      menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
                    }}
                  />
                </div>

                <div className="col-span-12">
                  <label className="block text-sm font-medium text-foreground mb-1">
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
                  <label className="block text-sm font-medium text-foreground mb-1">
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
      <Button
        variant="secondary"
        title={saving ? "Saving..." : "Save"}
        onClick={handleSave}
        disabled={saving}
      />
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "edit" ? "Edit Document" : "Upload Files"}
      size="xl"
      footer={footer}
    >
      {body}
    </Modal>
  );
};

export default UploadDocumentsModal;