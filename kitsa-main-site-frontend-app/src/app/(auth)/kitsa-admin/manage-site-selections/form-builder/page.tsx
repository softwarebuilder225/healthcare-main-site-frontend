"use client";

import React, { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import FormBuilderSubmitModal, {
  FormBuilderSelectOption,
} from "@/app/(auth)/kitsa-admin/manage-site-selections/form-builder/FormBuilderSubmitModal";

type FieldType =
  | "short_text"
  | "long_text"
  | "number"
  | "date"
  | "single_select"
  | "multi_select"
  | "yes_no";

type QAItem = {
  id: string;
  question: string;
  answerPreview: string;
  type: FieldType;
  info: {
    questionName: string;
    type: FieldType;
    required?: boolean;
    placeholder?: string;
    options?: Array<{ label: string; value: string }>;
  };
};

type FormFieldInstance = {
  instanceId: string;

  qaId: string;
  question: string;
  answer: string;

  type: FieldType;

  info: QAItem["info"];
};

type BuiltFormPayload = {
  version: 1;
  created_at: string;
  fields: Array<{
    instanceId: string;
    qaId: string;
    question: string;
    answer: string;
    type: FieldType;
    info: QAItem["info"];
  }>;
};

const uid = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export default function AdminSiteSelectionsFormBuilderPage() {
  // Mock Q&A dataset for the LEFT side (future backend payload)
  const availableQA: QAItem[] = useMemo(
    () => [
      {
        id: "qa-1",
        question: "Site name",
        answerPreview: "Boston Medical Center",
        type: "short_text",
        info: {
          questionName: "site_name",
          type: "short_text",
          required: true,
          placeholder: "Enter site name",
        },
      },
      {
        id: "qa-2",
        question: "Principal Investigator (PI)",
        answerPreview: "Dr. Jane Doe",
        type: "short_text",
        info: {
          questionName: "principal_investigator",
          type: "short_text",
          required: true,
          placeholder: "Enter PI full name",
        },
      },
      {
        id: "qa-3",
        question: "IRB approval date",
        answerPreview: "2025-01-15",
        type: "date",
        info: {
          questionName: "irb_approval_date",
          type: "date",
          required: false,
        },
      },
      {
        id: "qa-4",
        question: "Enrollment target",
        answerPreview: "120",
        type: "number",
        info: {
          questionName: "enrollment_target",
          type: "number",
          required: false,
          placeholder: "0",
        },
      },
      {
        id: "qa-5",
        question: "Does the site have pharmacy support?",
        answerPreview: "yes",
        type: "yes_no",
        info: {
          questionName: "pharmacy_support",
          type: "yes_no",
          required: false,
        },
      },
      {
        id: "qa-6",
        question: "Preferred monitoring model",
        answerPreview: "hybrid",
        type: "single_select",
        info: {
          questionName: "monitoring_model",
          type: "single_select",
          required: false,
          options: [
            { label: "On-site", value: "on_site" },
            { label: "Remote", value: "remote" },
            { label: "Hybrid", value: "hybrid" },
          ],
        },
      },
      {
        id: "qa-7",
        question: "Available recruitment channels",
        answerPreview: "clinic,registry",
        type: "multi_select",
        info: {
          questionName: "recruitment_channels",
          type: "multi_select",
          required: false,
          options: [
            { label: "Clinic", value: "clinic" },
            { label: "Registry", value: "registry" },
            { label: "Ads", value: "ads" },
            { label: "Community outreach", value: "community_outreach" },
          ],
        },
      },
      {
        id: "qa-8",
        question: "Site notes",
        answerPreview: "Experienced in Phase II oncology trials.",
        type: "long_text",
        info: {
          questionName: "site_notes",
          type: "long_text",
          required: false,
          placeholder: "Enter notes...",
        },
      },
    ],
    []
  );

  // Mock available Orgs + Trials (replace with backend later)
  const orgOptions: FormBuilderSelectOption[] = useMemo(
    () => [
      { label: "Org 1001 - Kitsa Health", value: "1001" },
      { label: "Org 1002 - Acme Research", value: "1002" },
      { label: "Org 1003 - Northstar Medical", value: "1003" },
    ],
    []
  );

  const trialOptionsByOrg: Record<string, FormBuilderSelectOption[]> = useMemo(
    () => ({
      "1001": [
        { label: "TRIAL-001", value: "TRIAL-001" },
        { label: "TRIAL-002", value: "TRIAL-002" },
      ],
      "1002": [
        { label: "ACME-101", value: "ACME-101" },
        { label: "ACME-202", value: "ACME-202" },
      ],
      "1003": [
        { label: "NSTAR-9", value: "NSTAR-9" },
        { label: "NSTAR-10", value: "NSTAR-10" },
      ],
    }),
    []
  );

  const [fields, setFields] = useState<FormFieldInstance[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Submit modal state
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedOrg, setSelectedOrg] =
    useState<FormBuilderSelectOption | null>(null);
  const [selectedTrial, setSelectedTrial] =
    useState<FormBuilderSelectOption | null>(null);

  const updateField = (
    instanceId: string,
    patch: Partial<FormFieldInstance>
  ) => {
    setFields((prev) =>
      prev.map((f) => (f.instanceId === instanceId ? { ...f, ...patch } : f))
    );
  };

  const handleDragStartQA = (e: React.DragEvent<HTMLDivElement>, qa: QAItem) => {
    e.dataTransfer.setData("application/x-kitsa-qa-id", qa.id);
    e.dataTransfer.effectAllowed = "copy";
  };

  const allowDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const handleDropToBuilder = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const qaId = e.dataTransfer.getData("application/x-kitsa-qa-id");
    const qa = availableQA.find((x) => x.id === qaId);
    if (!qa) return;

    // Prevent duplicates in Built Form (by qaId)
    if (fields.some((f) => f.qaId === qa.id)) {
      return;
    }

    const nextInstance: FormFieldInstance = {
      instanceId: uid(),
      qaId: qa.id,
      question: qa.question,
      answer: qa.answerPreview ?? "",
      type: qa.type,
      info: {
        ...qa.info,
        questionName: qa.info.questionName,
      },
    };

    setFields((prev) => [...prev, nextInstance]);
  };

  const removeField = (instanceId: string) => {
    setFields((prev) => prev.filter((f) => f.instanceId !== instanceId));
  };

  const moveField = (instanceId: string, direction: "up" | "down") => {
    setFields((prev) => {
      const idx = prev.findIndex((f) => f.instanceId === instanceId);
      if (idx < 0) return prev;
      const next = [...prev];
      const swapWith = direction === "up" ? idx - 1 : idx + 1;
      if (swapWith < 0 || swapWith >= next.length) return prev;
      const tmp = next[idx];
      next[idx] = next[swapWith];
      next[swapWith] = tmp;
      return next;
    });
  };

  const buildPayload = (
    org: FormBuilderSelectOption,
    trial: FormBuilderSelectOption
  ): BuiltFormPayload & { org_id: string; trial_id: string } => {
    return {
      version: 1,
      created_at: new Date().toISOString(),
      org_id: org.value,
      trial_id: trial.value,
      fields: fields.map((f) => ({
        instanceId: f.instanceId,
        qaId: f.qaId,
        question: f.question,
        answer: f.answer,
        type: f.type,
        info: f.info,
      })),
    };
  };

  const validateFormAnswers = () => {
    const missingRequired = fields.filter(
      (f) => f.info.required && (f.answer ?? "").trim() === ""
    );
    if (missingRequired.length > 0) {
      alert(
        `Required answers missing:\n- ${missingRequired
          .map((x) => x.question)
          .join("\n- ")}`
      );
      return false;
    }
    return true;
  };

  const onClickSubmitForm = () => {
    if (fields.length === 0) return;
    if (!validateFormAnswers()) return;

    setShowSubmitModal(true);
  };

  const onSaveSubmit = async () => {
    if (!selectedOrg || !selectedTrial) {
      alert("Please select both Organization and Trial.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = buildPayload(selectedOrg, selectedTrial);

      // TODO: replace with real endpoint
      // await apiClient.post("/kitsa-admin/forms/submit", payload);

      // eslint-disable-next-line no-console
      console.log("[FormBuilder] submit", payload);
      alert("Saved (mock). Payload logged in console.");

      setShowSubmitModal(false);
    } finally {
      setSubmitting(false);
    }
  };

  const renderAnswerEditor = (f: FormFieldInstance) => {
    const base =
      "mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500";

    switch (f.type) {
      case "short_text":
        return (
          <input
            className={base}
            placeholder={f.info.placeholder || "Enter answer..."}
            value={f.answer}
            onChange={(e) =>
              updateField(f.instanceId, { answer: e.target.value })
            }
          />
        );
      case "long_text":
        return (
          <textarea
            className={base}
            placeholder={f.info.placeholder || "Enter answer..."}
            rows={3}
            value={f.answer}
            onChange={(e) =>
              updateField(f.instanceId, { answer: e.target.value })
            }
          />
        );
      case "number":
        return (
          <input
            className={base}
            inputMode="numeric"
            placeholder={f.info.placeholder || "0"}
            value={f.answer}
            onChange={(e) =>
              updateField(f.instanceId, { answer: e.target.value })
            }
          />
        );
      case "date":
        return (
          <input
            className={base}
            placeholder="YYYY-MM-DD"
            value={f.answer}
            onChange={(e) =>
              updateField(f.instanceId, { answer: e.target.value })
            }
          />
        );
      case "yes_no":
        return (
          <div className="mt-2 flex gap-4">
            {[
              { label: "Yes", value: "yes" },
              { label: "No", value: "no" },
            ].map((opt) => (
              <label
                key={opt.value}
                className="inline-flex items-center gap-2 text-sm text-gray-700"
              >
                <input
                  type="radio"
                  name={`ans-${f.instanceId}`}
                  checked={f.answer === opt.value}
                  onChange={() =>
                    updateField(f.instanceId, { answer: opt.value })
                  }
                />
                {opt.label}
              </label>
            ))}
          </div>
        );
      case "single_select":
        return (
          <select
            className={base}
            value={f.answer}
            onChange={(e) =>
              updateField(f.instanceId, { answer: e.target.value })
            }
          >
            <option value="">Select...</option>
            {(f.info.options || []).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        );
      case "multi_select": {
        const current = new Set(
          (f.answer || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        );
        const toggle = (val: string) => {
          const next = new Set(current);
          if (next.has(val)) next.delete(val);
          else next.add(val);
          updateField(f.instanceId, { answer: Array.from(next).join(",") });
        };
        return (
          <div className="mt-2 flex flex-wrap gap-2">
            {(f.info.options || []).map((o) => {
              const checked = current.has(o.value);
              return (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => toggle(o.value)}
                  className={`rounded-full border px-3 py-1 text-xs ${checked
                      ? "border-blue-400 bg-blue-50 text-blue-700"
                      : "border-gray-300 bg-white text-gray-700"
                    }`}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        );
      }
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 min-h-0">
      <div className="mb-4 sm:mb-6 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium text-gray-800">Form Builder</h2>
          <p className="text-sm text-gray-600 mt-1">
            Drag questions from the left into the builder on the right. Dropped
            fields start with a{" "}
            <span className="font-medium">default answer</span> (mocked now, will
            come from backend later) and can be edited before submit.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            title="Submit Form"
            variant="secondary"
            size="default"
            disabled={submitting || fields.length === 0}
            onClick={onClickSubmitForm}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[560px]">
        {/* LEFT: Question & Answers palette */}
        <aside className="lg:col-span-4 xl:col-span-3 border border-gray-200 rounded-lg bg-white p-4">
          <h3 className="text-sm font-semibold text-gray-800">
            Available Questions & Answers
          </h3>

          <div className="mt-3 space-y-2">
            {availableQA.map((qa) => {
              const alreadyAdded = fields.some((f) => f.qaId === qa.id);
              return (
                <div
                  key={qa.id}
                  draggable={!alreadyAdded}
                  onDragStart={(e) => {
                    if (!alreadyAdded) handleDragStartQA(e, qa);
                  }}
                  className={`select-none rounded-md border p-3 ${alreadyAdded
                      ? "border-gray-200 bg-gray-100 opacity-60 cursor-not-allowed"
                      : "border-gray-200 bg-gray-50 cursor-grab active:cursor-grabbing hover:border-blue-300 hover:bg-blue-50"
                    }`}
                  title={
                    alreadyAdded
                      ? "Already added to the form"
                      : "Drag into the form builder to create a field"
                  }
                >
                  <div className="text-sm font-medium text-gray-800">
                    {qa.question}
                  </div>

                  <div className="mt-1 text-xs text-gray-600 line-clamp-2">
                    <span className="font-medium">Default answer:</span>{" "}
                    <span className="font-mono">{qa.answerPreview}</span>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="text-xs text-gray-500">
                      type: <span className="font-mono">{qa.type}</span>
                    </div>
                    <div className="text-xs text-gray-500 truncate">
                      <span className="font-mono">{qa.info.questionName}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 rounded-md bg-yellow-50 border border-yellow-200 p-3 text-xs text-yellow-800">
            Drop cards to the right. Each question can only be added once.
          </div>
        </aside>

        {/* RIGHT: Builder drop zone */}
        <section className="lg:col-span-8 xl:col-span-9">
          <div
            className="border border-dashed border-gray-300 rounded-lg bg-white p-4 min-h-[760px] lg:min-h-[820px]"
            onDragOver={allowDrop}
            onDrop={handleDropToBuilder}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-800">Built Form</h3>
              <div className="text-xs text-gray-500">
                Fields: <span className="font-mono">{fields.length}</span>
              </div>
            </div>

            {fields.length === 0 ? (
              <div className="mt-8 text-center text-sm text-gray-500">
                Drop Q&A items here to build your form.
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                {fields.map((f, idx) => (
                  <div
                    key={f.instanceId}
                    className="rounded-lg border border-gray-200 bg-white p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-gray-800 truncate">
                          {idx + 1}. {f.question}
                        </div>
                        <div className="mt-1 text-xs text-gray-500">
                          <span className="font-mono">{f.type}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          type="button"
                          className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700 hover:bg-gray-50"
                          onClick={() => moveField(f.instanceId, "up")}
                          disabled={idx === 0}
                        >
                          Up
                        </button>
                        <button
                          type="button"
                          className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700 hover:bg-gray-50"
                          onClick={() => moveField(f.instanceId, "down")}
                          disabled={idx === fields.length - 1}
                        >
                          Down
                        </button>
                        <button
                          type="button"
                          className="rounded-md border border-red-300 bg-white px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                          onClick={() => removeField(f.instanceId)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    {renderAnswerEditor(f)}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <FormBuilderSubmitModal
        isOpen={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        submitting={submitting}
        orgOptions={orgOptions}
        trialOptionsByOrg={trialOptionsByOrg}
        selectedOrg={selectedOrg}
        setSelectedOrg={setSelectedOrg}
        selectedTrial={selectedTrial}
        setSelectedTrial={setSelectedTrial}
        onSave={onSaveSubmit}
      />
    </div>
  );
}