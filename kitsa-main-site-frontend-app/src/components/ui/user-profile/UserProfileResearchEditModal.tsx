"use client";

import React, { useState, useEffect, useRef } from "react";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import TextField from "@/components/ui/TextField";
import Modal from "@/components/ui/Modal";
import { PublicationEntry, UserInfoProfile } from "@/types/user-profile";
import { ResearchAndPublication, UserAnswer } from '@/types/user';

// ─── Types ────────────────────────────────────────────────────────────────────

type ItemErrors = {
  title: string;
  journal: string;
};

type FormErrors = Record<string, ItemErrors>;

// ─── Constants ────────────────────────────────────────────────────────────────

const emptyItem = (): PublicationEntry => ({
  id: crypto.randomUUID(),
  title: "",
  journal: "",
  year: "",
  authors: "",
  doi: "",
  url: "",
  citations: undefined,
  trials_led: undefined,
  patients_enrolled: undefined,
});

const emptyItemErrors = (): ItemErrors => ({
  title: "",
  journal: "",
});

// ─── Props ────────────────────────────────────────────────────────────────────

interface UserProfileResearchEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  answers: UserAnswer;
  onConfirm: (items: PublicationEntry[]) => Promise<void>;
  loading: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const toFormItems = (answers: UserAnswer): PublicationEntry[] => {
  if (!answers?.team_expertise?.personal_research_publications?.length) return [];
  return answers.team_expertise.personal_research_publications.map((pub: ResearchAndPublication) => ({
    id: crypto.randomUUID(),
    title: pub.title || "",
    journal: pub.journal || "",
    year: pub.year || "",
    authors: pub.authors || "",
    doi: pub.doi || "",
    url: pub.url || "",
    citations: pub.citations,
    trials_led: pub.trials_led,
    patients_enrolled: pub.patients_enrolled,
  }));
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function UserProfileResearchEditModal({
  isOpen,
  onClose,
  answers,
  onConfirm,
  loading,
}: UserProfileResearchEditModalProps) {
  const [items, setItems] = useState<PublicationEntry[]>(() =>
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

  const validateItem = (item: PublicationEntry): ItemErrors => {
    const errs = emptyItemErrors();
    if (!item.title.trim()) errs.title = "Title is required";
    return errs;
  };

  const hasItemErrors = (errs: ItemErrors) => Object.values(errs).some(Boolean);

  const validateAll = (data: PublicationEntry[]): boolean => {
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
    item: PublicationEntry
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
    field: keyof PublicationEntry,
    value: string
  ) => {
    const numericFields: (keyof PublicationEntry)[] = [
      "citations",
      "trials_led",
      "patients_enrolled",
    ];

    const parsedValue = numericFields.includes(field)
      ? value === ""
        ? undefined
        : Number(value)
      : value;

    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [field]: parsedValue } : item
      )
    );
    if (touched[id]?.[field as string]) {
      const updatedItem = items.find((i) => i.id === id)!;
      const merged = { ...updatedItem, [field]: parsedValue };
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
    setItems((prev) => prev.filter((item) => item.id !== id));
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
        item.title !== orig.title ||
        item.journal !== orig.journal ||
        item.year !== orig.year ||
        item.authors !== orig.authors ||
        item.doi !== orig.doi ||
        item.url !== orig.url ||
        item.citations !== orig.citations ||
        item.trials_led !== orig.trials_led ||
        item.patients_enrolled !== orig.patients_enrolled
      );
    });
  };

  // ── Submit ──────────────────────────────────────────────────────────────────

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const allTouched: Record<string, Record<string, boolean>> = {};
    items.forEach((item) => {
      allTouched[item.id] = { title: true, journal: true };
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
      title="Edit Research & Publications"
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
            form="research-form"
            disabled={loading || !hasFormChanges()}
            className="w-full sm:w-auto order-1 sm:order-2"
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      <form id="research-form" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-6">
          {items.length === 0 && (
            <p className="text-sm text-gray-400 italic text-center py-4">
              No publications yet. Add your first one below.
            </p>
          )}

          {items.map((item, index) => {
            const itemErrors = errors[item.id] ?? emptyItemErrors();
            const itemTouched = touched[item.id] ?? {};

            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 border border-gray-200 rounded-lg p-4"
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Publication {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    title="Remove publication"
                  >
                    <DeleteOutlined style={{ fontSize: "16px" }} />
                  </button>
                </div>

                {/* Title */}
                <TextField
                  label="Title"
                  fullWidth
                  required
                  showCounter
                  maxLength={300}
                  value={item.title}
                  onChange={(e) =>
                    handleChange(item.id, "title", e.target.value)
                  }
                  onBlur={() => handleBlur(item.id, "title")}
                  error={itemTouched.title && !!itemErrors.title}
                  helperText={itemTouched.title ? itemErrors.title : ""}
                />

                {/* Authors */}
                <TextField
                  label="Authors"
                  fullWidth
                  showCounter
                  maxLength={500}
                  placeholder="e.g. Smith J, Doe A, et al."
                  value={item.authors ?? ""}
                  onChange={(e) =>
                    handleChange(item.id, "authors", e.target.value)
                  }
                />

                {/* Journal + Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    label="Journal / Conference"
                    fullWidth
                    showCounter
                    maxLength={200}
                    value={item.journal}
                    onChange={(e) =>
                      handleChange(item.id, "journal", e.target.value)
                    }
                    onBlur={() => handleBlur(item.id, "journal")}
                    error={itemTouched.journal && !!itemErrors.journal}
                    helperText={itemTouched.journal ? itemErrors.journal : ""}
                  />
                  <TextField
                    label="Publication Date"
                    type="month"
                    fullWidth
                    value={item.year}
                    onChange={(e) =>
                      handleChange(item.id, "year", e.target.value)
                    }
                  />
                </div>

                {/* DOI + URL */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    label="DOI"
                    fullWidth
                    placeholder="e.g. 10.1000/xyz123"
                    value={item.doi ?? ""}
                    onChange={(e) =>
                      handleChange(item.id, "doi", e.target.value)
                    }
                  />
                  <TextField
                    label="URL"
                    fullWidth
                    placeholder="https://"
                    value={item.url ?? ""}
                    onChange={(e) =>
                      handleChange(item.id, "url", e.target.value)
                    }
                  />
                </div>

                {/* Citations + Trials Led + Patients Enrolled */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <TextField
                    label="Citations"
                    type="number"
                    fullWidth
                    placeholder="0"
                    value={
                      item.citations !== undefined ? String(item.citations) : ""
                    }
                    onChange={(e) =>
                      handleChange(item.id, "citations", e.target.value)
                    }
                  />
                  <TextField
                    label="Trials Led"
                    type="number"
                    fullWidth
                    placeholder="0"
                    value={
                      item.trials_led !== undefined
                        ? String(item.trials_led)
                        : ""
                    }
                    onChange={(e) =>
                      handleChange(item.id, "trials_led", e.target.value)
                    }
                  />
                  <TextField
                    label="Patients Enrolled"
                    type="number"
                    fullWidth
                    placeholder="0"
                    value={
                      item.patients_enrolled !== undefined
                        ? String(item.patients_enrolled)
                        : ""
                    }
                    onChange={(e) =>
                      handleChange(item.id, "patients_enrolled", e.target.value)
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleAddItem}
          className="mt-4 flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
        >
          <PlusOutlined style={{ fontSize: "14px" }} />
          Add publication
        </button>
      </form>
    </Modal>
  );
}
