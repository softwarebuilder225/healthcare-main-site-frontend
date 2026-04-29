"use client";

import React, { useEffect, useMemo, useState } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import {
  CalendarOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  CloudUploadOutlined,
  DownOutlined,
} from "@ant-design/icons";

import type { BuiltItem } from "@/types/form-builder";
import { Toggle } from "../site-selection/[trialId]/[moduleId]/site-feasibility-forms/[form_uq_id]/form-builder/FormBuilderParts";

type BuiltFormValues = Record<string, string | boolean | string[] | null>;

function WorkflowStepper({ activeIndex, total }: { activeIndex: number; total: number }) {
  if (total <= 1) return null;

  const shouldStretch = total >= 5;

  return (
    <div className="w-full">
      <div className={shouldStretch ? "" : "mx-auto max-w-3xl"}>
        <div
          className={`${shouldStretch ? "flex w-full" : "flex w-full"} items-center justify-between`}
        >
          {Array.from({ length: total }).map((_, idx) => {
            const isCompleted = idx < activeIndex;
            const isActive = idx === activeIndex;

            const circleClass = isCompleted
              ? "bg-primary text-white border-primary"
              : isActive
                ? "bg-primary text-white border-primary shadow-sm"
                : "bg-card text-muted-foreground border-border";

            const connectorClass = isCompleted ? "bg-primary/20" : "bg-muted";

            return (
              <React.Fragment key={idx}>
                <div
                  className={`h-9 w-9 rounded-full flex items-center justify-center text-sm font-semibold border ${circleClass}`}
                  aria-label={
                    isCompleted
                      ? `Step ${idx + 1} completed`
                      : isActive
                        ? `Step ${idx + 1} current`
                        : `Step ${idx + 1}`
                  }
                  aria-current={isActive ? "step" : undefined}
                >
                  {isCompleted ? <CheckOutlined /> : idx + 1}
                </div>

                {idx < total - 1 ? (
                  <div
                    className={`mx-3 h-0.5 rounded-full ${connectorClass} flex-1`}
                    aria-hidden="true"
                  />
                ) : null}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StepHeader({ heading, subheading }: { heading: string; subheading: string }) {
  return (
    <div className="col-span-12">
      <div className="text-xl font-semibold text-foreground">{heading}</div>
      <div className="mt-1 text-sm text-muted-foreground">{subheading}</div>
    </div>
  );
}

function FormDateInput({ required, value, onChange }: { required: boolean; value: string; onChange: (next: string) => void }) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-border px-4 py-3 pr-10 text-sm text-foreground outline-none [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
        required={required}
      />
      <button
        type="button"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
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

function FormTimeInput({ required, value, onChange }: { required: boolean; value: string; onChange: (next: string) => void }) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-border px-4 py-3 pr-10 text-sm text-foreground outline-none [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
        required={required}
      />
      <button
        type="button"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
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

function FormUpload({ label, required, value, onChange }: { label: string; required: boolean; value: string | null; onChange: (next: string | null) => void }) {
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
        className="h-28 w-28 rounded-lg border border-border bg-card flex items-center justify-center hover:bg-background"
        onClick={() => inputRef.current?.click()}
        aria-label={fileName ? `Change file for ${label}` : `Upload file for ${label}`}
      >
        <CloudUploadOutlined className="text-3xl text-foreground" />
      </button>

      {fileName ? (
        <div className="mt-2 text-xs text-foreground break-all">{fileName}</div>
      ) : (
        <div className="mt-2 text-xs text-muted-foreground">No file selected</div>
      )}
    </div>
  );
}

function FormControl({ item, value, onChange }: { item: BuiltItem; value: BuiltFormValues[string]; onChange: (next: BuiltFormValues[string]) => void }) {
  if (item.type === "divider") {
    return (
      <div className="py-2">
        <hr className="border-border" />
      </div>
    );
  }

  if (item.type === "textarea") {
    return (
      <textarea
        className="w-full rounded-md border border-border px-4 py-3 text-sm text-foreground outline-none resize-none"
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
      <FormDateInput
        required={item.required}
        value={typeof value === "string" ? value : ""}
        onChange={(next) => onChange(next)}
      />
    );
  }

  if (item.type === "time") {
    return (
      <FormTimeInput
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
          <label key={opt} className="flex items-center gap-3 text-sm text-foreground">
            <input
              type="radio"
              name={item.key}
              className="h-4 w-4 border-border"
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
          <label key={opt} className="flex items-center gap-4 text-sm text-foreground">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-border"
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
          className="w-full appearance-none rounded-md border border-border bg-card px-4 py-3 pr-10 text-sm text-foreground outline-none"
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
        <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          <DownOutlined style={{ fontSize: "12px" }} />
        </div>
      </div>
    );
  }

  if (item.type === "checkbox") {
    const checked = typeof value === "boolean" ? value : false;
    return (
      <div className="py-1">
        <label className="flex items-center gap-4 text-sm text-foreground">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-border"
            required={item.required}
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
          />
          <span className="text-foreground">{item.placeholder || "Place Holder Text"}</span>
        </label>
      </div>
    );
  }

  if (item.type === "upload") {
    return (
      <FormUpload
        label={item.label}
        required={item.required}
        value={typeof value === "string" ? value : value === null ? null : null}
        onChange={(next) => onChange(next)}
      />
    );
  }

  return (
    <input
      type={item.type === "text_field" && item.inputType === "number" ? "number" : "text"}
      className="w-full rounded-md border border-border px-4 py-3 text-sm text-foreground outline-none"
      placeholder={item.placeholder}
      required={item.required}
      value={typeof value === "string" ? value : ""}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function FormSubmitModal({
  isOpen,
  onClose,
  title,
  steps,
  initialValues,
  onSubmitValues,
}: {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  steps: Array<{ id: string; heading: string; subheading: string; items: BuiltItem[] }>;
  initialValues?: Partial<BuiltFormValues>;
  onSubmitValues?: (payload: { values: BuiltFormValues }) => void | Promise<void>;
}) {
  const formId = "built-form-preview";
  const modalTitle = title && title.trim().length > 0 ? title : "Preview Form";

  const allItems = useMemo(() => steps.flatMap((s) => s.items), [steps]);
  const [stepIndex, setStepIndex] = useState(0);
  const activeStep = steps[stepIndex] || null;

  const formRef = React.useRef<HTMLFormElement | null>(null);

  const defaultValues = useMemo(() => {
    const out: BuiltFormValues = {};
    for (const item of allItems) {
      if (item.type === "divider") continue;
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
  }, [allItems]);

  const [values, setValues] = useState<BuiltFormValues>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setIsSubmitting(false);
    const merged = { ...defaultValues } as BuiltFormValues;
    if (initialValues) {
      for (const [key, value] of Object.entries(initialValues)) {
        if (typeof value === "undefined") continue;
        merged[key] = value as BuiltFormValues[string];
      }
    }
    setValues(merged);
    setStepIndex(0);
  }, [isOpen, defaultValues, initialValues]);

  const canGoBack = stepIndex > 0;
  const canGoNext = stepIndex < Math.max(0, steps.length - 1);
  const hasAnyFields = allItems.length > 0;

  const goNext = () => {
    const ok = formRef.current?.reportValidity?.() ?? true;
    if (!ok) return;
    setStepIndex((i) => Math.min(steps.length - 1, i + 1));
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={modalTitle}
      size="4xl"
      disableBackdropClose
      disableEscapeClose
      footer={
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="primary"
            title="Cancel"
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }}
          />
          <div className="flex items-center gap-2">
            {canGoBack ? (
              <Button
                variant="tertiary"
                title="Back"
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setStepIndex((i) => Math.max(0, i - 1));
                }}
                disabled={!hasAnyFields}
              />
            ) : null}

            {canGoNext ? (
              <Button
                variant="tertiary"
                title="Next"
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  goNext();
                }}
                disabled={!hasAnyFields}
              />
            ) : (
              <Button
                variant="secondary"
                title={isSubmitting ? "Submitting..." : "Submit"}
                type="submit"
                form={formId}
                disabled={!hasAnyFields || isSubmitting}
              />
            )}
          </div>
        </div>
      }
    >
      <div className="px-6 py-6">
        {steps.length === 0 ? (
          <div className="text-sm text-muted-foreground">
            No workflow steps yet. Add a workflow step to preview.
          </div>
        ) : !activeStep ? (
          <div className="text-sm text-muted-foreground">No step selected.</div>
        ) : activeStep.items.length === 0 ? (
          <div>
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12">
                <WorkflowStepper activeIndex={stepIndex} total={steps.length} />
              </div>
              <StepHeader heading={activeStep.heading} subheading={activeStep.subheading} />
            </div>
            <div className="mt-6 text-sm text-muted-foreground">No fields in this step.</div>
          </div>
        ) : (
          <form
            id={formId}
            ref={formRef}
            className="grid grid-cols-12 gap-x-10 gap-y-6"
            onSubmit={async (e) => {
              e.preventDefault();

              if (isSubmitting) return;

              // Safety: if something triggers a submit while we're not on the last step,
              // treat it as "Next" instead of closing the modal.
              if (canGoNext) {
                goNext();
                return;
              }

              const payload = { values };
              setIsSubmitting(true);
              try {
                if (onSubmitValues) await onSubmitValues(payload);
                else console.log("Saved form values (key/value):", payload);
                onClose();
              } catch {
                // Keep modal open on submit failure.
              } finally {
                setIsSubmitting(false);
              }
            }}
          >
            <div className="col-span-12">
              <WorkflowStepper activeIndex={stepIndex} total={steps.length} />
            </div>
            <StepHeader heading={activeStep.heading} subheading={activeStep.subheading} />

            {activeStep.items.map((item) =>
              item.type === "divider" ? (
                <div key={item.id} className="col-span-12 py-2">
                  <FormControl
                    item={item}
                    value={values[item.key]}
                    onChange={() => { }}
                  />
                </div>
              ) : (
                <div
                  key={item.id}
                  className={`col-span-12 ${item.colSpan === 6
                    ? "sm:col-span-6"
                    : item.colSpan === 4
                      ? "sm:col-span-4"
                      : item.colSpan === 3
                        ? "sm:col-span-3"
                        : ""
                    }`}
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[12rem,minmax(0,1fr)] sm:items-start sm:gap-6">
                    <div className="text-sm font-semibold text-foreground whitespace-normal break-words leading-snug sm:pr-2">
                      {item.label}
                      {item.required ? <span className="text-red-600"> *</span> : null}
                    </div>
                    <div className="min-w-0">
                      <FormControl
                        item={item}
                        value={values[item.key]}
                        onChange={(next) =>
                          setValues((prev) => ({
                            ...prev,
                            [item.key]: next,
                          }))
                        }
                      />

                      {item.description ? (
                        <div className="mt-2 text-sm text-muted-foreground">{item.description}</div>
                      ) : null}
                    </div>
                  </div>
                </div>
              )
            )}

          </form>
        )}
      </div>
    </Modal>
  );
}
