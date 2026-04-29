"use client";

import React, { useEffect, useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";

import type { PaletteElementType } from "@/types/form-builder";

type RegisterFieldTypeValue = PaletteElementType | "number";

export type RegisterNewFieldFormData = {
  fieldType: PaletteElementType;
  inputType?: "text" | "number";
  key: string;
  label: string;
  required: boolean;
  category: string;
  tags: string[];
  helperText: string;
  defaultValueRaw: string;
  validationRulesRaw: string;
  options: string[];
};

export type RegisterNewFieldModalProps = {
  isOpen: boolean;
  onClose: () => void;

  initial: {
    fieldType: PaletteElementType;
    label: string;
    key: string;
  };

  fieldTypeOptions: Array<{ value: RegisterFieldTypeValue; label: string }>;
  baseTagOptions: Array<{ value: string; label: string }>;

  existingKeys: Set<string>;
  normalizeKey: (raw: string) => string;

  onRegister: (payload: RegisterNewFieldFormData) => Promise<{ ok: boolean; error?: string }>;
};

export function RegisterNewFieldModal({
  isOpen,
  onClose,
  initial,
  fieldTypeOptions,
  baseTagOptions,
  existingKeys,
  normalizeKey,
  onRegister,
}: RegisterNewFieldModalProps) {
  const [fieldType, setFieldType] = useState<RegisterFieldTypeValue>(initial.fieldType);
  const [fieldKey, setFieldKey] = useState(initial.key);
  const [fieldLabel, setFieldLabel] = useState(initial.label);
  const [required, setRequired] = useState(false);
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [helperText, setHelperText] = useState("");
  const [defaultValueRaw, setDefaultValueRaw] = useState("");
  const [validationRulesRaw, setValidationRulesRaw] = useState("");
  const [options, setOptions] = useState<string[]>([]);
  const [newOption, setNewOption] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fieldTypeOptionsWithNumber = useMemo(() => {
    const hasNumber = fieldTypeOptions.some((o) => o.value === "number");
    if (hasNumber) return fieldTypeOptions;
    return [...fieldTypeOptions, { value: "number", label: "Number Field" }];
  }, [fieldTypeOptions]);

  useEffect(() => {
    if (!isOpen) return;
    setFieldType(initial.fieldType);
    setFieldLabel(initial.label);
    setFieldKey(initial.key);
    setRequired(false);
    setCategory("");
    setTags([]);
    setHelperText("");
    setDefaultValueRaw("");
    setValidationRulesRaw("");
    setOptions([]);
    setNewOption("");
    setError(null);
    setIsSubmitting(false);
  }, [initial.fieldType, initial.key, initial.label, isOpen]);

  const tagValue = useMemo(() => tags.map((t) => ({ value: t, label: t })), [tags]);

  const tagOptions = useMemo(() => {
    const merged = new Map<string, { value: string; label: string }>();
    baseTagOptions.forEach((o) => merged.set(o.value, o));
    tags.forEach((t) => {
      const trimmed = String(t ?? "").trim();
      if (!trimmed) return;
      merged.set(trimmed, { value: trimmed, label: trimmed });
    });
    return Array.from(merged.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [baseTagOptions, tags]);

  const canSubmit = useMemo(() => {
    const label = fieldLabel.trim();
    const rawKey = fieldKey.trim();
    const normalizedKey = normalizeKey(rawKey);
    if (!label || !rawKey) return false;
    if (rawKey !== normalizedKey) return false;
    if (existingKeys.has(rawKey)) return false;
    return true;
  }, [existingKeys, fieldKey, fieldLabel, normalizeKey]);

  const keyValidationMessage = useMemo(() => {
    const rawKey = fieldKey.trim();
    if (!rawKey) return "";
    const normalizedKey = normalizeKey(rawKey);
    if (rawKey !== normalizedKey) {
      return "Use lowercase letters, numbers, and underscores only.";
    }
    if (existingKeys.has(rawKey)) {
      return "This key already exists. Choose a unique key.";
    }
    return "";
  }, [existingKeys, fieldKey, normalizeKey]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Register New Field"
      size="xl"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button title="Cancel" variant="tertiary" size="default" onClick={onClose} />
          <Button
            title={isSubmitting ? "Registering..." : "Register"}
            variant="secondary"
            size="default"
            disabled={!canSubmit || isSubmitting}
            onClick={async () => {
              if (isSubmitting) return;
              const label = fieldLabel.trim();
              const rawKey = fieldKey.trim();
              const normalizedKey = normalizeKey(rawKey);

              if (!label) {
                setError("Field Label is required.");
                return;
              }
              if (!rawKey) {
                setError("Question ID is required.");
                return;
              }
              if (rawKey !== normalizedKey) {
                setError("Question ID must use lowercase letters, numbers, and underscores only.");
                return;
              }
              if (existingKeys.has(rawKey)) {
                setError("Question ID already exists.");
                return;
              }

              setError(null);
              setIsSubmitting(true);
              try {
                const normalizedFieldType: PaletteElementType =
                  fieldType === "number" ? "text_field" : fieldType;
                const inputType: "text" | "number" | undefined =
                  normalizedFieldType === "text_field"
                    ? fieldType === "number"
                      ? "number"
                      : "text"
                    : undefined;
                const resp = await onRegister({
                  fieldType: normalizedFieldType,
                  inputType,
                  label,
                  key: rawKey,
                  required,
                  category,
                  tags,
                  helperText,
                  defaultValueRaw,
                  validationRulesRaw,
                  options,
                });
                if (resp?.ok) {
                  onClose();
                  return;
                }
                setError(resp?.error || "Failed to register new field.");
              } finally {
                setIsSubmitting(false);
              }
            }}
          />
        </div>
      }
    >
      <div className="p-6">
        <div className="mt-0">
          <TextField
            label="Question ID"
            required
            fullWidth
            variant="outlined"
            value={fieldKey}
            onChange={(e) => setFieldKey(e.target.value)}
            placeholder="e.g. site_name"
            error={Boolean(keyValidationMessage)}
            helperText={
              keyValidationMessage ||
              "Backend Question ID (stable & unique). Use lowercase letters, numbers, underscores."
            }
          />
        </div>

        <div className="mt-4">
          <TextField
            label="Field Label"
            required
            fullWidth
            variant="outlined"
            value={fieldLabel}
            onChange={(e) => setFieldLabel(e.target.value)}
            placeholder="Enter field label"
            autoFocus
          />
        </div>

        <div className="mt-4">
          <div className="flex items-center mb-1 h-6">
            <label className="block text-sm text-muted-foreground">Field Type</label>
            <span className="text-red-600 ml-1" aria-label="required">
              *
            </span>
          </div>
          <Select
            options={fieldTypeOptionsWithNumber}
            value={
              fieldTypeOptionsWithNumber.find((o) => o.value === fieldType) ||
              fieldTypeOptionsWithNumber[0]
            }
            onChange={(opt: any) => {
              const next = (opt?.value || "text_field") as RegisterFieldTypeValue;
              setFieldType(next);
              if (next !== "radio" && next !== "checklist" && next !== "dropdown") {
                setOptions([]);
                setNewOption("");
              }
            }}
            isClearable={false}
            placeholder="Select field type"
          />
        </div>

        <div className="mt-4">
          <label className="flex items-center gap-3 pt-1">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-border"
              checked={required}
              onChange={(e) => setRequired(e.target.checked)}
            />
            <span className="text-sm text-foreground">Required</span>
          </label>
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <div className="text-sm font-semibold text-foreground">Optional Metadata</div>

          <div className="mt-4">
            <TextField
              label="Category"
              fullWidth
              variant="outlined"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. site_profile"
            />
          </div>

          <div className="mt-4">
            <CreatableAutocomplete
              label="Tags"
              fullWidth
              isMulti
              options={tagOptions}
              value={tagValue}
              onChange={(value: any) => {
                const arr = Array.isArray(value) ? value : [];
                const next = arr
                  .map((v) => String(v?.value ?? v?.label ?? "").trim())
                  .filter(Boolean);
                setTags(Array.from(new Set(next)));
              }}
              placeholder="Select or create tags"
              hideCreateLabel
              menuPortalTarget={typeof document !== "undefined" ? document.body : null}
              menuPosition="fixed"
            />
          </div>

          <div className="mt-4">
            <TextField
              label="Helper Text"
              fullWidth
              variant="outlined"
              value={helperText}
              onChange={(e) => setHelperText(e.target.value)}
              placeholder="Placeholder / helper text"
            />
          </div>

          <div className="mt-4">
            <TextField
              label="Default Value"
              fullWidth
              variant="outlined"
              value={defaultValueRaw}
              onChange={(e) => setDefaultValueRaw(e.target.value)}
              placeholder='text or JSON (e.g. "yes", 3, true, {"a":1})'
            />
          </div>

          <div className="mt-4">
            <TextField
              label="Validation Rules (JSON)"
              fullWidth
              variant="outlined"
              multiple
              rows={3}
              value={validationRulesRaw}
              onChange={(e) => setValidationRulesRaw(e.target.value)}
              className="font-mono"
              placeholder='e.g. {"required": true, "min": 1, "max": 10}'
              helperText="Must be valid JSON if provided."
            />
          </div>

          {(fieldType === "radio" || fieldType === "checklist" || fieldType === "dropdown") && (
            <div className="mt-6">
              <div className="text-sm font-semibold text-foreground">Options</div>
              <div className="mt-3">
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <TextField
                      label="Add Option"
                      fullWidth
                      variant="outlined"
                      value={newOption}
                      onChange={(e) => setNewOption(e.target.value)}
                      placeholder="Enter option"
                    />
                  </div>
                  <Button
                    title="Add"
                    variant="tertiary"
                    size="default"
                    onClick={() => {
                      const next = newOption.trim();
                      if (!next) return;
                      setOptions((prev) => {
                        const normalized = prev
                          .map((x) => String(x ?? "").trim())
                          .filter(Boolean);
                        if (normalized.includes(next)) return normalized;
                        return [...normalized, next];
                      });
                      setNewOption("");
                    }}
                  />
                </div>
              </div>

              {options.length ? (
                <div className="mt-4 space-y-2">
                  {options.map((opt, idx) => (
                    <div
                      key={`${opt}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2"
                    >
                      <div className="min-w-0 flex-1 text-sm text-foreground">{opt}</div>
                      <button
                        type="button"
                        className="text-sm text-red-600 hover:text-red-700"
                        onClick={() => setOptions((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-2 text-xs text-muted-foreground">No options added yet.</div>
              )}
            </div>
          )}
        </div>

        {error ? <div className="mt-3 text-sm text-red-600">{error}</div> : null}
      </div>
    </Modal>
  );
}
