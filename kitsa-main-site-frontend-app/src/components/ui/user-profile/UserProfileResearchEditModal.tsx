"use client";

import React, { useState, useEffect, useRef } from "react";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import TextField from "@/components/ui/TextField";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import { PublicationEntry } from "@/types/user-profile";
import { ResearchAndPublication, UserAnswer } from "@/types/user";

// ─── Types ────────────────────────────────────────────────────────────────────

type ItemErrors = {
  title: string;
};

type FormErrors = Record<string, ItemErrors>;

// ─── Constants ────────────────────────────────────────────────────────────────

const emptyItem = (): PublicationEntry => ({
  id: crypto.randomUUID(),
  title: "",
  publisher: "",
  year: "",
  authors: [],
  url: "",
  description: "",
});

const emptyItemErrors = (): ItemErrors => ({
  title: "",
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
  const pubs = answers?.team_expertise?.personal_research_publications;
  if (!pubs?.length) return [emptyItem()];
  return pubs.map((pub: ResearchAndPublication) => ({
    id: crypto.randomUUID(),
    title: pub.title || "",
    publisher: pub.publisher || "",
    year: pub.year || "",
    authors: pub.authors || [],
    url: pub.url || "",
    description: pub.description || "",
  }));
};

// ─── Per-item author section ──────────────────────────────────────────────────

function AuthorSection({
  itemId,
  authors,
  onAuthorsChange,
}: {
  itemId: string;
  authors: string[];
  onAuthorsChange: (id: string, names: string[]) => void;
}) {
  const [showSelect, setShowSelect] = useState(authors.length > 0);

  // Build options from already-selected authors so existing values display
  const options = authors.map((a) => ({ value: a, label: a }));
  const value = authors.map((a) => ({ value: a, label: a }));

  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm font-semibold text-gray-800">Author</p>
      <p className="text-xs text-gray-500">
        You are an author. Add others that contributed to the publication.
      </p>

      {showSelect ? (
        <Select
          isMulti
          isSearchable
          isClearable={false}
          options={options}
          value={value}
          placeholder="Search or type a name..."
          noOptionsMessage={({ inputValue }) =>
            inputValue
              ? `No match for "${inputValue}"`
              : "Type a name to add an author"
          }
          onChange={(selected: any) => {
            const names = (selected ?? []).map((s: any) => s.value);
            onAuthorsChange(itemId, names);
          }}
          onInputChange={(inputValue: string, { action }: any) => {
            // Allow creating entries by pressing Enter via inputValue blur trick
          }}
          // Allow free-text input as new tags via onKeyDown
          onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
            const input = (e.target as HTMLInputElement).value?.trim();
            if ((e.key === "Enter" || e.key === "Tab") && input) {
              e.preventDefault();
              if (!authors.includes(input)) {
                onAuthorsChange(itemId, [...authors, input]);
              }
            }
          }}
        />
      ) : (
        <button
          type="button"
          onClick={() => setShowSelect(true)}
          className="inline-flex items-center gap-1.5 self-start px-3 py-1.5 text-sm font-medium text-blue-600 border border-blue-500 rounded-full hover:bg-blue-50 transition-colors"
        >
          <PlusOutlined style={{ fontSize: "12px" }} />
          Add author
        </button>
      )}
    </div>
  );
}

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

  // Re-initialize when modal opens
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
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
    if (touched[id]?.[field as string]) {
      const updatedItem = items.find((i) => i.id === id)!;
      validateSingleField(id, field as keyof ItemErrors, {
        ...updatedItem,
        [field]: value,
      });
    }
  };

  const handleAuthorsChange = (id: string, names: string[]) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, authors: names } : item))
    );
  };

  const handleBlur = (id: string, field: keyof ItemErrors) => {
    setTouched((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? {}), [field]: true },
    }));
    const item = items.find((i) => i.id === id)!;
    validateSingleField(id, field, item);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      // Always keep at least one empty form
      return next.length > 0 ? next : [emptyItem()];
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
        item.title !== orig.title ||
        item.publisher !== orig.publisher ||
        item.year !== orig.year ||
        JSON.stringify(item.authors) !== JSON.stringify(orig.authors) ||
        item.url !== orig.url ||
        item.description !== orig.description
      );
    });
  };

  // ── Submit ──────────────────────────────────────────────────────────────────

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const allTouched: Record<string, Record<string, boolean>> = {};
    items.forEach((item) => {
      allTouched[item.id] = { title: true };
    });
    setTouched(allTouched);
    if (!validateAll(items)) return;
    // Strip placeholder empty item if user never filled it
    const toSave = items.filter((i) => i.title.trim());
    await onConfirm(toSave);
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
                  onChange={(e) => handleChange(item.id, "title", e.target.value)}
                  onBlur={() => handleBlur(item.id, "title")}
                  error={itemTouched.title && !!itemErrors.title}
                  helperText={itemTouched.title ? itemErrors.title : ""}
                />

                {/* Publication / Publisher */}
                <TextField
                  label="Publication / Publisher"
                  fullWidth
                  showCounter
                  maxLength={200}
                  placeholder="e.g. Nature, Journal of Clinical Oncology"
                  value={item.publisher ?? ""}
                  onChange={(e) => handleChange(item.id, "publisher", e.target.value)}
                />

                {/* Publication Date */}
                <TextField
                  label="Publication Date"
                  type="date"
                  fullWidth
                  value={item.year ?? ""}
                  onChange={(e) => handleChange(item.id, "year", e.target.value)}
                />

                {/* Author */}
                <AuthorSection
                  itemId={item.id}
                  authors={item.authors ?? []}
                  onAuthorsChange={handleAuthorsChange}
                />

                {/* Publication URL */}
                <TextField
                  label="Publication URL"
                  fullWidth
                  placeholder="https://"
                  value={item.url ?? ""}
                  onChange={(e) => handleChange(item.id, "url", e.target.value)}
                />

                {/* Description */}
                <TextField
                  label="Description"
                  fullWidth
                  multiple
                  rows={3}
                  showCounter
                  maxLength={2000}
                  placeholder="Briefly describe this publication..."
                  value={item.description ?? ""}
                  onChange={(e) => handleChange(item.id, "description", e.target.value)}
                />
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setItems((prev) => [...prev, emptyItem()])}
          className="mt-4 flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
        >
          <PlusOutlined style={{ fontSize: "14px" }} />
          Add publication
        </button>
      </form>
    </Modal>
  );
}


