import React, { useEffect, useRef, useState } from "react";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { Users } from "lucide-react";
import Modal from "@/components/ui/Modal";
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
  const initialPrimaryRef = useRef<KeyContactEntry[]>([]);
  const initialSecondaryRef = useRef<KeyContactEntry[]>([]);
  const [primaryContacts, setPrimaryContacts] = useState<KeyContactEntry[]>([]);
  const [secondaryContacts, setSecondaryContacts] = useState<KeyContactEntry[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      const primary = normalizeContactInfo(currentData.primary_contact_info);
      const secondary = normalizeContactInfo(currentData.secondary_contact_info);
      setPrimaryContacts(primary);
      setSecondaryContacts(secondary);
      initialPrimaryRef.current = primary.map((c) => ({ ...c }));
      initialSecondaryRef.current = secondary.map((c) => ({ ...c }));
      setErrors({});
    } else if (!isOpen && prevIsOpenRef.current) {
      initialPrimaryRef.current = [];
      initialSecondaryRef.current = [];
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, currentData]);

  const contactsEqual = (a: KeyContactEntry[], b: KeyContactEntry[]): boolean => {
    const clean = (arr: KeyContactEntry[]) =>
      arr
        .filter((c) => c.name || c.role || c.email || c.phone)
        .map((c) => `${c.name}|${c.role}|${c.email}|${c.phone}`);
    const ca = clean(a);
    const cb = clean(b);
    return ca.length === cb.length && ca.every((v, i) => v === cb[i]);
  };

  const hasChanges = (): boolean =>
    !contactsEqual(primaryContacts, initialPrimaryRef.current) ||
    !contactsEqual(secondaryContacts, initialSecondaryRef.current);

  const updatePrimary = (index: number, field: keyof KeyContactEntry, value: string) => {
    setPrimaryContacts((prev) =>
      prev.map((c, i) => (i === index ? { ...c, [field]: value } : c))
    );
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
    setErrors((e) => {
      const next = { ...e };
      delete next[`secondary_${index}_${field}`];
      return next;
    });
  };

  const addPrimary = () => {
    if (primaryContacts.length >= MAX_PRIMARY) return;
    setPrimaryContacts((prev) => [...prev, { ...emptyEntry }]);
  };

  const addSecondary = () => {
    if (secondaryContacts.length >= MAX_SECONDARY) return;
    setSecondaryContacts((prev) => [...prev, { ...emptyEntry }]);
  };

  const removePrimary = (index: number) => {
    setPrimaryContacts((prev) => prev.filter((_, i) => i !== index));
    setErrors((e) => {
      const next = { ...e };
      Object.keys(next).forEach((k) => {
        if (k.startsWith("primary_")) delete next[k];
      });
      return next;
    });
  };

  const removeSecondary = (index: number) => {
    setSecondaryContacts((prev) => prev.filter((_, i) => i !== index));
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
    setPrimaryContacts([]);
    setSecondaryContacts([]);
    initialPrimaryRef.current = [];
    initialSecondaryRef.current = [];
    setErrors({});
    prevIsOpenRef.current = false;
    onClose();
  };

  const renderRow = (
    contact: KeyContactEntry,
    index: number,
    type: "primary" | "secondary",
    update: (index: number, field: keyof KeyContactEntry, value: string) => void,
    onRemove: (index: number) => void,
  ) => (
    <div key={index} className="flex items-start gap-2 py-2.5 border-b border-[#f1f4f9] last:border-0">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-1 min-w-0">
        <TextField
          placeholder="Name"
          fullWidth
          disabled={loading}
          value={contact.name}
          onChange={(e) => update(index, "name", e.target.value)}
          error={!!errors[`${type}_${index}_name`]}
          helperText={errors[`${type}_${index}_name`]}
        />
        <TextField
          placeholder="Role"
          fullWidth
          disabled={loading}
          value={contact.role}
          onChange={(e) => update(index, "role", e.target.value)}
          error={!!errors[`${type}_${index}_role`]}
          helperText={errors[`${type}_${index}_role`]}
        />
        <TextField
          placeholder="Email"
          type="email"
          fullWidth
          disabled={loading}
          value={contact.email}
          onChange={(e) => update(index, "email", e.target.value)}
          error={!!errors[`${type}_${index}_email`]}
          helperText={errors[`${type}_${index}_email`]}
        />
        <TextField
          placeholder="Phone"
          fullWidth
          disabled={loading}
          value={contact.phone}
          onChange={(e) => update(index, "phone", e.target.value)}
          error={!!errors[`${type}_${index}_phone`]}
          helperText={errors[`${type}_${index}_phone`]}
        />
      </div>
      <button
        type="button"
        onClick={() => onRemove(index)}
        disabled={loading}
        className="mt-[7px] p-1.5 text-border hover:text-red-400 transition-colors rounded flex-shrink-0 disabled:opacity-40"
        aria-label="Remove contact"
      >
        <DeleteOutlined style={{ fontSize: "12px" }} />
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Key Contacts"
      subtitle="Manage your organization's primary and secondary contacts."
      headerIcon={<Users className="h-5 w-5" />}
      size="3xl"
      bodyClassName="p-6"
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      footer={
        <div className="flex justify-end gap-3">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading}
          />
          <Button
            title="Save Changes"
            variant="secondary"
            size="large"
            onClick={onSubmit}
            disabled={loading || !hasChanges()}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      <div className="space-y-5">
        <div>
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-[11px] font-semibold text-kitsa-navy uppercase tracking-wider">
              Primary Contact
            </h3>
            {primaryContacts.length < MAX_PRIMARY && (
              <button
                type="button"
                onClick={addPrimary}
                disabled={loading}
                className="inline-flex items-center gap-1 text-[12px] text-[#3395FF] hover:text-[#1a7de0] font-medium disabled:opacity-40 transition-colors"
              >
                <PlusOutlined style={{ fontSize: "10px" }} />
                Add
              </button>
            )}
          </div>
          {primaryContacts.length === 0 ? (
            <p className="text-[12px] text-muted-foreground py-2">No primary contacts added.</p>
          ) : (
            <div>
              {primaryContacts.map((contact, index) =>
                renderRow(contact, index, "primary", updatePrimary, removePrimary)
              )}
            </div>
          )}
        </div>

        <div className="border-t border-[#f1f4f9] pt-5">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-[11px] font-semibold text-kitsa-navy uppercase tracking-wider">
              Secondary Contact
            </h3>
            {secondaryContacts.length < MAX_SECONDARY && (
              <button
                type="button"
                onClick={addSecondary}
                disabled={loading}
                className="inline-flex items-center gap-1 text-[12px] text-[#3395FF] hover:text-[#1a7de0] font-medium disabled:opacity-40 transition-colors"
              >
                <PlusOutlined style={{ fontSize: "10px" }} />
                Add
              </button>
            )}
          </div>
          {secondaryContacts.length === 0 ? (
            <p className="text-[12px] text-muted-foreground py-2">No secondary contacts added.</p>
          ) : (
            <div>
              {secondaryContacts.map((contact, index) =>
                renderRow(contact, index, "secondary", updateSecondary, removeSecondary)
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
