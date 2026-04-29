"use client";

import { Plus, Trash2, MapPin } from "lucide-react";
import { getIcon } from "@/utils/icon-map";
import type {
  PostBlockDefinition,
  DataBoxesConfig,
  DataBoxValue,
  DataBoxFieldValue,
} from "@/types/post-template";

const GRID_COLS: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
};

const TEXT_COLOR_MAP: Record<string, string> = {
  gray: "text-muted-foreground",
  blue: "text-primary",
  green: "text-green-500",
  orange: "text-orange-500",
  red: "text-red-500",
  purple: "text-purple-500",
  teal: "text-teal-500",
  pink: "text-pink-500",
  amber: "text-amber-500",
};

const BG_COLOR_MAP: Record<string, { bg: string; border: string }> = {
  gray: { bg: "bg-background", border: "border-border" },
  blue: { bg: "bg-primary/5", border: "border-primary/20" },
  green: { bg: "bg-green-50", border: "border-green-100" },
  orange: { bg: "bg-orange-50", border: "border-orange-100" },
  red: { bg: "bg-red-50", border: "border-red-100" },
  purple: { bg: "bg-purple-50", border: "border-purple-100" },
  teal: { bg: "bg-teal-50", border: "border-teal-100" },
  pink: { bg: "bg-pink-50", border: "border-pink-100" },
  amber: { bg: "bg-amber-50", border: "border-amber-100" },
};
const DEFAULT_CARD = { bg: "bg-primary/5/30", border: "border-border" };

// ── Form ─────────────────────────────────────────────────────────────────────

interface DataBoxesFormProps {
  definition: PostBlockDefinition & { config: DataBoxesConfig };
  value: DataBoxValue[];
  onChange: (value: DataBoxValue[]) => void;
  disabled?: boolean;
}

export function DataBoxesForm({
  definition,
  value,
  onChange,
  disabled,
}: DataBoxesFormProps) {
  const cfg = definition.config;
  const maxBoxes = cfg.maxBoxes ?? 8;

  const makeDefaultFields = (): DataBoxFieldValue[] =>
    (cfg.defaultFieldLabels ?? [{ label: "Label" }]).map((opt) => ({
      key: opt.label,
      value: "",
    }));

  const addBox = () => {
    onChange([...value, { name: "", fields: makeDefaultFields() }]);
  };

  const removeBox = (i: number) => {
    onChange(value.filter((_, idx) => idx !== i));
  };

  const updateBoxName = (i: number, name: string) => {
    const boxes = [...value];
    boxes[i] = { ...boxes[i], name };
    onChange(boxes);
  };

  const addField = (boxIdx: number) => {
    const boxes = [...value];
    boxes[boxIdx] = {
      ...boxes[boxIdx],
      fields: [...boxes[boxIdx].fields, { key: "", value: "" }],
    };
    onChange(boxes);
  };

  const removeField = (boxIdx: number, fieldIdx: number) => {
    const boxes = [...value];
    boxes[boxIdx] = {
      ...boxes[boxIdx],
      fields: boxes[boxIdx].fields.filter((_, i) => i !== fieldIdx),
    };
    onChange(boxes);
  };

  const updateField = (
    boxIdx: number,
    fieldIdx: number,
    part: keyof DataBoxFieldValue,
    val: string
  ) => {
    const boxes = [...value];
    const fields = [...boxes[boxIdx].fields];
    fields[fieldIdx] = { ...fields[fieldIdx], [part]: val };
    boxes[boxIdx] = { ...boxes[boxIdx], fields };
    onChange(boxes);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-xs font-semibold text-muted-foreground">
          {definition.label}{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <button
          type="button"
          disabled={disabled || value.length >= maxBoxes}
          onClick={addBox}
          className="flex items-center gap-1 text-xs text-orange-600 hover:text-orange-700 font-semibold disabled:opacity-40 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Add box
        </button>
      </div>

      {value.length === 0 && (
        <button
          type="button"
          disabled={disabled}
          onClick={addBox}
          className="w-full border-2 border-dashed border-border rounded-xl py-6 flex flex-col items-center gap-1 text-sm text-muted-foreground hover:border-orange-300 hover:text-orange-500 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add a data box (e.g. region, metric group)
        </button>
      )}

      {value.length > 0 && (
        <div className={`grid ${GRID_COLS[cfg.columns] ?? "grid-cols-2"} gap-3`}>
          {value.map((box, boxIdx) => (
            <div
              key={boxIdx}
              className="border border-border rounded-xl p-3 bg-background space-y-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  disabled={disabled}
                  value={box.name}
                  onChange={(e) => updateBoxName(boxIdx, e.target.value)}
                  placeholder="Box name (e.g. North America)"
                  className="flex-1 text-sm font-semibold bg-transparent border-b border-border focus:border-orange-400 focus:outline-none pb-0.5 placeholder-muted-foreground min-w-0"
                />
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => removeBox(boxIdx)}
                  className="text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0"
                  title="Remove box"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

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
                      className="w-[42%] text-xs border border-border rounded-md px-2 py-1 bg-card placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-orange-300 disabled:opacity-50"
                    />
                    <input
                      type="text"
                      disabled={disabled}
                      value={field.value}
                      onChange={(e) =>
                        updateField(boxIdx, fieldIdx, "value", e.target.value)
                      }
                      placeholder="Value"
                      className="flex-1 text-xs border border-border rounded-md px-2 py-1 bg-card placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-orange-300 disabled:opacity-50"
                    />
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => removeField(boxIdx, fieldIdx)}
                      className="text-border hover:text-red-400 transition-colors flex-shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>

              {box.fields.length < 10 && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => addField(boxIdx)}
                  className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-orange-500 transition-colors font-medium"
                >
                  <Plus className="w-3 h-3" /> Add field
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Display ──────────────────────────────────────────────────────────────────

function valueColor(val: string) {
  const v = (val || "").trim();
  if (v.startsWith("-")) return "text-red-500";
  if (v.startsWith("+")) return "text-green-500";
  return "text-foreground";
}

interface DataBoxesDisplayProps {
  definition: PostBlockDefinition & { config: DataBoxesConfig };
  value: DataBoxValue[];
}

export function DataBoxesDisplay({
  definition,
  value,
}: DataBoxesDisplayProps) {
  const cfg = definition.config;
  const validBoxes = (value ?? []).filter(
    (b) => b.name?.trim() || b.fields?.some((f) => f.key || f.value)
  );
  if (!validBoxes.length) return null;

  const BoxIcon = cfg.boxIcon ? (getIcon(cfg.boxIcon) ?? MapPin) : MapPin;
  const boxIconCls = cfg.boxIconColor ? (TEXT_COLOR_MAP[cfg.boxIconColor] ?? "text-primary") : "text-primary";
  const cardStyle = cfg.bgColor ? BG_COLOR_MAP[cfg.bgColor] ?? DEFAULT_CARD : DEFAULT_CARD;

  // Build a lookup from field key → PresetOption for icon/color
  const fieldDefMap = Object.fromEntries(
    (cfg.defaultFieldLabels ?? []).map((opt) => [opt.label, opt])
  );

  return (
    <div className={`grid ${GRID_COLS[cfg.columns] ?? "grid-cols-2"} gap-2`}>
      {validBoxes.map((box, i) => (
        <div
          key={i}
          className={`border rounded-xl p-3 ${cardStyle.bg} ${cardStyle.border}`}
        >
          {box.name && (
            <div className="flex items-center gap-1.5 mb-2">
              <BoxIcon className={`w-3.5 h-3.5 flex-shrink-0 ${boxIconCls}`} />
              <span className={`text-xs font-semibold ${boxIconCls}`}>
                {box.name}
              </span>
            </div>
          )}
          <div className="space-y-1">
            {(box.fields ?? [])
              .filter((f) => f.key || f.value)
              .map((field, fi) => {
                const def = fieldDefMap[field.key];
                const FieldIcon = def?.icon ? getIcon(def.icon) : null;
                const fieldIconCls = def?.color ? (TEXT_COLOR_MAP[def.color] ?? "text-muted-foreground") : "text-muted-foreground";
                return (
                  <div
                    key={fi}
                    className="flex items-center justify-between text-xs gap-2"
                  >
                    <span className={`flex items-center gap-1 truncate ${fieldIconCls}`}>
                      {FieldIcon && <FieldIcon className="w-3 h-3 flex-shrink-0" />}
                      <span className="text-muted-foreground truncate">{field.key}</span>
                    </span>
                    <span className={`font-medium flex-shrink-0 ${valueColor(field.value)}`}>
                      {field.value}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}
