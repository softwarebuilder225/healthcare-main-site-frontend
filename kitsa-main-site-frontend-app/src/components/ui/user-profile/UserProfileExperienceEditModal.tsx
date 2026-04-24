"use client";

import React, { useState, useEffect, useRef } from "react";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { Briefcase } from "lucide-react";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import Modal from "@/components/ui/Modal";
import { ExperienceEntry } from "@/types/user-profile";
import { UserAnswer } from '@/types/user';

// ─── Date helpers ────────────────────────────────────────────────────────────

const MONTHS = [
  { value: "01", label: "January" },
  { value: "02", label: "February" },
  { value: "03", label: "March" },
  { value: "04", label: "April" },
  { value: "05", label: "May" },
  { value: "06", label: "June" },
  { value: "07", label: "July" },
  { value: "08", label: "August" },
  { value: "09", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 80 }, (_, i) => String(currentYear - i));

function splitDate(val?: string): { year: string; month: string } {
  if (!val) return { year: "", month: "" };
  const [y, m] = val.split("-");
  return { year: y ?? "", month: m ?? "" };
}

function combineDate(year: string, month: string): string {
  if (!year && !month) return "";
  if (year && month) return `${year}-${month}`;
  return year || month;
}

const selectClass =
  "w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500";

function MonthYearPicker({
  label,
  value,
  onChange,
  error,
  helperText,
  minYear,
  minMonth,
  required,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  error?: boolean;
  helperText?: string;
  minYear?: string;
  minMonth?: string;
  required?: boolean;
}) {
  // Track month and year as independent internal state to prevent
  // month value from bleeding into the year field when year isn't set yet.
  const [internalMonth, setInternalMonth] = React.useState(() => splitDate(value).month);
  const [internalYear, setInternalYear] = React.useState(() => splitDate(value).year);

  // Sync internal state when the prop value changes externally (e.g. modal reset)
  React.useEffect(() => {
    const { year: y, month: m } = splitDate(value);
    setInternalYear(y);
    setInternalMonth(m);
  }, [value]);

  const currentMonth = new Date().getMonth() + 1; // 1-based
  const filteredMonths = MONTHS.filter((m) => {
    const mVal = parseInt(m.value, 10);
    if (internalYear === String(currentYear) && mVal > currentMonth) return false;
    if (minMonth && internalYear === minYear && mVal <= parseInt(minMonth, 10)) return false;
    return true;
  });
  const filteredYears = minYear ? YEARS.filter((y) => y >= minYear) : YEARS;
  const yearOptions = filteredYears.map((y) => ({ value: y, label: y }));

  const handleMonthChange = (opt: any) => {
    const newMonth = opt?.value ?? "";
    setInternalMonth(newMonth);
    // Only propagate when year is also set; avoids storing bare month as year
    if (internalYear) onChange(combineDate(internalYear, newMonth));
  };

  const handleYearChange = (opt: any) => {
    const newYear = opt?.value ?? "";
    setInternalYear(newYear);
    onChange(combineDate(newYear, internalMonth));
  };

  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm font-semibold text-foreground">
        {label}{required && <span className="text-destructive ml-0.5">*</span>}
      </p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-muted-foreground mb-1">Month</p>
          <Select
            options={filteredMonths}
            value={filteredMonths.find((m) => m.value === internalMonth) ?? null}
            onChange={handleMonthChange}
            placeholder="Month"
            backgroundColor="#f3f4f6"
            styles={error ? { control: (b: any) => ({ ...b, borderColor: "#ef4444" }) } : undefined}
          />
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-1">Year</p>
          <Select
            options={yearOptions}
            value={internalYear ? { value: internalYear, label: internalYear } : null}
            onChange={handleYearChange}
            placeholder="Year"
            backgroundColor="#f3f4f6"
            styles={error ? { control: (b: any) => ({ ...b, borderColor: "#ef4444" }) } : undefined}
          />
        </div>
      </div>
      {internalMonth && !internalYear && (
        <p className="text-xs mt-0.5 text-destructive flex items-center gap-1">
          <span>⊘</span> Year is required
        </p>
      )}
      {helperText && (
        <p className={`text-xs mt-0.5 ${error ? "text-destructive" : "text-muted-foreground"}`}>
          {helperText}
        </p>
      )}
    </div>
  );
}

// ─── Types ────────────────────────────────────────────────────────────────────

type ItemErrors = {
  title: string;
  organization: string;
  start_year: string;
  end_year: string;
};

type FormErrors = Record<string, ItemErrors>;

// ─── Constants ────────────────────────────────────────────────────────────────

const emptyItem = (): ExperienceEntry => ({
  id: crypto.randomUUID(),
  title: "",
  organization: "",
  department: "",
  start_year: "",
  end_year: "",
  is_current: false,
  description: "",
});

const emptyItemErrors = (): ItemErrors => ({
  title: "",
  organization: "",
  start_year: "",
  end_year: "",
});

// ─── Props ────────────────────────────────────────────────────────────────────

interface UserProfileExperienceEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  answers: UserAnswer;
  onConfirm: (items: ExperienceEntry[]) => Promise<void>;
  loading: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const toFormItems = (answers: UserAnswer): ExperienceEntry[] => {
  if (!answers?.team_expertise?.personal_experience?.length) return [];
  return answers.team_expertise.personal_experience.map((exp: ExperienceEntry) => ({
    id: crypto.randomUUID(),
    title: exp.title || "",
    organization: exp.organization || "",
    department: exp.department || "",
    start_year: exp.start_year || "",
    end_year: exp.end_year || "",
    is_current: exp.is_current ?? false,
    description: exp.description || "",
  }));
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function UserProfileExperienceEditModal({
  isOpen,
  onClose,
  answers,
  onConfirm,
  loading,
}: UserProfileExperienceEditModalProps) {
  const [items, setItems] = useState<ExperienceEntry[]>(() =>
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

  const validateItem = (item: ExperienceEntry): ItemErrors => {
    const errs = emptyItemErrors();
    if (!item.title.trim()) errs.title = "Job title is required";
    if (!item.organization.trim()) errs.organization = "Company is required";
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

  const validateAll = (data: ExperienceEntry[]): boolean => {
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
    item: ExperienceEntry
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
    field: keyof ExperienceEntry,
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
      const merged = { ...updatedItem, [field]: value } as ExperienceEntry;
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
        item.organization !== orig.organization ||
        item.department !== orig.department ||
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
    // Touch all fields
    const allTouched: Record<string, Record<string, boolean>> = {};
    items.forEach((item) => {
      allTouched[item.id] = {
        title: true,
        organization: true,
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

  const hasExisting = !!(answers?.team_expertise?.personal_experience?.some(
    (e: ExperienceEntry) => e.title?.trim()
  ));
  const modalTitle = hasExisting ? "Edit Experience" : "Add Experience";

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={modalTitle}
      subtitle="Add roles you've held. The most recent should be at the top."
      headerIcon={<Briefcase className="h-5 w-5" />}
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
            title="Save Changes"
            variant="secondary"
            size="large"
            type="submit"
            form="experience-form"
            disabled={loading || (!hasFormChanges() && items.length > 0)}
            className="rounded-full px-6 min-w-[130px]"
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      <form id="experience-form" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-6">
          {items.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No experience entries. Click below to add one.
            </p>
          )}
          {items.map((item, index) => {
            const itemErrors = errors[item.id] ?? emptyItemErrors();
            const itemTouched = touched[item.id] ?? {};

            return (
              <div
                key={item.id}
                className="rounded-xl border border-gray-200 bg-white p-5 relative space-y-4 shadow-sm"
              >
                {/* Header row */}
                <div className="flex items-center justify-between -mb-1">
                  <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {`Entry ${index + 1}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-normal text-muted-foreground hover:text-destructive transition-colors"
                    title="Remove experience"
                  >
                    <DeleteOutlined style={{ fontSize: "14px" }} />
                    Remove
                  </button>
                </div>

                {/* Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    label="Job Title"
                    fullWidth
                    required
                    showCounter
                    maxLength={100}
                    backgroundColor="#f3f4f6"
                    value={item.title}
                    onChange={(e) =>
                      handleChange(item.id, "title", e.target.value)
                    }
                    onBlur={() => handleBlur(item.id, "title")}
                    error={itemTouched.title && !!itemErrors.title}
                    helperText={itemTouched.title ? itemErrors.title : ""}
                  />
                  <TextField
                    label="Company"
                    fullWidth
                    required
                    showCounter
                    maxLength={150}
                    backgroundColor="#f3f4f6"
                    value={item.organization}
                    onChange={(e) =>
                      handleChange(item.id, "organization", e.target.value)
                    }
                    onBlur={() => handleBlur(item.id, "organization")}
                    error={
                      itemTouched.organization && !!itemErrors.organization
                    }
                    helperText={
                      itemTouched.organization ? itemErrors.organization : ""
                    }
                  />
                  <TextField
                    label="Location"
                    fullWidth
                    showCounter
                    maxLength={150}
                    backgroundColor="#f3f4f6"
                    value={item.department}
                    onChange={(e) =>
                      handleChange(item.id, "department", e.target.value)
                    }
                  />
                </div>

                {/* Date range */}
                <div className="flex flex-col gap-3">
                  <MonthYearPicker
                    label="Start Date"
                    value={item.start_year}
                    onChange={(val) => handleChange(item.id, "start_year", val)}
                    error={itemTouched.start_year && !!itemErrors.start_year}
                    helperText={itemTouched.start_year ? itemErrors.start_year : ""}
                  />

                  {/* Current role checkbox — between start and end date, like LinkedIn */}
                  <label className="flex items-center gap-2 cursor-pointer w-fit">
                    <input
                      type="checkbox"
                      checked={item.is_current}
                      onChange={(e) =>
                        handleChange(item.id, "is_current", e.target.checked)
                      }
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm text-foreground">
                      I am currently working in this role
                    </span>
                  </label>

                  {!item.is_current && (
                    <MonthYearPicker
                      label="End Date"
                      value={item.end_year ?? ""}
                      onChange={(val) => handleChange(item.id, "end_year", val)}
                      error={itemTouched.end_year && !!itemErrors.end_year}
                      helperText={itemTouched.end_year ? itemErrors.end_year : ""}
                      minYear={splitDate(item.start_year).year || undefined}
                      minMonth={splitDate(item.start_year).month || undefined}
                    />
                  )}
                </div>

                {/* Description */}
                <TextField
                  label="Description"
                  fullWidth
                  multiple
                  rows={3}
                  showCounter
                  maxLength={500}
                  backgroundColor="#f3f4f6"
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
          className="mt-4 flex items-center gap-2 text-sm text-primary hover:text-primary/80 font-semibold transition-colors w-full justify-center border-2 border-dashed border-gray-300 rounded-xl py-2.5 bg-white hover:bg-gray-50"
        >
          <PlusOutlined style={{ fontSize: "14px" }} />
          Add another experience
        </button>
      </form>
    </Modal>
  );
}
