"use client";

import React, { useState } from "react";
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

function PreviewToggle({ label }: { label: string }) {
  const [checked, setChecked] = useState(true);
  return <Toggle checked={checked} onChange={setChecked} ariaLabel={label} />;
}

function PreviewDateInput({ required }: { required: boolean }) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="date"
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

function PreviewTimeInput({ required }: { required: boolean }) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="time"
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

function PreviewUpload({ label, required }: { label: string; required: boolean }) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [fileName, setFileName] = useState<string>("");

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
          setFileName(f ? f.name : "");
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

function PreviewControl({ item }: { item: BuiltItem }) {
  if (item.type === "notes") {
    return (
      <textarea
        className="w-full rounded-md border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none resize-none"
        placeholder={item.placeholder}
        rows={4}
        required={item.required}
      />
    );
  }

  if (item.type === "date_picker") {
    return <PreviewDateInput required={item.required} />;
  }

  if (item.type === "time") {
    return <PreviewTimeInput required={item.required} />;
  }

  if (item.type === "radio") {
    return (
      <div className="flex flex-col gap-3 py-1">
        {(item.items || ["Button 1", "Button 2"]).map((opt, idx) => (
          <label key={opt} className="flex items-center gap-3 text-sm text-gray-900">
            <input
              type="radio"
              name={item.id}
              className="h-5 w-5 border-gray-300"
              required={item.required && idx === 0}
            />
            <span>{opt}</span>
          </label>
        ))}
      </div>
    );
  }

  if (item.type === "checklist") {
    return (
      <div className="py-1 space-y-4">
        {(item.items || ["Check 1", "Check 2"]).map((opt) => (
          <label key={opt} className="flex items-center gap-4 text-sm text-gray-900">
            <input type="checkbox" className="h-5 w-5 rounded border-gray-300" />
            <span>{opt}</span>
          </label>
        ))}
      </div>
    );
  }

  if (item.type === "toggle") {
    return (
      <div className="py-1">
        <PreviewToggle label={item.label} />
      </div>
    );
  }

  if (item.type === "dropdown") {
    return (
      <div className="relative">
        <select
          className="w-full appearance-none rounded-md border border-gray-300 bg-white px-4 py-3 pr-10 text-sm text-gray-900 outline-none"
          defaultValue={(item.items && item.items[0]) || "Option 1"}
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
    return (
      <div className="py-1">
        <label className="flex items-center gap-4 text-sm text-gray-900">
          <input
            type="checkbox"
            className="h-5 w-5 rounded border-gray-300"
            required={item.required}
          />
          <span className="text-gray-700">{item.placeholder || "Place Holder Text"}</span>
        </label>
      </div>
    );
  }

  if (item.type === "upload") {
    return <PreviewUpload label={item.label} required={item.required} />;
  }

  return (
    <input
      className="w-full rounded-md border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none"
      placeholder={item.placeholder}
      required={item.required}
    />
  );
}

export function FormPreviewModal({
  isOpen,
  onClose,
  items,
  formTitle,
  formDescription,
}: {
  isOpen: boolean;
  onClose: () => void;
  items: BuiltItem[];
  formTitle?: string;
  formDescription?: string;
}) {
  const formId = "built-form-preview";

  const title = (formTitle || "").trim() || "Untitled Form";
  const description = (formDescription || "").trim();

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
                  <PreviewControl item={item} />
                </div>
              </div>
            ))}
          </form>
        )}
      </div>
    </Modal>
  );
}
