"use client";
import React, { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import { PrivateContact } from "@/types/sites/profile";

interface PrivateMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: PrivateContact | PrivateContact[]) => Promise<void>;
  currentData: PrivateContact | null;
  loading?: boolean;
}

interface MemberFormEntry {
  _id: string;
  first_name: string;
  last_name: string;
  title: string;
  credentials: { value: string; label: string }[];
  role: string;
  department: string;
  email: string;
  phone: string;
  notes: string;
}

type EntryErrors = Record<string, string>;

const newEntry = (): MemberFormEntry => ({
  _id: Math.random().toString(36).slice(2),
  first_name: "",
  last_name: "",
  title: "",
  credentials: [],
  role: "",
  department: "",
  email: "",
  phone: "",
  notes: "",
});

const fromPrivateContact = (c: PrivateContact): MemberFormEntry => ({
  _id: Math.random().toString(36).slice(2),
  first_name: c.first_name || "",
  last_name: c.last_name || "",
  title: c.title || "",
  credentials: (c.credentials || []).map((s) => ({ value: s, label: s })),
  role: c.role || "",
  department: c.department || "",
  email: c.email || "",
  phone: c.phone || "",
  notes: c.notes || "",
});

function validateEntry(entry: MemberFormEntry): EntryErrors {
  const errs: EntryErrors = {};
  if (!entry.first_name.trim()) errs.first_name = "First name is required.";
  if (!entry.last_name.trim()) errs.last_name = "Last name is required.";
  if (!entry.role.trim()) errs.role = "Role is required.";
  if (
    entry.email.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entry.email.trim())
  ) {
    errs.email = "Invalid email address.";
  }
  return errs;
}

export default function PrivateMemberModal({
  isOpen,
  onClose,
  onConfirm,
  currentData,
  loading = false,
}: PrivateMemberModalProps) {
  const isEditing = !!currentData;

  const [entries, setEntries] = useState<MemberFormEntry[]>([newEntry()]);
  const [allErrors, setAllErrors] = useState<Record<string, EntryErrors>>({});
  const [credentialsInputs, setCredentialsInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setEntries(currentData ? [fromPrivateContact(currentData)] : [newEntry()]);
      setAllErrors({});
      setCredentialsInputs({});
    }
  }, [isOpen, currentData]);

  const updateEntry = (
    id: string,
    field: keyof MemberFormEntry,
    value: string
  ) => {
    setEntries((prev) =>
      prev.map((e) => (e._id === id ? { ...e, [field]: value } : e))
    );
    if (allErrors[id]?.[field]) {
      setAllErrors((prev) => ({
        ...prev,
        [id]: { ...prev[id], [field]: "" },
      }));
    }
  };

  const addEntry = () => setEntries((prev) => [...prev, newEntry()]);

  const removeEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e._id !== id));
    setAllErrors((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setCredentialsInputs((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const updateEntryCredentials = (
    id: string,
    value: { value: string; label: string }[]
  ) => {
    setEntries((prev) =>
      prev.map((e) => (e._id === id ? { ...e, credentials: value } : e))
    );
  };

  const handleCredentialsInputChange = (id: string, inputValue: string) => {
    setCredentialsInputs((prev) => ({ ...prev, [id]: inputValue }));
  };

  // Commit the typed text as a new credential tag on Enter (mirrors TagCell behaviour)
  const commitCredentialInput = (id: string) => {
    const raw = (credentialsInputs[id] || "").trim();
    if (!raw) return;
    const newTag = { value: raw, label: raw };
    setEntries((prev) =>
      prev.map((e) =>
        e._id === id
          ? { ...e, credentials: [...e.credentials, newTag] }
          : e
      )
    );
    setCredentialsInputs((prev) => ({ ...prev, [id]: "" }));
  };

  const handleCredentialsKeyDown = (id: string, e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      commitCredentialInput(id);
    }
  };

  const toPrivateContact = (entry: MemberFormEntry): PrivateContact => ({
    id: currentData?.id ?? 0,
    display_name: `${entry.first_name} ${entry.last_name}`.trim(),
    full_name: `${entry.first_name} ${entry.last_name}`.trim(),
    first_name: entry.first_name.trim(),
    last_name: entry.last_name.trim(),
    middle_name: currentData?.middle_name ?? null,
    title: entry.title.trim() || "",
    email: entry.email.trim() || null,
    phone: entry.phone.trim() || null,
    mobile_phone: currentData?.mobile_phone ?? null,
    department: entry.department.trim() || null,
    role: entry.role.trim(),
    job_title: currentData?.job_title ?? null,
    is_active: currentData?.is_active ?? true,
    credentials: [
      ...entry.credentials.map((o) => o.value),
      // flush anything still typed but not yet committed
      ...((credentialsInputs[entry._id] || "").trim()
        ? [(credentialsInputs[entry._id] || "").trim()]
        : []),
    ],
    qualifications: currentData?.qualifications ?? {},
    social_profiles: currentData?.social_profiles ?? {},
    cv_url: currentData?.cv_url ?? null,
    cv_filename: currentData?.cv_filename ?? null,
    cv_info: currentData?.cv_info ?? [],
    tags: currentData?.tags ?? [],
    notes: entry.notes.trim() || null,
    external_references: currentData?.external_references ?? {},
  });

  const handleSubmit = async () => {
    const errMap: Record<string, EntryErrors> = {};
    let hasErrors = false;

    for (const entry of entries) {
      const errs = validateEntry(entry);
      if (Object.keys(errs).length > 0) {
        errMap[entry._id] = errs;
        hasErrors = true;
      }
    }

    if (hasErrors) {
      setAllErrors(errMap);
      return;
    }

    if (isEditing) {
      await onConfirm(toPrivateContact(entries[0]));
    } else {
      await onConfirm(entries.map(toPrivateContact));
    }
  };

  const isSingle = entries.length === 1;
  const submitLabel = isEditing
    ? "Save Changes"
    : isSingle
      ? "Add Member"
      : `Add ${entries.length} Members`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="4xl"
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      customHeader={
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            <Icon icon="tabler:lock" className="w-5 h-5 text-[#133882]" />
            <h2 className="text-xl font-semibold text-gray-900">
              {isEditing ? "Edit Team Member" : "Add Team Member(s)"}
            </h2>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
          >
            <Icon icon="tabler:x" className="w-5 h-5" />
          </button>
        </div>
      }
      footer={
        <div className="flex justify-end gap-3">
          <Button
            variant="tertiary"
            title="Cancel"
            type="button"
            onClick={onClose}
            disabled={loading}
          />
          <Button
            title={submitLabel}
            variant="secondary"
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            endIcon={loading ? <LoadingOutlined /> : undefined}
          />
        </div>
      }
    >
      <div className="px-6 py-4 space-y-4 max-h-[60vh] overflow-y-auto">
        {/* Private notice */}
        <p className="text-xs text-gray-400 flex items-center gap-1">
          <Icon icon="tabler:eye-off" className="w-3.5 h-3.5 flex-shrink-0" />
          This information is private — visible only to sponsors &amp; Kitsa
          admins.
        </p>

        {/* Member cards */}
        {entries.map((entry, idx) => {
          const errs = allErrors[entry._id] || {};
          return (
            <div
              key={entry._id}
              className="border border-gray-200 rounded-lg p-4 space-y-3"
            >
              {/* Card header */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  {isEditing ? "Team Member" : `Member ${idx + 1}`}
                </span>
                {!isEditing && !isSingle && (
                  <button
                    type="button"
                    onClick={() => removeEntry(entry._id)}
                    disabled={loading}
                    className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                    title="Remove member"
                  >
                    <Icon icon="tabler:trash" className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Row 1: First Name | Last Name | Role | Department */}
              <div className="grid grid-cols-4 gap-3">
                <TextField
                  label="First Name"
                  id={`first-name-${entry._id}`}
                  placeholder="e.g. Jane"
                  value={entry.first_name}
                  onChange={(e) =>
                    updateEntry(entry._id, "first_name", e.target.value)
                  }
                  error={!!errs.first_name}
                  helperText={errs.first_name}
                  disabled={loading}
                  required
                />
                <TextField
                  label="Last Name"
                  id={`last-name-${entry._id}`}
                  placeholder="e.g. Smith"
                  value={entry.last_name}
                  onChange={(e) =>
                    updateEntry(entry._id, "last_name", e.target.value)
                  }
                  error={!!errs.last_name}
                  helperText={errs.last_name}
                  disabled={loading}
                  required
                />
                <TextField
                  label="Role"
                  id={`role-${entry._id}`}
                  placeholder="e.g. Principal Investigator"
                  value={entry.role}
                  onChange={(e) =>
                    updateEntry(entry._id, "role", e.target.value)
                  }
                  error={!!errs.role}
                  helperText={errs.role}
                  disabled={loading}
                  required
                />
                <TextField
                  label="Department"
                  id={`department-${entry._id}`}
                  placeholder="e.g. Clinical Research"
                  value={entry.department}
                  onChange={(e) =>
                    updateEntry(entry._id, "department", e.target.value)
                  }
                  disabled={loading}
                />
              </div>

              {/* Row 2: Title | Credentials | Email | Phone | Notes */}
              <div className="grid grid-cols-5 gap-3">
                <TextField
                  label="Title"
                  id={`title-${entry._id}`}
                  placeholder="e.g. Dr., Prof."
                  value={entry.title}
                  onChange={(e) =>
                    updateEntry(entry._id, "title", e.target.value)
                  }
                  disabled={loading}
                />
                <CreatableAutocomplete
                  label="Credentials"
                  isMulti
                  options={[]}
                  value={entry.credentials}
                  onChange={(val) =>
                    updateEntryCredentials(entry._id, val || [])
                  }
                  inputValue={credentialsInputs[entry._id] || ""}
                  onInputChange={(val) =>
                    handleCredentialsInputChange(entry._id, val)
                  }
                  onKeyDown={(e) =>
                    handleCredentialsKeyDown(entry._id, e)
                  }
                  placeholder="e.g. MD, PhD, RN"
                  isClearable={false}
                  menuPortalTarget={
                    typeof document !== "undefined" ? document.body : null
                  }
                  styles={{
                    menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
                  }}
                  isDisabled={loading}
                />
                <TextField
                  label="Email"
                  id={`email-${entry._id}`}
                  type="email"
                  placeholder="e.g. jane@site.org"
                  value={entry.email}
                  onChange={(e) =>
                    updateEntry(entry._id, "email", e.target.value)
                  }
                  error={!!errs.email}
                  helperText={errs.email}
                  disabled={loading}
                />
                <TextField
                  label="Phone"
                  id={`phone-${entry._id}`}
                  placeholder="e.g. +1 (555) 000-0000"
                  value={entry.phone}
                  onChange={(e) =>
                    updateEntry(entry._id, "phone", e.target.value)
                  }
                  disabled={loading}
                />
                <TextField
                  label="Notes"
                  id={`notes-${entry._id}`}
                  placeholder="Any additional notes..."
                  value={entry.notes}
                  onChange={(e) =>
                    updateEntry(entry._id, "notes", e.target.value)
                  }
                  disabled={loading}
                />
              </div>
            </div>
          );
        })}

        {/* Add Another — only in add mode */}
        {!isEditing && (
          <button
            type="button"
            onClick={addEntry}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 border border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-[#133882] hover:text-[#133882] transition-colors disabled:opacity-50"
          >
            <PlusOutlined />
            Add Another Member
          </button>
        )}
      </div>
    </Modal>
  );
}
