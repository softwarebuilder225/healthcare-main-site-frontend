import React, { useEffect, useRef, useState } from "react";
import { CloseOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import * as Yup from "yup";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";

import { validateEmail } from "@/utils";

const MAX_PRIMARY = 5;
const MAX_SECONDARY = 5;

const contactEntrySchema = Yup.object({
  name: Yup.string()
    .max(100, "Name must not exceed 100 characters")
    .optional(),
  role: Yup.string()
    .max(50, "Role must not exceed 50 characters")
    .optional(),
  email: Yup.string()
    .max(50, "Email must not exceed 50 characters")
    .test("email-format", "Must be a valid email address", function (value) {
      if (!value || !value.trim()) return true;
      return validateEmail(value);
    })
    .optional(),
  phone: Yup.string()
    .max(15, "Phone must not exceed 15 digits")
    .matches(/^\d*$/, "Phone must contain numbers only")
    .optional(),
});

export type KeyContactEntry = {
  name: string;
  role: string;
  email: string;
  phone: string;
};

function normalizeContactEntry(raw: Record<string, unknown> | null | undefined): KeyContactEntry {
  if (!raw || typeof raw !== "object") {
    return { name: "", role: "", email: "", phone: "" };
  }
  return {
    name: typeof raw.name === "string" ? raw.name : "",
    role: typeof raw.role === "string" ? raw.role : "",
    email: typeof raw.email === "string" ? raw.email : "",
    phone: typeof raw.phone === "string" ? raw.phone : "",
  };
}

/** Normalize API value to array of contact entries. Handles single object, array, or object with numeric keys. */
export function normalizeContactInfo(
  value: Record<string, unknown> | unknown[] | null | undefined
): KeyContactEntry[] {
  if (value == null) return [];
  if (Array.isArray(value)) {
    return value.map((item) => normalizeContactEntry(item as Record<string, unknown>));
  }
  if (typeof value === "object" && value !== null) {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj).filter((k) => /^\d+$/.test(k) || ["name", "role", "email", "phone"].includes(k));
    if (keys.some((k) => ["name", "role", "email", "phone"].includes(k))) {
      return [normalizeContactEntry(obj)];
    }
    const indices = Object.keys(obj)
      .filter((k) => /^\d+$/.test(k))
      .map(Number)
      .sort((a, b) => a - b);
    return indices.map((i) => normalizeContactEntry(obj[String(i)] as Record<string, unknown>));
  }
  return [];
}

interface KeyContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: {
    primary?: KeyContactEntry[];
    secondary?: KeyContactEntry[];
  }) => Promise<void>;
  currentData: {
    primary_contact_info?: Record<string, unknown> | unknown[] | null;
    secondary_contact_info?: Record<string, unknown> | unknown[] | null;
  };
  loading: boolean;
}

const emptyEntry: KeyContactEntry = { name: "", role: "", email: "", phone: "" };

export default function KeyContactModal({
  isOpen,
  onClose,
  onConfirm,
  currentData,
  loading,
}: KeyContactModalProps) {
  const prevIsOpenRef = useRef(false);
  const [primaryContacts, setPrimaryContacts] = useState<KeyContactEntry[]>([]);
  const [secondaryContacts, setSecondaryContacts] = useState<KeyContactEntry[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      const primary = normalizeContactInfo(currentData.primary_contact_info);
      const secondary = normalizeContactInfo(currentData.secondary_contact_info);
      setPrimaryContacts(primary.length > 0 ? primary : [emptyEntry]);
      setSecondaryContacts(secondary.length > 0 ? secondary : [emptyEntry]);
      setErrors({});
      setIsDirty(false);
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, currentData]);

  const updatePrimary = (index: number, field: keyof KeyContactEntry, value: string) => {
    setPrimaryContacts((prev) =>
      prev.map((c, i) => (i === index ? { ...c, [field]: value } : c))
    );
    setIsDirty(true);
    setErrors((e) => {
      const next = { ...e };
      delete next[`primary_${index}_${field}`];
      return next;
    });
  };

  const updateSecondary = (index: number, field: keyof KeyContactEntry, value: string) => {
    setSecondaryContacts((prev) =>
      prev.map((c, i) => (i === index ? { ...c, [field]: value } : c))
    );
    setIsDirty(true);
    setErrors((e) => {
      const next = { ...e };
      delete next[`secondary_${index}_${field}`];
      return next;
    });
  };

  const addPrimary = () => {
    if (primaryContacts.length >= MAX_PRIMARY) return;
    setPrimaryContacts((prev) => [...prev, { ...emptyEntry }]);
    setIsDirty(true);
  };

  const addSecondary = () => {
    if (secondaryContacts.length >= MAX_SECONDARY) return;
    setSecondaryContacts((prev) => [...prev, { ...emptyEntry }]);
    setIsDirty(true);
  };

  const removePrimary = (index: number) => {
    if (primaryContacts.length <= 1) return;
    setPrimaryContacts((prev) => prev.filter((_, i) => i !== index));
    setIsDirty(true);
    setErrors((e) => {
      const next = { ...e };
      Object.keys(next).forEach((k) => {
        if (k.startsWith("primary_")) delete next[k];
      });
      return next;
    });
  };

  const removeSecondary = (index: number) => {
    if (secondaryContacts.length <= 1) return;
    setSecondaryContacts((prev) => prev.filter((_, i) => i !== index));
    setIsDirty(true);
    setErrors((e) => {
      const next = { ...e };
      Object.keys(next).forEach((k) => {
        if (k.startsWith("secondary_")) delete next[k];
      });
      return next;
    });
  };

  const validateContacts = (contacts: KeyContactEntry[], prefix: string): boolean => {
    let valid = true;
    const next: Record<string, string> = {};
    contacts.forEach((c, i) => {
      try {
        contactEntrySchema.validateSync(c, { abortEarly: false });
      } catch (err: any) {
        if (err.inner) {
          err.inner.forEach((e: { path?: string; message: string }) => {
            const field = (e.path as string) || "";
            next[`${prefix}_${i}_${field}`] = e.message;
            valid = false;
          });
        }
      }
    });
    setErrors((prev) => ({ ...prev, ...next }));
    return valid;
  };

  const onSubmit = async () => {
    setErrors({});
    const primaryValid = validateContacts(primaryContacts, "primary");
    const secondaryValid = validateContacts(secondaryContacts, "secondary");
    if (!primaryValid || !secondaryValid) return;

    const primaryPayload: KeyContactEntry[] = primaryContacts
      .map((c) => ({
        name: c.name.trim(),
        role: c.role.trim(),
        email: c.email.trim() || "",
        phone: c.phone.trim(),
      }))
      .filter((c) => c.name || c.role || c.email || c.phone);

    const secondaryPayload: KeyContactEntry[] = secondaryContacts
      .map((c) => ({
        name: c.name.trim(),
        role: c.role.trim(),
        email: c.email.trim() || "",
        phone: c.phone.trim(),
      }))
      .filter((c) => c.name || c.role || c.email || c.phone);

    await onConfirm({
      primary: primaryPayload.length > 0 ? primaryPayload : [],
      secondary: secondaryPayload.length > 0 ? secondaryPayload : [],
    });
  };

  const handleClose = () => {
    setPrimaryContacts([emptyEntry]);
    setSecondaryContacts([emptyEntry]);
    setErrors({});
    setIsDirty(false);
    prevIsOpenRef.current = false;
    onClose();
  };

  const renderRow = (
    contact: KeyContactEntry,
    index: number,
    type: "primary" | "secondary",
    update: (index: number, field: keyof KeyContactEntry, value: string) => void,
    onRemove: (index: number) => void,
    canRemove: boolean
  ) => (
    <div key={index} className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-end">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 flex-1 min-w-0">
        <TextField
          label="Contact Person"
          fullWidth
          placeholder="Enter contact person"
          disabled={loading}
          value={contact.name}
          onChange={(e) => update(index, "name", e.target.value)}
          error={!!errors[`${type}_${index}_name`]}
          helperText={errors[`${type}_${index}_name`]}
        />
        <TextField
          label="Role"
          fullWidth
          placeholder="Enter role"
          disabled={loading}
          value={contact.role}
          onChange={(e) => update(index, "role", e.target.value)}
          error={!!errors[`${type}_${index}_role`]}
          helperText={errors[`${type}_${index}_role`]}
        />
        <TextField
          label="Email"
          type="email"
          fullWidth
          placeholder="Email"
          disabled={loading}
          value={contact.email}
          onChange={(e) => update(index, "email", e.target.value)}
          error={!!errors[`${type}_${index}_email`]}
          helperText={errors[`${type}_${index}_email`]}
        />
        <TextField
          label="Phone"
          fullWidth
          placeholder="Phone"
          disabled={loading}
          value={contact.phone}
          onChange={(e) => update(index, "phone", e.target.value)}
          error={!!errors[`${type}_${index}_phone`]}
          helperText={errors[`${type}_${index}_phone`]}
        />
      </div>
      <div className="flex sm:flex-shrink-0 items-center">
        <button
          type="button"
          onClick={() => onRemove(index)}
          disabled={!canRemove || loading}
          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
          aria-label="Remove contact"
        >
          <DeleteOutlined />
        </button>
      </div>
    </div>
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white z-10">
          <h2 className="text-xl font-semibold">Key Contacts</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-4">
            <h3 className="text-md font-medium">Primary Contact</h3>
            <div className="space-y-3">
              {primaryContacts.map((contact, index) =>
                renderRow(
                  contact,
                  index,
                  "primary",
                  updatePrimary,
                  removePrimary,
                  primaryContacts.length > 1
                )
              )}
            </div>
            {primaryContacts.length < MAX_PRIMARY && (
              <Button
                title="Add New"
                variant="secondary"
                onClick={addPrimary}
                startIcon={<PlusOutlined />}
                disabled={loading}
              />
            )}
          </div>

          <div className="space-y-4">
            <h3 className="text-md font-medium">Secondary Contact</h3>
            <div className="space-y-3">
              {secondaryContacts.map((contact, index) =>
                renderRow(
                  contact,
                  index,
                  "secondary",
                  updateSecondary,
                  removeSecondary,
                  secondaryContacts.length > 1
                )
              )}
            </div>
            {secondaryContacts.length < MAX_SECONDARY && (
              <Button
                title="Add New"
                variant="secondary"
                onClick={addSecondary}
                startIcon={<PlusOutlined />}
                disabled={loading}
              />
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3 p-4 border-t sticky bottom-0 bg-white">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading}
          />
          <Button
            title="Save"
            variant="secondary"
            size="large"
            onClick={onSubmit}
            disabled={loading || !isDirty}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
}
