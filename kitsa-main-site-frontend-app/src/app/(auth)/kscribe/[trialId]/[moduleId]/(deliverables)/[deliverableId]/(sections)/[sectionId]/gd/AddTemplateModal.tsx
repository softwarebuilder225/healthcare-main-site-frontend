"use client";

import React, { useState, useEffect } from "react";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import FileUploader from "@/components/ui/FileUploader";
import TextField from "@/components/ui/TextField";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";

const ALLOWED_UPLOAD_TYPES = ["PDF", "DOC", "DOCX"] as const;

const CATEGORY_OPTIONS = [{ label: "Templates", value: "Templates" }];
const SOURCE_OPTIONS = [
  { label: "Kitsa", value: "Kitsa" },
  { label: "System", value: "System" },
];

const DocumentDropzone: React.FC<{
  id: string | number;
  value: File | null;
  onChange: (file: File) => void;
  disabled?: boolean;
}> = ({ id, value, onChange, disabled }) => {
  const displayName = value?.name ?? "";
  const hasFileName = Boolean(displayName);

  return (
    <FileUploader
      name={`template-upload-${id}`}
      types={[...ALLOWED_UPLOAD_TYPES]}
      handleChange={onChange}
      disabled={disabled}
      compact
      className="h-10 flex items-center justify-center"
    >
      <div className="w-full px-2 flex items-center justify-between gap-3">
        <div
          className={`text-sm truncate ${hasFileName ? "text-gray-900" : "text-gray-600"}`}
          title={hasFileName ? displayName : undefined}
        >
          {hasFileName
            ? displayName
            : "Drag & drop or click to upload (PDF, DOC, DOCX)"}
        </div>
        <div className="text-xs text-blue-600 whitespace-nowrap">
          {hasFileName ? "Change" : "Browse"}
        </div>
      </div>
    </FileUploader>
  );
};

export type AddTemplateEntry = {
  id: number;
  title: string;
  category: string;
  source: string;
  file: File | null;
};

type AddTemplateModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entries: AddTemplateEntry[]) => Promise<void> | void;
};

const makeEntry = (): AddTemplateEntry => ({
  id: Date.now() + Math.floor(Math.random() * 10_000),
  title: "",
  category: "Templates",
  source: "",
  file: null,
});

export const AddTemplateModal: React.FC<AddTemplateModalProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [entries, setEntries] = useState<AddTemplateEntry[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) setEntries([makeEntry()]);
  }, [isOpen]);

  const update = (id: number, patch: Partial<AddTemplateEntry>) =>
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...patch } : e))
    );

  const handleAddEntry = () => setEntries((prev) => [...prev, makeEntry()]);

  const handleRemoveEntry = (id: number) =>
    setEntries((prev) => prev.filter((e) => e.id !== id));

  const handleSave = async () => {
    if (saving) return;
    const valid = entries.filter(
      (e) => e.file && e.title.trim() && e.category && e.source
    );
    if (!valid.length) return;
    try {
      setSaving(true);
      await onSave(valid);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const body = (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-end">
        <Button
          variant="tertiary"
          title="Add File"
          size="small"
          onClick={handleAddEntry}
          startIcon={<PlusOutlined />}
        />
      </div>

      <div className="border border-gray-200 rounded-lg p-4">
        {entries.map((entry) => (
          <div key={entry.id} className="mb-6 last:mb-0">
            {/* Row 1 – Title · Upload File · Delete */}
            <div className="grid grid-cols-12 gap-4 items-center">
              <div className="col-span-5">
                <label className="block text-sm font-medium text-gray-900 mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <TextField
                  placeholder="Enter template title"
                  value={entry.title}
                  onChange={(e) => update(entry.id, { title: e.target.value })}
                  variant="primary"
                  className="w-full h-10"
                />
              </div>

              <div className="col-span-6">
                <label className="block text-sm font-medium text-gray-900 mb-1">
                  Upload File <span className="text-red-500">*</span>
                </label>
                <DocumentDropzone
                  id={entry.id}
                  value={entry.file}
                  onChange={(file) => update(entry.id, { file })}
                  disabled={saving}
                />
              </div>

              <div className="col-span-1 flex items-end mt-6">
                <button
                  type="button"
                  onClick={() => handleRemoveEntry(entry.id)}
                  disabled={entries.length === 1}
                  className="p-2 text-red-500 hover:bg-red-100 rounded h-10 disabled:opacity-30"
                  aria-label="Remove row"
                  title="Remove"
                >
                  <DeleteOutlined />
                </button>
              </div>
            </div>

            {/* Row 2 – Category · Source */}
            <div className="grid grid-cols-12 gap-4 mt-3">
              <div className="col-span-6">
                <label className="block text-sm font-medium text-gray-900 mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <Select
                  options={CATEGORY_OPTIONS}
                  value={
                    CATEGORY_OPTIONS.find((o) => o.value === entry.category) ??
                    null
                  }
                  onChange={(opt: any) =>
                    update(entry.id, {
                      category: opt?.value ?? "Templates",
                    })
                  }
                  placeholder="Select category"
                />
              </div>

              <div className="col-span-6">
                <label className="block text-sm font-medium text-gray-900 mb-1">
                  Source <span className="text-red-500">*</span>
                </label>
                <Select
                  options={SOURCE_OPTIONS}
                  value={
                    SOURCE_OPTIONS.find((o) => o.value === entry.source) ?? null
                  }
                  onChange={(opt: any) =>
                    update(entry.id, { source: opt?.value ?? "" })
                  }
                  placeholder="Select source"
                />
              </div>
            </div>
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
      title="Upload Files"
      size="xl"
      footer={footer}
    >
      {body}
    </Modal>
  );
};

export default AddTemplateModal;
