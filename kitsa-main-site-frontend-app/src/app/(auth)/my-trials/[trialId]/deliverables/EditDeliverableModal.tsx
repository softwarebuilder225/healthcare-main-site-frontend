"use client";

import React, { useEffect, useRef, useState } from "react";
import { CaretDownOutlined, CloseOutlined } from "@ant-design/icons";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import type { DeliverableRow } from "@/types/my-trials";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import Chip from "@/components/ui/Chip";

interface EditDeliverableModalProps {
  isOpen: boolean;
  onClose: () => void;
  deliverable: DeliverableRow | null;
  isSaving: boolean;
  statusOptions: { value: string; label: string }[];
  availableTags: { value: string; label: string }[];
  onSave: (payload: {
    description?: string;
    stage?: string;
    category?: string;
    notes?: string;
    status?: string;
    tags?: string[];
  }) => Promise<void> | void;
}

export default function EditDeliverableModal({
  isOpen,
  onClose,
  deliverable,
  isSaving,
  statusOptions,
  availableTags,
  onSave,
}: EditDeliverableModalProps) {
  const [description, setDescription] = useState("");
  const [stage, setStage] = useState("");
  const [category, setCategory] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  // Local dropdown state for status
  const [statusOpen, setStatusOpen] = useState(false);
  const statusDropdownRef = useRef<HTMLDivElement | null>(null);

  // sync local state when document changes / modal opens
  useEffect(() => {
    if (!deliverable) return;
    setDescription(deliverable.description || "");
    setStage(deliverable.stage || "");
    setCategory(deliverable.category || "");
    setNotes(deliverable.notes || "");
    setStatus(deliverable.status || "");
    setTags(deliverable.tags || []);
  }, [deliverable]);

  // Close status dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        statusDropdownRef.current &&
        !statusDropdownRef.current.contains(e.target as Node)
      ) {
        setStatusOpen(false);
      }
    };
    if (statusOpen) {
      window.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
    };
  }, [statusOpen]);

  const handleSave = async () => {
    await onSave({
      description: description.trim() || undefined,
      stage: stage.trim() || undefined,
      category: category.trim() || undefined,
      notes: notes.trim() || undefined,
      status: status.trim() || undefined,
      tags: tags.length ? tags : undefined,
    });
  };

  if (!deliverable) return null;

  const currentStatusOption =
    statusOptions.find((s) => s.value === status) || null;

  // map current tags (string[]) to CreatableAutocomplete value
  const tagValue = tags.map((t) => ({ label: t, value: t }));
  const tagOptions = availableTags;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      showHeader={true}
      customHeader={
        <div className="flex items-center justify-between w-full">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Edit Deliverable
            </h3>
            <p className="text-sm text-gray-600 mt-1">{deliverable.name}</p>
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
            title="Save"
            onClick={handleSave}
            variant="secondary"
            disabled={isSaving}
            endIcon={
              isSaving ? <Spin size="small" color="white" /> : undefined
            }
          />
        </div>
      }
    >
      <div className="p-6 space-y-6">
        {/* Description full-width */}
        <div className="space-y-1">
          <label className="block text-xs font-medium text-gray-700">
            Description
          </label>
          <TextField
            multiple
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            variant="primary"
            className="w-full"
          />
        </div>

        {/* Two-column layout: Stage / Category */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-gray-700">
              Stage
            </label>
            <TextField
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              variant="primary"
              className="w-full"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-gray-700">
              Category
            </label>
            <TextField
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              variant="primary"
              className="w-full"
            />
          </div>
        </div>

        {/* Two-column layout: Status / Tags */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Status: Chip-based dropdown (local state only) */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-gray-700">
              Status
            </label>
            <div
              className="relative mt-1"
              ref={statusDropdownRef}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className={`w-full flex items-center justify-between px-2 py-1 rounded-lg border border-gray-300 bg-white min-h-[38px] focus:outline-none focus:ring-2 focus:ring-blue-400`}
                onClick={() => setStatusOpen((v) => !v)}
                disabled={isSaving}
              >
                <span>
                  <Chip
                    status={status || "draft"}
                    label={currentStatusOption?.label || "Select status"}
                    className={
                      !status
                        ? "bg-gray-100 text-gray-500 border border-gray-200"
                        : ""
                    }
                  />
                </span>
                <span className="ml-2 flex items-center">
                  <CaretDownOutlined
                    className={`transition-transform ${statusOpen ? "rotate-180" : ""
                      }`}
                  />
                </span>
              </button>

              {statusOpen && !isSaving && (
                <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg py-2 max-h-60 overflow-auto">
                  {statusOptions.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      className={`w-full flex items-center px-3 py-1.5 hover:bg-gray-50 text-left ${status === s.value ? "bg-blue-50" : ""
                        }`}
                      onClick={() => {
                        setStatus(s.value);
                        setStatusOpen(false);
                      }}
                    >
                      <Chip
                        status={s.value || "draft"}
                        label={s.label || "Draft"}
                        className={
                          !s.value
                            ? "bg-gray-100 text-gray-500 border border-gray-200"
                            : ""
                        }
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Tags with CreatableAutocomplete */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-gray-700">
              Tags
            </label>
            <div className="mt-1">
              <CreatableAutocomplete
                className="w-full"
                isMulti
                options={tagOptions}
                value={tagValue}
                onChange={(value: any) => {
                  const arr = Array.isArray(value) ? value : [];
                  setTags(arr.map((v) => v.value as string));
                }}
                placeholder="Select or create tags"
                hideCreateLabel={true}
              />
            </div>
          </div>
        </div>

        {/* Notes full-width */}
        <div className="space-y-1">
          <label className="block text-xs font-medium text-gray-700">
            Notes
          </label>
          <TextField
            multiple
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            variant="primary"
            className="w-full"
          />
        </div>
      </div>
    </Modal>
  );
}