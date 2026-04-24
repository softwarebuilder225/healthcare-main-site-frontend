"use client";

import React, { useState, useEffect, useRef } from "react";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { BookOpen } from "lucide-react";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import TextField from "@/components/ui/TextField";
import Modal from "@/components/ui/Modal";
import { PublicationEntry } from "@/types/user-profile";
import { ResearchAndPublication, UserAnswer } from "@/types/user";

// ─── Types ────────────────────────────────────────────────────────────────────

type ItemErrors = {
  title: string;
  year: string;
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
  year: "",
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

// ─── Author field with toggle ────────────────────────────────────────────────────

function AuthorField({
  authors,
  onChange,
}: {
  authors: string[];
  onChange: (names: string[]) => void;
}) {
  const [show, setShow] = useState(authors.length > 0);
  const [raw, setRaw] = useState(() => authors.join(", "));

  // Sync raw when authors change externally (e.g. modal reset)
  const prevAuthorsRef = React.useRef(authors);
  useEffect(() => {
    if (JSON.stringify(prevAuthorsRef.current) !== JSON.stringify(authors)) {
      setRaw(authors.join(", "));
      prevAuthorsRef.current = authors;
    }
  }, [authors]);

  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm font-semibold text-foreground">Author</p>
      <p className="text-xs text-muted-foreground">
        You are an author. Add others that contributed to the publication.
      </p>
      {show ? (
        <TextField
          fullWidth
          placeholder="e.g. Jane Smith, John Doe"
          backgroundColor="#f3f4f6"
          value={raw}
          onChange={(e) => {
            const val = e.target.value;
            setRaw(val);
            onChange(val.split(",").map((a) => a.trim()).filter(Boolean));
          }}
        />
      ) : (
        <button
          type="button"
          onClick={() => setShow(true)}
          className="inline-flex items-center gap-1.5 self-start px-3 py-1.5 text-sm font-medium text-primary border border-primary rounded-full hover:bg-primary/10 transition-colors"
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
    if (item.year) {
      const selected = new Date(item.year);
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      if (selected > today) errs.year = "Publication date cannot be in the future";
    }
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
    value: string | string[]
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

  const handleBlur = (id: string, field: keyof ItemErrors) => {
    setTouched((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? {}), [field]: true },
    }));
    const item = items.find((i) => i.id === id)!;
    validateSingleField(id, field, item);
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
    const original = answers?.team_expertise?.personal_research_publications ?? [];
    const originalItems = original.filter((p: any) => p.title?.trim());
    if (items.length !== originalItems.length) return true;
    const originalFormed = toFormItems(answers).filter((i) => i.title.trim());
    if (items.length !== originalFormed.length) return true;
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
      allTouched[item.id] = { title: true, year: true };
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

  const hasExisting = answers?.team_expertise?.personal_research_publications?.some(
    (p: any) => p.title?.trim()
  );
  const modalTitle = hasExisting ? "Edit Research & Publications" : "Add Research & Publications";

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={modalTitle}
      subtitle="Selected publications you want featured on your profile."
      headerIcon={<BookOpen className="h-5 w-5" />}
      size="lg"
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      bodyClassName="p-6 bg-gray-100"
      footer={
        <div className="flex flex-row justify-end gap-3">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-full px-6"
          />
          <Button
            title="Save changes"
            variant="secondary"
            size="large"
            type="submit"
            form="research-form"
            disabled={loading || !hasFormChanges()}
            className="rounded-full px-6"
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      <form id="research-form" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-6">
          {items.length === 0 && (
            <p className="text-sm text-muted-foreground italic">No publications added yet.</p>
          )}
          {items.map((item, index) => {
            const itemErrors = errors[item.id] ?? emptyItemErrors();
            const itemTouched = touched[item.id] ?? {};

            return (
              <div
                key={item.id}
                className="rounded-xl border border-gray-200 bg-white p-5 relative space-y-4 shadow-sm"
              >
                {/* Header */}
                <div className="flex items-center justify-between -mb-1">
                  <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {`Entry ${index + 1}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive transition-colors"
                    title="Remove publication"
                  >
                    <DeleteOutlined style={{ fontSize: "14px" }} />
                    Remove
                  </button>
                </div>

                {/* Title */}
                <TextField
                  label="Title"
                  fullWidth
                  required
                  showCounter
                  maxLength={300}
                  backgroundColor="#f3f4f6"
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
                  backgroundColor="#f3f4f6"
                  value={item.publisher ?? ""}
                  onChange={(e) => handleChange(item.id, "publisher", e.target.value)}
                />

                {/* Publication Date */}
                <TextField
                  label="Publication Date"
                  type="date"
                  fullWidth
                  max={new Date().toISOString().split("T")[0]}
                  backgroundColor="#f3f4f6"
                  value={item.year ?? ""}
                  onChange={(e) => handleChange(item.id, "year", e.target.value)}
                  onBlur={() => handleBlur(item.id, "year")}
                  error={itemTouched.year && !!itemErrors.year}
                  helperText={itemTouched.year ? itemErrors.year : ""}
                />

                {/* Author */}
                <AuthorField
                  authors={item.authors ?? []}
                  onChange={(names) => handleChange(item.id, "authors", names)}
                />

                {/* Publication URL */}
                <TextField
                  label="Publication URL"
                  fullWidth
                  placeholder="https://"
                  backgroundColor="#f3f4f6"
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
                  backgroundColor="#f3f4f6"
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
          className="mt-4 flex items-center gap-2 text-sm text-primary hover:text-primary/80 font-semibold transition-colors w-full justify-center border-2 border-dashed border-gray-300 rounded-xl py-2.5 bg-white hover:bg-gray-50"
        >
          <PlusOutlined style={{ fontSize: "14px" }} />
          Add publication
        </button>
      </form>
    </Modal>
  );
}


