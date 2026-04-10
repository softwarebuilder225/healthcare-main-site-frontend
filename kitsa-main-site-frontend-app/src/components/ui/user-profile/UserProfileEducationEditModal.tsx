"use client";

import React, { useState, useEffect, useRef } from "react";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import TextField from "@/components/ui/TextField";
import Modal from "@/components/ui/Modal";
import { EducationEntry } from "@/types/user-profile";
import { UserAnswer } from '@/types/user';

// ─── Types ────────────────────────────────────────────────────────────────────

type ItemErrors = {
  institution: string;
  degree: string;
  start_year: string;
  end_year: string;
};

type FormErrors = Record<string, ItemErrors>;

// ─── Constants ────────────────────────────────────────────────────────────────

const emptyItem = (): EducationEntry => ({
  id: crypto.randomUUID(),
  institution: "",
  degree: "",
  start_year: "",
  end_year: "",
  is_current: false,
  description: "",
});

const emptyItemErrors = (): ItemErrors => ({
  institution: "",
  degree: "",
  start_year: "",
  end_year: "",
});

// ─── Props ────────────────────────────────────────────────────────────────────

interface UserProfileEducationEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  answers: UserAnswer;
  onConfirm: (items: EducationEntry[]) => Promise<void>;
  loading: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const toFormItems = (answers: UserAnswer): EducationEntry[] => {
  if (!answers?.team_expertise?.personal_education?.length) return [emptyItem()];
  return answers.team_expertise.personal_education.map((edu: EducationEntry) => ({
    id: crypto.randomUUID(),
    institution: edu.institution || "",
    degree: edu.degree || "",
    start_year: edu.start_year || "",
    end_year: edu.end_year || "",
    is_current: edu.is_current ?? false,
    description: edu.description || "",
  }));
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function UserProfileEducationEditModal({
  isOpen,
  onClose,
  answers,
  onConfirm,
  loading,
}: UserProfileEducationEditModalProps) {
  const [items, setItems] = useState<EducationEntry[]>(() =>
    toFormItems(answers)
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<
    Record<string, Record<string, boolean>>
  >({});

  const prevIsOpenRef = useRef<boolean>(false);

  // Initialize only when modal transitions from closed → open
  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      setItems(toFormItems(answers));
      setErrors({});
      setTouched({});
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, answers]);

  // ── Validation ──────────────────────────────────────────────────────────────

  const validateItem = (item: EducationEntry): ItemErrors => {
    const errs = emptyItemErrors();
    if (!item.institution.trim()) errs.institution = "Institution is required";
    if (!item.degree.trim()) errs.degree = "Degree is required";
    if (!item.start_year) errs.start_year = "Start date is required";
    if (
      !item.is_current &&
      item.end_year &&
      item.start_year &&
      item.end_year < item.start_year
    ) {
      errs.end_year = "End date must be after start date";
    }
    return errs;
  };

  const hasItemErrors = (errs: ItemErrors) => Object.values(errs).some(Boolean);

  const validateAll = (data: EducationEntry[]): boolean => {
    const newErrors: FormErrors = {};
    let valid = true;
    data.forEach((item) => {
      const errs = validateItem(item);
      newErrors[item.id] = errs;
      if (hasItemErrors(errs)) valid = false;
    });
    setErrors(newErrors);
    return valid;
  };

  const validateSingleField = (
    itemId: string,
    field: keyof ItemErrors,
    item: EducationEntry
  ) => {
    const errs = validateItem(item);
    setErrors((prev) => ({
      ...prev,
      [itemId]: {
        ...(prev[itemId] ?? emptyItemErrors()),
        [field]: errs[field],
      },
    }));
  };

  // ── Item mutations ──────────────────────────────────────────────────────────

  const handleChange = (
    id: string,
    field: keyof EducationEntry,
    value: string | boolean
  ) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );

    // If is_current toggled on, clear end_year error
    if (field === "is_current" && value === true) {
      setErrors((prev) => ({
        ...prev,
        [id]: { ...(prev[id] ?? emptyItemErrors()), end_year: "" },
      }));
    }

    // Re-validate touched fields
    if (touched[id]?.[field as string] && field !== "is_current") {
      const updatedItem = items.find((i) => i.id === id)!;
      const merged = { ...updatedItem, [field]: value } as EducationEntry;
      validateSingleField(id, field as keyof ItemErrors, merged);
    }
  };

  const handleBlur = (id: string, field: keyof ItemErrors) => {
    setTouched((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? {}), [field]: true },
    }));
    const item = items.find((i) => i.id === id)!;
    validateSingleField(id, field, item);
  };

  const handleAddItem = () => {
    setItems((prev) => [...prev, emptyItem()]);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      return next.length ? next : [emptyItem()];
    });
    setErrors((prev) => {
      const { [id]: _, ...rest } = prev;
      return rest;
    });
    setTouched((prev) => {
      const { [id]: _, ...rest } = prev;
      return rest;
    });
  };

  const hasFormChanges = () => {
    const original = toFormItems(answers);
    if (items.length !== original.length) return true;
    return items.some((item, i) => {
      const orig = original[i];
      return (
        item.institution !== orig.institution ||
        item.degree !== orig.degree ||
        item.start_year !== orig.start_year ||
        item.end_year !== orig.end_year ||
        item.is_current !== orig.is_current ||
        item.description !== orig.description
      );
    });
  };

  // ── Submit ──────────────────────────────────────────────────────────────────

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const allTouched: Record<string, Record<string, boolean>> = {};
    items.forEach((item) => {
      allTouched[item.id] = {
        institution: true,
        degree: true,
        start_year: true,
        end_year: true,
      };
    });
    setTouched(allTouched);
    if (!validateAll(items)) return;
    await onConfirm(items);
  };

  // ── Close ───────────────────────────────────────────────────────────────────

  const handleClose = () => {
    setItems(toFormItems(answers));
    setErrors({});
    setTouched({});
    onClose();
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Edit Education"
      size="xl"
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      bodyClassName="p-6"
      footer={
        <div className="flex flex-col sm:flex-row justify-end gap-3">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="w-full sm:w-auto order-2 sm:order-1"
          />
          <Button
            title="Save"
            variant="secondary"
            size="large"
            type="submit"
            form="education-form"
            disabled={loading || !hasFormChanges()}
            className="w-full sm:w-auto order-1 sm:order-2"
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      <form id="education-form" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-6">
          {items.map((item, index) => {
            const itemErrors = errors[item.id] ?? emptyItemErrors();
            const itemTouched = touched[item.id] ?? {};

            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 border border-gray-200 rounded-lg p-4"
              >
                {/* Header row */}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Education {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    title="Remove education"
                  >
                    <DeleteOutlined style={{ fontSize: "16px" }} />
                  </button>
                </div>

                {/* Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    label="Institution"
                    fullWidth
                    required
                    showCounter
                    maxLength={150}
                    value={item.institution}
                    onChange={(e) =>
                      handleChange(item.id, "institution", e.target.value)
                    }
                    onBlur={() => handleBlur(item.id, "institution")}
                    error={itemTouched.institution && !!itemErrors.institution}
                    helperText={
                      itemTouched.institution ? itemErrors.institution : ""
                    }
                  />
                  <TextField
                    label="Degree"
                    fullWidth
                    required
                    showCounter
                    maxLength={150}
                    value={item.degree}
                    onChange={(e) =>
                      handleChange(item.id, "degree", e.target.value)
                    }
                    onBlur={() => handleBlur(item.id, "degree")}
                    error={itemTouched.degree && !!itemErrors.degree}
                    helperText={itemTouched.degree ? itemErrors.degree : ""}
                  />
                </div>

                {/* Date range */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    label="Start Date"
                    type="month"
                    fullWidth
                    required
                    value={item.start_year}
                    onChange={(e) =>
                      handleChange(item.id, "start_year", e.target.value)
                    }
                    onBlur={() => handleBlur(item.id, "start_year")}
                    error={itemTouched.start_year && !!itemErrors.start_year}
                    helperText={
                      itemTouched.start_year ? itemErrors.start_year : ""
                    }
                  />
                  {!item.is_current && (
                    <TextField
                      label="End Date"
                      type="month"
                      fullWidth
                      value={item.end_year}
                      onChange={(e) =>
                        handleChange(item.id, "end_year", e.target.value)
                      }
                      onBlur={() => handleBlur(item.id, "end_year")}
                      error={itemTouched.end_year && !!itemErrors.end_year}
                      helperText={
                        itemTouched.end_year ? itemErrors.end_year : ""
                      }
                      min={item.start_year || undefined}
                    />
                  )}
                </div>

                {/* Currently studying checkbox */}
                <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer w-fit">
                  <input
                    type="checkbox"
                    checked={item.is_current}
                    onChange={(e) =>
                      handleChange(item.id, "is_current", e.target.checked)
                    }
                    className="w-4 h-4 rounded border-gray-300 text-blue-600"
                  />
                  I currently study here
                </label>

                <TextField
                  label="Description"
                  fullWidth
                  multiple
                  rows={3}
                  showCounter
                  maxLength={500}
                  value={item.description}
                  onChange={(e) =>
                    handleChange(item.id, "description", e.target.value)
                  }
                />
              </div>
            );
          })}
        </div>

        {/* Add another */}
        <button
          type="button"
          onClick={handleAddItem}
          className="mt-4 flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
        >
          <PlusOutlined style={{ fontSize: "14px" }} />
          Add another education
        </button>
      </form>
    </Modal>
  );
}
