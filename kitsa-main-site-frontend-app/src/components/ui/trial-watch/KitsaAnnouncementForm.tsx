"use client";

import { Plus, Trash2 } from "lucide-react";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";

const CATEGORY_OPTIONS = [
  { label: "Site Intelligence", value: "Site Intelligence" },
  { label: "Market Trends", value: "Market Trends" },
  { label: "Clinical Data", value: "Clinical Data" },
  { label: "Regulatory Update", value: "Regulatory Update" },
  { label: "Partnerships", value: "Partnerships" },
  { label: "Pipeline News", value: "Pipeline News" },
  { label: "Patient Recruitment", value: "Patient Recruitment" },
];

// ── Types ─────────────────────────────────────────────────────────────────────

export interface KitsaField {
  key: string;
  value: string;
}

export interface KitsaBox {
  name: string;
  fields: KitsaField[];
}

export interface KitsaAnnouncementData {
  category: string;
  title: string;
  subtitle: string;
  description: string;
  boxes: KitsaBox[];
  keyTakeaway: string;
}

export const DEFAULT_KITSA_DATA: KitsaAnnouncementData = {
  category: "",
  title: "",
  subtitle: "",
  description: "",
  boxes: [],
  keyTakeaway: "",
};

const DEFAULT_BOX_FIELDS: KitsaField[] = [
  { key: "Population", value: "" },
  { key: "Growth", value: "" },
  { key: "Sites", value: "" },
];

// ── Styles ────────────────────────────────────────────────────────────────────

const inputCls =
  "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent disabled:opacity-50 disabled:bg-gray-50";
const labelCls = "block text-xs font-semibold text-gray-600 mb-1";

// ── Component ─────────────────────────────────────────────────────────────────

interface Props {
  value: KitsaAnnouncementData;
  onChange: (data: KitsaAnnouncementData) => void;
  disabled?: boolean;
}

export default function KitsaAnnouncementForm({ value, onChange, disabled }: Props) {
  const update = (field: keyof KitsaAnnouncementData, val: any) =>
    onChange({ ...value, [field]: val });

  // ── Box operations ──────────────────────────────────────────────────────────
  const addBox = () =>
    update("boxes", [
      ...value.boxes,
      {
        name: "",
        fields: DEFAULT_BOX_FIELDS.map((f) => ({ ...f })),
      },
    ]);

  const removeBox = (i: number) =>
    update(
      "boxes",
      value.boxes.filter((_, idx) => idx !== i)
    );

  const updateBoxName = (i: number, name: string) => {
    const boxes = [...value.boxes];
    boxes[i] = { ...boxes[i], name };
    update("boxes", boxes);
  };

  // ── Field operations ────────────────────────────────────────────────────────
  const addField = (boxIdx: number) => {
    const boxes = [...value.boxes];
    boxes[boxIdx] = {
      ...boxes[boxIdx],
      fields: [...boxes[boxIdx].fields, { key: "", value: "" }],
    };
    update("boxes", boxes);
  };

  const removeField = (boxIdx: number, fieldIdx: number) => {
    const boxes = [...value.boxes];
    boxes[boxIdx] = {
      ...boxes[boxIdx],
      fields: boxes[boxIdx].fields.filter((_, i) => i !== fieldIdx),
    };
    update("boxes", boxes);
  };

  const updateField = (
    boxIdx: number,
    fieldIdx: number,
    part: keyof KitsaField,
    val: string
  ) => {
    const boxes = [...value.boxes];
    const fields = [...boxes[boxIdx].fields];
    fields[fieldIdx] = { ...fields[fieldIdx], [part]: val };
    boxes[boxIdx] = { ...boxes[boxIdx], fields };
    update("boxes", boxes);
  };

  return (
    <div className="space-y-4">
      {/* Category */}
      <div>
        <label className={labelCls}>Category</label>
        <CreatableAutocomplete
          isMulti
          options={CATEGORY_OPTIONS}
          value={value.category ? [{ label: value.category, value: value.category }] : []}
          onChange={(newValues: any) => {
            const vals = newValues || [];
            // Only keep the last selected — single category displayed as a chip
            const last = vals[vals.length - 1];
            update("category", last ? last.value : "");
          }}
          placeholder="Select or type a category…"
          isDisabled={disabled}
          className="w-full"
        />
      </div>

      {/* Title */}
      <div>
        <label className={labelCls}>
          Title <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          disabled={disabled}
          value={value.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder="e.g. Global Site Availability Q1 2026"
          className={inputCls}
        />
      </div>

      {/* Subtitle */}
      <div>
        <label className={labelCls}>Subtitle</label>
        <input
          type="text"
          disabled={disabled}
          value={value.subtitle}
          onChange={(e) => update("subtitle", e.target.value)}
          placeholder="e.g. Oncology trials face site shortage in APAC region"
          className={inputCls}
        />
      </div>

      {/* Description */}
      <div>
        <label className={labelCls}>
          Description <span className="text-red-400">*</span>
        </label>
        <textarea
          disabled={disabled}
          value={value.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="Summarize the key insight or announcement…"
          rows={3}
          className={`${inputCls} resize-none`}
        />
      </div>

      {/* Data Boxes */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className={`${labelCls} mb-0`}>
            Data Boxes{" "}
            <span className="font-normal text-gray-400">(optional)</span>
          </label>
          <button
            type="button"
            disabled={disabled || value.boxes.length >= 8}
            onClick={addBox}
            className="flex items-center gap-1 text-xs text-orange-600 hover:text-orange-700 font-semibold disabled:opacity-40 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Add box
          </button>
        </div>

        {/* Empty state */}
        {value.boxes.length === 0 && (
          <button
            type="button"
            disabled={disabled}
            onClick={addBox}
            className="w-full border-2 border-dashed border-gray-200 rounded-xl py-6 flex flex-col items-center gap-1 text-sm text-gray-400 hover:border-orange-300 hover:text-orange-500 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add a data box (e.g. region, metric group)
          </button>
        )}

        {/* 2-column grid of boxes */}
        {value.boxes.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            {value.boxes.map((box, boxIdx) => (
              <div
                key={boxIdx}
                className="border border-gray-200 rounded-xl p-3 bg-gray-50 space-y-2"
              >
                {/* Box name + remove button */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    disabled={disabled}
                    value={box.name}
                    onChange={(e) => updateBoxName(boxIdx, e.target.value)}
                    placeholder="Box name (e.g. North America)"
                    className="flex-1 text-sm font-semibold bg-transparent border-b border-gray-300 focus:border-orange-400 focus:outline-none pb-0.5 placeholder-gray-400 min-w-0"
                  />
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => removeBox(boxIdx)}
                    className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
                    title="Remove box"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Field rows */}
                <div className="space-y-1.5">
                  {box.fields.map((field, fieldIdx) => (
                    <div key={fieldIdx} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        disabled={disabled}
                        value={field.key}
                        onChange={(e) =>
                          updateField(boxIdx, fieldIdx, "key", e.target.value)
                        }
                        placeholder="Label"
                        className="w-[42%] text-xs border border-gray-200 rounded-md px-2 py-1 bg-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-300 disabled:opacity-50"
                      />
                      <input
                        type="text"
                        disabled={disabled}
                        value={field.value}
                        onChange={(e) =>
                          updateField(boxIdx, fieldIdx, "value", e.target.value)
                        }
                        placeholder="Value"
                        className="flex-1 text-xs border border-gray-200 rounded-md px-2 py-1 bg-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-300 disabled:opacity-50"
                      />
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => removeField(boxIdx, fieldIdx)}
                        className="text-gray-300 hover:text-red-400 transition-colors flex-shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add field button */}
                {box.fields.length < 10 && (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => addField(boxIdx)}
                    className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-orange-500 transition-colors font-medium"
                  >
                    <Plus className="w-3 h-3" /> Add field
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Key Takeaway */}
      <div>
        <label className={labelCls}>
          Key Takeaway{" "}
          <span className="font-normal text-gray-400">(optional)</span>
        </label>
        <textarea
          disabled={disabled}
          value={value.keyTakeaway}
          onChange={(e) => update("keyTakeaway", e.target.value)}
          placeholder="What should readers take away from this insight?"
          rows={2}
          className={`${inputCls} resize-none`}
        />
      </div>
    </div>
  );
}
