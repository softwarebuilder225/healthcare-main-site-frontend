"use client";

import React, { useEffect, useMemo, useState } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import {
  CalendarOutlined,
  ClockCircleOutlined,
  CloudUploadOutlined,
  DownOutlined,
} from "@ant-design/icons";

import type { BuiltItem } from "../../../../../../../types/form-builder";
import { Toggle } from "./FormBuilderParts";

type BuiltFormValues = Record<string, string | boolean | string[] | null>;

function PreviewDateInput({ required, value, onChange }: { required: boolean; value: string; onChange: (next: string) => void }) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-gray-300 px-4 py-3 pr-10 text-sm text-gray-900 outline-none [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
        required={required}
      />
      <button
        type="button"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
        aria-label="Open date picker"
        onClick={(e) => {
          e.preventDefault();
          const el: any = inputRef.current;
          if (!el) return;
          if (typeof el.showPicker === "function") {
            el.showPicker();
            return;
          }
          el.focus();
          el.click?.();
        }}
      >
        <CalendarOutlined />
      </button>
    </div>
  );
}

function PreviewTimeInput({ required, value, onChange }: { required: boolean; value: string; onChange: (next: string) => void }) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-gray-300 px-4 py-3 pr-10 text-sm text-gray-900 outline-none [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
        required={required}
      />
      <button
        type="button"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
        aria-label="Open time picker"
        onClick={(e) => {
          e.preventDefault();
          const el: any = inputRef.current;
          if (!el) return;
          if (typeof el.showPicker === "function") {
            el.showPicker();
            return;
          }
          el.focus();
          el.click?.();
        }}
      >
        <ClockCircleOutlined />
      </button>
    </div>
  );
}

function PreviewUpload({ label, required, value, onChange }: { label: string; required: boolean; value: string | null; onChange: (next: string | null) => void }) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const fileName = value || "";

  return (
    <div className="py-1">
      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        required={required}
        aria-label={label}
        onChange={(e) => {
          const f = e.target.files?.[0];
          onChange(f ? f.name : null);
        }}
      />

      <button
        type="button"
        className="h-28 w-28 rounded-lg border border-gray-200 bg-white flex items-center justify-center hover:bg-gray-50"
        onClick={() => inputRef.current?.click()}
        aria-label={fileName ? `Change file for ${label}` : `Upload file for ${label}`}
      >
        <CloudUploadOutlined className="text-3xl text-gray-800" />
      </button>

      {fileName ? (
        <div className="mt-2 text-xs text-gray-700 break-all">{fileName}</div>
      ) : (
        <div className="mt-2 text-xs text-gray-500">No file selected</div>
      )}
    </div>
  );
}

function PreviewControl({ item, value, onChange }: { item: BuiltItem; value: BuiltFormValues[string]; onChange: (next: BuiltFormValues[string]) => void }) {
  if (item.type === "notes") {
    return (
      <textarea
        className="w-full rounded-md border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none resize-none"
        placeholder={item.placeholder}
        rows={4}
        required={item.required}
        value={typeof value === "string" ? value : ""}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }

  if (item.type === "date_picker") {
    return (
      <PreviewDateInput
        required={item.required}
        value={typeof value === "string" ? value : ""}
        onChange={(next) => onChange(next)}
      />
    );
  }

  if (item.type === "time") {
    return (
      <PreviewTimeInput
        required={item.required}
        value={typeof value === "string" ? value : ""}
        onChange={(next) => onChange(next)}
      />
    );
  }

  if (item.type === "radio") {
    const selected = typeof value === "string" ? value : "";
    return (
      <div className="flex flex-col gap-3 py-1">
        {(item.items || ["Button 1", "Button 2"]).map((opt, idx) => (
          <label key={opt} className="flex items-center gap-3 text-sm text-gray-900">
            <input
              type="radio"
              name={item.key}
              className="h-5 w-5 border-gray-300"
              required={item.required && idx === 0}
              checked={selected === opt}
              onChange={() => onChange(opt)}
            />
            <span>{opt}</span>
          </label>
        ))}
      </div>
    );
  }

  if (item.type === "checklist") {
    const selected = Array.isArray(value) ? value : [];
    return (
      <div className="py-1 space-y-4">
        {(item.items || ["Check 1", "Check 2"]).map((opt) => (
          <label key={opt} className="flex items-center gap-4 text-sm text-gray-900">
            <input
              type="checkbox"
              className="h-5 w-5 rounded border-gray-300"
              checked={selected.includes(opt)}
              onChange={(e) => {
                const next = e.target.checked
                  ? Array.from(new Set([...selected, opt]))
                  : selected.filter((x) => x !== opt);
                onChange(next);
              }}
            />
            <span>{opt}</span>
          </label>
        ))}
      </div>
    );
  }

  if (item.type === "toggle") {
    const checked = typeof value === "boolean" ? value : false;
    return (
      <div className="py-1">
        <Toggle checked={checked} onChange={(next) => onChange(next)} ariaLabel={item.label} />
      </div>
    );
  }

  if (item.type === "dropdown") {
    const selected = typeof value === "string" ? value : (item.items && item.items[0]) || "";
    return (
      <div className="relative">
        <select
          className="w-full appearance-none rounded-md border border-gray-300 bg-white px-4 py-3 pr-10 text-sm text-gray-900 outline-none"
          value={selected}
          onChange={(e) => onChange(e.target.value)}
          required={item.required}
        >
          {(item.items || ["Option 1", "Option 2"]).map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
          <DownOutlined />
        </div>
      </div>
    );
  }

  if (item.type === "checkbox") {
    const checked = typeof value === "boolean" ? value : false;
    return (
      <div className="py-1">
        <label className="flex items-center gap-4 text-sm text-gray-900">
          <input
            type="checkbox"
            className="h-5 w-5 rounded border-gray-300"
            required={item.required}
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
          />
          <span className="text-gray-700">{item.placeholder || "Place Holder Text"}</span>
        </label>
      </div>
    );
  }

  if (item.type === "upload") {
    return (
      <PreviewUpload
        label={item.label}
        required={item.required}
        value={typeof value === "string" ? value : value === null ? null : null}
        onChange={(next) => onChange(next)}
      />
    );
  }

  return (
    <input
      className="w-full rounded-md border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none"
      placeholder={item.placeholder}
      required={item.required}
      value={typeof value === "string" ? value : ""}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function FormPreviewModal({
  isOpen,
  onClose,
  items,
  formTitle,
  formDescription,
  onSubmitValues,
}: {
  isOpen: boolean;
  onClose: () => void;
  items: BuiltItem[];
  formTitle?: string;
  formDescription?: string;
  onSubmitValues?: (payload: { title: string; description: string; values: BuiltFormValues }) => void;
}) {
  const formId = "built-form-preview";

  const title = (formTitle || "").trim() || "Untitled Form";
  const description = (formDescription || "").trim();

  const defaultValues = useMemo(() => {
    const out: BuiltFormValues = {};
    for (const item of items) {
      switch (item.type) {
        case "toggle":
        case "checkbox":
          out[item.key] = false;
          break;
        case "checklist":
          out[item.key] = [];
          break;
        case "upload":
          out[item.key] = null;
          break;
        case "dropdown":
          out[item.key] = (item.items && item.items[0]) || "";
          break;
        default:
          out[item.key] = "";
          break;
      }
    }
    return out;
  }, [items]);

  const [values, setValues] = useState<BuiltFormValues>({});

  useEffect(() => {
    if (!isOpen) return;
    setValues(defaultValues);
  }, [isOpen, defaultValues]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Preview Form"
      size="lg"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="primary" title="Cancel" onClick={onClose} />
          <Button
            variant="secondary"
            title="Submit"
            type="submit"
            form={formId}
            disabled={items.length === 0}
          />
        </div>
      }
    >
      <div className="px-6 py-6">
        {/* Form meta (Title + Description) */}
        <div className="mb-5">
          <div className="text-xl font-semibold text-gray-900">{title}</div>
          {description ? (
            <div className="mt-1 text-sm text-gray-600 whitespace-pre-wrap">
              {description}
            </div>
          ) : null}
        </div>

        {items.length === 0 ? (
          <div className="text-sm text-gray-600">
            No fields yet. Add elements to preview the form.
          </div>
        ) : (
          <form
            id={formId}
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();

              const payload = { title, description, values };
              if (onSubmitValues) onSubmitValues(payload);
              else console.log("Saved form values (key/value):", payload);

              onClose();
            }}
          >
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-gray-200 bg-white p-5"
              >
                <div className="text-base font-semibold text-gray-900">
                  {item.label}
                  {item.required ? <span className="text-red-600"> *</span> : null}
                </div>
                {item.description ? (
                  <div className="mt-1 text-sm text-gray-600">
                    {item.description}
                  </div>
                ) : null}

                <div className="mt-4">
                  <PreviewControl
                    item={item}
                    value={values[item.key]}
                    onChange={(next) =>
                      setValues((prev) => ({
                        ...prev,
                        [item.key]: next,
                      }))
                    }
                  />
                </div>
              </div>
            ))}
          </form>
        )}
      </div>
    </Modal>
  );
}
