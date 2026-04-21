"use client";

import React, { useState, useEffect, useRef } from "react";
import { DeleteOutlined, PlusOutlined, LinkOutlined, FileOutlined, PictureOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import Modal from "@/components/ui/Modal";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import { EducationEntry } from "@/types/user-profile";
import { UserAnswer } from "@/types/user";

// ─── Types ────────────────────────────────────────────────────────────────────

type ItemErrors = {
  institution: string;
  end_year: string;
};

type FormErrors = Record<string, ItemErrors>;

// ─── Date helpers ─────────────────────────────────────────────────────────────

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
const YEARS = Array.from({ length: 80 }, (_, i) => String(currentYear + 10 - i));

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

// ─── Constants ────────────────────────────────────────────────────────────────

const emptyItem = (): EducationEntry => ({
  id: crypto.randomUUID(),
  institution: "",
  degree: "",
  field_of_study: "",
  start_year: "",
  end_year: "",
  grade: "",
  activities: "",
  description: "",
  skills: [],
  media: [],
});

const emptyItemErrors = (): ItemErrors => ({
  institution: "",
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
  const edus = answers?.team_expertise?.personal_education;
  if (!edus?.length) return [];
  return edus.map((edu) => ({
    id: crypto.randomUUID(),
    institution: edu.institution || "",
    degree: edu.degree || "",
    field_of_study: edu.field_of_study || "",
    start_year: edu.start_year || "",
    end_year: edu.end_year || "",
    grade: edu.grade || "",
    activities: edu.activities || "",
    description: edu.description || "",
    skills: edu.skills || [],
    media: edu.media || [],
  }));
};

// ─── Month + Year picker ──────────────────────────────────────────────────────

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
  maxYear,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  error?: boolean;
  helperText?: string;
  minYear?: string;
  minMonth?: string;
  maxYear?: string;
}) {
  const { year: initYear, month: initMonth } = splitDate(value);
  const [internalMonth, setInternalMonth] = React.useState(initMonth);
  const [internalYear, setInternalYear] = React.useState(initYear);

  // Sync internal state when the prop value changes externally (e.g. modal reset)
  React.useEffect(() => {
    const { year: y, month: m } = splitDate(value);
    setInternalYear(y);
    setInternalMonth(m);
  }, [value]);

  let filteredYears = minYear ? YEARS.filter((y) => y >= minYear) : YEARS;
  if (maxYear) filteredYears = filteredYears.filter((y) => y <= maxYear);
  const yearOptions = filteredYears.map((y) => ({ value: y, label: y }));

  // Filter months based on min/max constraints for the currently selected year
  const currentMonth = String(new Date().getMonth() + 1).padStart(2, "0");
  let filteredMonths = MONTHS;
  if (maxYear && internalYear === maxYear)
    filteredMonths = filteredMonths.filter((m) => m.value <= currentMonth);
  if (minYear && minMonth && internalYear === minYear)
    filteredMonths = filteredMonths.filter((m) => m.value >= minMonth);

  const handleMonthChange = (opt: any) => {
    const newMonth = opt?.value ?? "";
    setInternalMonth(newMonth);
    // Only propagate when year is also set; avoids storing bare month as year
    if (internalYear) onChange(combineDate(internalYear, newMonth));
  };

  const handleYearChange = (opt: any) => {
    const newYear = opt?.value ?? "";
    setInternalYear(newYear);
    // Clear month if it falls outside valid range for the newly selected year
    const newCurrentMonth = String(new Date().getMonth() + 1).padStart(2, "0");
    const aboveMax = maxYear && newYear === maxYear && internalMonth > newCurrentMonth;
    const belowMin = minYear && minMonth && newYear === minYear && internalMonth < minMonth;
    const shouldClear = aboveMax || belowMin;
    const resolvedMonth = shouldClear ? "" : internalMonth;
    if (shouldClear) setInternalMonth("");
    onChange(combineDate(newYear, resolvedMonth));
  };

  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm font-medium text-gray-700">{label}</p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-gray-500 mb-1">Month</p>
          <Select
            options={filteredMonths}
            value={filteredMonths.find((m) => m.value === internalMonth) ?? null}
            onChange={handleMonthChange}
            placeholder="Month"
            styles={error ? { control: (b: any) => ({ ...b, borderColor: "#ef4444" }) } : undefined}
          />
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Year</p>
          <Select
            options={yearOptions}
            value={internalYear ? { value: internalYear, label: internalYear } : null}
            onChange={handleYearChange}
            placeholder="Year"
            styles={error ? { control: (b: any) => ({ ...b, borderColor: "#ef4444" }) } : undefined}
          />
        </div>
      </div>
      {helperText && (
        <p className={`text-xs mt-0.5 ${error ? "text-red-500" : "text-gray-500"}`}>
          {helperText}
        </p>
      )}
    </div>
  );
}

// ─── Media section ────────────────────────────────────────────────────────────

type MediaView = null | "menu" | "input";
type MediaType = "link" | "image" | "document";

function MediaSection({
  itemId,
  media,
  onMediaChange,
}: {
  itemId: string;
  media: string[];
  onMediaChange: (id: string, media: string[]) => void;
}) {
  const [view, setView] = React.useState<MediaView>(null);
  const [pendingType, setPendingType] = React.useState<MediaType>("link");
  const [pendingUrl, setPendingUrl] = React.useState("");
  const imageInputRef = React.useRef<HTMLInputElement>(null);
  const documentInputRef = React.useRef<HTMLInputElement>(null);

  const menuItems: { type: MediaType; label: string; icon: React.ReactNode }[] = [
    { type: "link", label: "Add a link", icon: <LinkOutlined /> },
    { type: "image", label: "Add an image", icon: <PictureOutlined /> },
    { type: "document", label: "Add a document", icon: <FileOutlined /> },
  ];

  const handleMenuClick = (type: MediaType) => {
    if (type === "image") {
      setView(null);
      imageInputRef.current?.click();
    } else if (type === "document") {
      setView(null);
      documentInputRef.current?.click();
    } else {
      setPendingType(type);
      setPendingUrl("");
      setView("input");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Store as object URL for preview; in production you'd upload and store the returned URL
    const objectUrl = URL.createObjectURL(file);
    onMediaChange(itemId, [...media, objectUrl]);
    e.target.value = "";
  };

  const handleAdd = () => {
    const trimmed = pendingUrl.trim();
    if (!trimmed) return;
    onMediaChange(itemId, [...media, trimmed]);
    setPendingUrl("");
    setView(null);
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Hidden file inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <input
        ref={documentInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt"
        className="hidden"
        onChange={handleFileChange}
      />

      <p className="text-base font-semibold text-gray-900">Media</p>
      <p className="text-sm text-gray-500">
        Add media like images, documents, sites or presentations (up to 50).
      </p>

      {/* Existing media list */}
      {media.map((url, i) => (
        <div key={i} className="flex items-center gap-2 rounded-md border border-gray-200 px-3 py-2">
          <LinkOutlined className="text-gray-400 flex-shrink-0" />
          <span className="flex-1 text-sm text-gray-700 truncate">{url}</span>
          <button
            type="button"
            onClick={() => onMediaChange(itemId, media.filter((_, j) => j !== i))}
            className="p-1 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
          >
            <DeleteOutlined style={{ fontSize: "13px" }} />
          </button>
        </div>
      ))}

      {/* Dropdown menu + Add media button — dropdown floats above the button */}
      {view !== "input" && (
        <div className="relative self-start">
          {view === "menu" && (
            <>
              {/* Backdrop to close on outside click */}
              <div className="fixed inset-0 z-10" onClick={() => setView(null)} />
              <div className="absolute left-0 bottom-[calc(100%+6px)] z-20 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[200px]">
                {menuItems.map(({ type, label, icon }) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => { handleMenuClick(type); }}
                    className="flex items-center gap-3 w-full px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-gray-500 text-base">{icon}</span>
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}
          <button
            type="button"
            onClick={() => setView(view === "menu" ? null : "menu")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-blue-600 border border-blue-500 rounded-full hover:bg-blue-50 transition-colors"
          >
            <PlusOutlined style={{ fontSize: "12px" }} />
            Add media
          </button>
        </div>
      )}

      {/* Link input panel */}
      {view === "input" && (
        <div className="flex flex-col gap-3 border border-gray-200 rounded-lg p-4">
          <p className="text-sm text-gray-600">
            {pendingType === "link" && "Paste or type a link to an article, file or video."}
          </p>
          <div className="flex items-center gap-2">
            <TextField
              type="url"
              autoFocus
              fullWidth
              value={pendingUrl}
              onChange={(e) => setPendingUrl(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAdd(); } }}
              placeholder="https://"
            />
            <button
              type="button"
              onClick={handleAdd}
              disabled={!pendingUrl.trim()}
              className="px-3 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 disabled:opacity-40 transition-colors"
            >
              Add
            </button>
          </div>
          <button
            type="button"
            onClick={() => setView(null)}
            className="self-start text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            ← Back
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Skills section ───────────────────────────────────────────────────────────

function SkillsSection({
  itemId,
  skills,
  onSkillsChange,
}: {
  itemId: string;
  skills: string[];
  onSkillsChange: (id: string, skills: string[]) => void;
}) {
  const [showSelect, setShowSelect] = React.useState(skills.length > 0);

  const options = skills.map((s) => ({ value: s, label: s }));
  const value = skills.map((s) => ({ value: s, label: s }));

  return (
    <div className="flex flex-col gap-2">
      <p className="text-base font-semibold text-gray-900">Skills</p>
      <p className="text-sm text-gray-500">
        We recommend adding your top 5 skills used in this experience. They&apos;ll also appear in your Skills section.
      </p>
      {showSelect ? (
        <CreatableAutocomplete
          isMulti
          options={options}
          value={value}
          placeholder="Skill (ex: Project Management)"
          onChange={(selected: any) => {
            const names = (selected ?? []).map((s: any) => s.value);
            onSkillsChange(itemId, names);
          }}
        />
      ) : (
        <button
          type="button"
          onClick={() => setShowSelect(true)}
          className="inline-flex items-center gap-1.5 self-start px-3 py-1.5 text-sm font-medium text-blue-600 border border-blue-500 rounded-full hover:bg-blue-50 transition-colors"
        >
          <PlusOutlined style={{ fontSize: "11px" }} />
          Add skill
        </button>
      )}
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function UserProfileEducationEditModal({
  isOpen,
  onClose,
  answers,
  onConfirm,
  loading,
}: UserProfileEducationEditModalProps) {
  const [items, setItems] = useState<EducationEntry[]>(() => toFormItems(answers));
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, Record<string, boolean>>>({});

  const prevIsOpenRef = useRef<boolean>(false);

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
    if (!item.institution.trim()) errs.institution = "School is required";
    const { year: sy } = splitDate(item.start_year);
    const { year: ey } = splitDate(item.end_year);
    if (ey && sy && ey < sy) errs.end_year = "End date must be after start date";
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

  const validateSingleField = (itemId: string, field: keyof ItemErrors, item: EducationEntry) => {
    const errs = validateItem(item);
    setErrors((prev) => ({
      ...prev,
      [itemId]: { ...(prev[itemId] ?? emptyItemErrors()), [field]: errs[field] },
    }));
  };

  // ── Item mutations ──────────────────────────────────────────────────────────

  const handleChange = (id: string, field: keyof EducationEntry, value: string) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
    if (touched[id]?.[field as string]) {
      const updatedItem = items.find((i) => i.id === id)!;
      validateSingleField(id, field as keyof ItemErrors, { ...updatedItem, [field]: value });
    }
  };

  const handleBlur = (id: string, field: keyof ItemErrors) => {
    setTouched((prev) => ({ ...prev, [id]: { ...(prev[id] ?? {}), [field]: true } }));
    const item = items.find((i) => i.id === id)!;
    validateSingleField(id, field, item);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setErrors((prev) => { const { [id]: _, ...rest } = prev; return rest; });
    setTouched((prev) => { const { [id]: _, ...rest } = prev; return rest; });
  };

  const hasFormChanges = () => {
    const original = toFormItems(answers);
    if (items.length !== original.length) return true;
    return items.some((item, i) => {
      const orig = original[i];
      return (
        item.institution !== orig.institution ||
        item.degree !== orig.degree ||
        item.field_of_study !== orig.field_of_study ||
        item.start_year !== orig.start_year ||
        item.end_year !== orig.end_year ||
        item.grade !== orig.grade ||
        item.activities !== orig.activities ||
        item.description !== orig.description ||
        JSON.stringify(item.skills) !== JSON.stringify(orig.skills) ||
        JSON.stringify(item.media) !== JSON.stringify(orig.media)
      );
    });
  };

  // ── Submit ──────────────────────────────────────────────────────────────────

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const allTouched: Record<string, Record<string, boolean>> = {};
    items.forEach((item) => {
      allTouched[item.id] = { institution: true, end_year: true };
    });
    setTouched(allTouched);
    if (!validateAll(items)) return;
    const toSave = items.filter((i) => i.institution.trim());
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
      title={answers?.team_expertise?.personal_education?.length ? "Edit Education" : "Add Education"}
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
          {items.length === 0 && (
            <p className="text-sm text-gray-400 italic text-center py-4">No education added yet. Click "Add education" below to get started.</p>
          )}
          {items.map((item, index) => {
            const itemErrors = errors[item.id] ?? emptyItemErrors();
            const itemTouched = touched[item.id] ?? {};
            const { year: startYear } = splitDate(item.start_year);

            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 border border-gray-200 rounded-lg p-4"
              >
                {/* Header */}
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

                {/* School */}
                <TextField
                  label="School"
                  fullWidth
                  required
                  placeholder="Ex: Boston University"
                  value={item.institution}
                  onChange={(e) => handleChange(item.id, "institution", e.target.value)}
                  onBlur={() => handleBlur(item.id, "institution")}
                  error={itemTouched.institution && !!itemErrors.institution}
                  helperText={itemTouched.institution ? itemErrors.institution : ""}
                />

                {/* Degree */}
                <TextField
                  label="Degree"
                  fullWidth
                  placeholder="Ex: Bachelor of Science"
                  value={item.degree ?? ""}
                  onChange={(e) => handleChange(item.id, "degree", e.target.value)}
                />

                {/* Field of study */}
                <TextField
                  label="Field of study"
                  fullWidth
                  placeholder="Ex: Business"
                  value={item.field_of_study ?? ""}
                  onChange={(e) => handleChange(item.id, "field_of_study", e.target.value)}
                />

                {/* Start date */}
                <MonthYearPicker
                  label="Start date"
                  value={item.start_year ?? ""}
                  onChange={(val) => handleChange(item.id, "start_year", val)}
                  maxYear={String(currentYear)}
                />

                {/* End date (or expected) */}
                <MonthYearPicker
                  label="End date (or expected)"
                  value={item.end_year ?? ""}
                  onChange={(val) => {
                    handleChange(item.id, "end_year", val);
                    if (itemTouched.end_year) {
                      validateSingleField(item.id, "end_year", { ...item, end_year: val });
                    }
                  }}
                  error={itemTouched.end_year && !!itemErrors.end_year}
                  helperText={itemTouched.end_year ? itemErrors.end_year : ""}
                  minYear={startYear || undefined}
                  minMonth={startYear ? splitDate(item.start_year).month || undefined : undefined}
                />

                {/* Grade */}
                <TextField
                  label="Grade"
                  fullWidth
                  showCounter
                  maxLength={80}
                  value={item.grade ?? ""}
                  onChange={(e) => handleChange(item.id, "grade", e.target.value)}
                />

                {/* Activities and societies */}
                <TextField
                  label="Activities and societies"
                  fullWidth
                  multiple
                  rows={3}
                  showCounter
                  maxLength={500}
                  placeholder="Ex: Alpha Phi Omega, Marching Band, Volleyball"
                  value={item.activities ?? ""}
                  onChange={(e) => handleChange(item.id, "activities", e.target.value)}
                />

                {/* Description */}
                <TextField
                  label="Description"
                  fullWidth
                  multiple
                  rows={4}
                  showCounter
                  maxLength={1000}
                  value={item.description ?? ""}
                  onChange={(e) => handleChange(item.id, "description", e.target.value)}
                />

                {/* Skills */}
                <SkillsSection
                  itemId={item.id}
                  skills={item.skills ?? []}
                  onSkillsChange={(id, skills) =>
                    setItems((prev) => prev.map((it) => it.id === id ? { ...it, skills } : it))
                  }
                />

                {/* Media — temporarily hidden, component kept for future use */}
                {/* <MediaSection
                  itemId={item.id}
                  media={item.media ?? []}
                  onMediaChange={(id, media) =>
                    setItems((prev) => prev.map((it) => it.id === id ? { ...it, media } : it))
                  }
                /> */}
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
          Add education
        </button>
      </form>
    </Modal>
  );
}
