"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Plus, X, ChevronDown } from "lucide-react";
import ICON_MAP from "@/utils/icon-map";
import type {
  PostBlockDefinition,
  PostBlockConfig,
  PostBlockType,
  TagChipsConfig,
  HeadingConfig,
  SubheadingConfig,
  LabeledTextConfig,
  RichTextConfig,
  StatGridConfig,
  StatDefinition,
  ChipGroupConfig,
  MetricRowConfig,
  MetricDefinition,
  DataBoxesConfig,
  CalloutConfig,
  CtaButtonConfig,
  CtaSectionConfig,
  AuthorLineConfig,
  PresetOption,
} from "@/types/post-template";

interface BlockPropertyEditorProps {
  block: PostBlockDefinition;
  onChange: (updated: PostBlockDefinition) => void;
}

// ── Reusable field components ───────────────────────────────────────────────

const Field = ({
  label,
  children,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
}) => (
  <label className="block text-xs text-muted-foreground mb-2">
    <span className="font-medium">{label}</span>
    <div className="mt-1">{children}</div>
  </label>
);

const TextInput = ({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) => (
  <input
    type="text"
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    className="w-full px-2.5 py-1.5 border border-border rounded-lg text-xs focus:outline-none focus:border-ring"
  />
);

const NumberInput = ({
  value,
  onChange,
  min,
  max,
}: {
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  min?: number;
  max?: number;
}) => (
  <input
    type="number"
    value={value ?? ""}
    onChange={(e) =>
      onChange(e.target.value ? parseInt(e.target.value) : undefined)
    }
    min={min}
    max={max}
    className="w-full px-2.5 py-1.5 border border-border rounded-lg text-xs focus:outline-none focus:border-ring"
  />
);

const SelectInput = ({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { label: string; value: string }[];
}) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className="w-full px-2.5 py-1.5 border border-border rounded-lg text-xs focus:outline-none focus:border-ring bg-card"
  >
    {options.map((o) => (
      <option key={o.value} value={o.value}>
        {o.label}
      </option>
    ))}
  </select>
);

const Toggle = ({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) => (
  <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="accent-blue-500"
    />
    {label}
  </label>
);

// ── Tag list editor ─────────────────────────────────────────────────────────

const TagListEditor = ({
  tags,
  onChange,
  placeholder,
}: {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}) => {
  const [input, setInput] = useState("");

  const addTag = () => {
    const trimmed = input.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
      setInput("");
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex gap-1">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
          placeholder={placeholder ?? "Add and press Enter"}
          className="flex-1 px-2.5 py-1.5 border border-border rounded-lg text-xs focus:outline-none focus:border-ring"
        />
        <button
          type="button"
          onClick={addTag}
          className="px-2 py-1.5 text-xs bg-primary/5 text-primary rounded-lg hover:bg-primary/10"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {tags.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-muted text-muted-foreground rounded text-[10px]"
            >
              {t}
              <button
                type="button"
                onClick={() => onChange(tags.filter((x) => x !== t))}
                className="text-muted-foreground hover:text-red-400"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Preset option helpers ────────────────────────────────────────────────────

const ICON_NAMES = Object.keys(ICON_MAP);

const IconPickerButton = ({
  value,
  onChange,
  showLabel = false,
}: {
  value: string | undefined;
  onChange: (v: string | undefined) => void;
  showLabel?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const SelectedIcon = value ? ICON_MAP[value] : null;

  const openDropdown = () => {
    if (btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      setPos({ top: r.top + window.scrollY, left: r.left + window.scrollX });
    }
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (
        btnRef.current && !btnRef.current.contains(e.target as Node) &&
        dropRef.current && !dropRef.current.contains(e.target as Node)
      ) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className={showLabel ? "relative w-full" : "relative"}>
      <button
        ref={btnRef}
        type="button"
        onClick={() => open ? setOpen(false) : openDropdown()}
        className={`flex items-center gap-1.5 px-2 py-0.5 border border-border rounded text-xs bg-card text-muted-foreground hover:border-primary/50 focus:outline-none focus:border-ring ${showLabel ? "w-full justify-between" : "w-[52px] justify-center"
          }`}
      >
        <span className="flex items-center gap-1.5">
          {SelectedIcon ? (
            <SelectedIcon className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <span className="text-muted-foreground text-[10px]">—</span>
          )}
          {showLabel && (
            <span className="capitalize">{value ?? "No icon"}</span>
          )}
        </span>
        <ChevronDown className="w-3 h-3 shrink-0 text-muted-foreground" />
      </button>

      {open && typeof window !== "undefined" && createPortal(
        <div
          ref={dropRef}
          style={{
            position: "absolute",
            top: pos.top - 8,
            left: pos.left,
            transform: "translateY(-100%)",
            zIndex: 9999,
          }}
          className="w-[220px] bg-card border border-border rounded-lg shadow-xl p-2"
        >
          <button
            type="button"
            onClick={() => { onChange(undefined); setOpen(false); }}
            className="w-full text-left px-2 py-1 text-[10px] text-muted-foreground hover:bg-background rounded mb-1"
          >
            — No icon —
          </button>
          <div className="grid grid-cols-5 gap-1">
            {ICON_NAMES.map((name) => {
              const Icon = ICON_MAP[name];
              const isSelected = value === name;
              return (
                <button
                  key={name}
                  type="button"
                  title={name}
                  onClick={() => { onChange(name); setOpen(false); }}
                  className={`flex flex-col items-center gap-0.5 p-1.5 rounded hover:bg-primary/5 ${isSelected ? "bg-primary/10 text-primary" : "text-muted-foreground"
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[8px] leading-none truncate w-full text-center">{name}</span>
                </button>
              );
            })}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

const PRESET_COLORS = [
  { name: "gray", dot: "bg-gray-400" },
  { name: "blue", dot: "bg-primary" },
  { name: "green", dot: "bg-green-500" },
  { name: "orange", dot: "bg-orange-400" },
  { name: "red", dot: "bg-red-400" },
  { name: "purple", dot: "bg-purple-500" },
  { name: "teal", dot: "bg-teal-500" },
  { name: "pink", dot: "bg-pink-400" },
  { name: "amber", dot: "bg-amber-400" },
] as const;

const ColorPickerButton = ({
  value,
  onChange,
  showLabel = false,
}: {
  value: string | undefined;
  onChange: (v: string | undefined) => void;
  showLabel?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = PRESET_COLORS.find((c) => c.name === value);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1.5 px-2 py-0.5 border border-border rounded text-xs bg-card text-muted-foreground hover:border-primary/50 focus:outline-none focus:border-ring ${showLabel ? "w-full justify-between" : "w-[44px] justify-center"
          }`}
      >
        <span className="flex items-center gap-1.5">
          {selected ? (
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${selected.dot}`} />
          ) : (
            <span className="w-2.5 h-2.5 rounded-full border border-border bg-card shrink-0" />
          )}
          {showLabel && (
            <span className="capitalize">{selected ? selected.name : "Default"}</span>
          )}
        </span>
        <ChevronDown className="w-3 h-3 shrink-0 text-muted-foreground" />
      </button>

      {open && (
        <div className="absolute z-50 bottom-full mb-0.5 right-0 w-[130px] bg-card border border-border rounded-lg shadow-lg py-1">
          <button
            type="button"
            onClick={() => { onChange(undefined); setOpen(false); }}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-muted-foreground hover:bg-background"
          >
            <span className="w-2.5 h-2.5 rounded-full border border-border bg-card shrink-0" />
            None
          </button>
          {PRESET_COLORS.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => { onChange(c.name); setOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-background ${value === c.name ? "font-semibold text-foreground" : "text-muted-foreground"
                }`}
            >
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${c.dot}`} />
              <span className="capitalize">{c.name}</span>
              {value === c.name && <span className="ml-auto text-primary">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const BG_PRESET_COLORS = [
  { name: "gray", bg: "bg-background", border: "border-border", label: "text-foreground" },
  { name: "blue", bg: "bg-primary/5", border: "border-primary/20", label: "text-kitsa-navy" },
  { name: "green", bg: "bg-green-50", border: "border-green-100", label: "text-green-900" },
  { name: "orange", bg: "bg-orange-50", border: "border-orange-100", label: "text-orange-900" },
  { name: "red", bg: "bg-red-50", border: "border-red-100", label: "text-red-900" },
  { name: "purple", bg: "bg-purple-50", border: "border-purple-100", label: "text-purple-900" },
  { name: "teal", bg: "bg-teal-50", border: "border-teal-100", label: "text-teal-900" },
  { name: "pink", bg: "bg-pink-50", border: "border-pink-100", label: "text-pink-900" },
  { name: "amber", bg: "bg-amber-50", border: "border-amber-100", label: "text-amber-900" },
] as const;

const BgColorPickerButton = ({
  value,
  onChange,
}: {
  value: string | undefined;
  onChange: (v: string | undefined) => void;
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = BG_PRESET_COLORS.find((c) => c.name === value);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="relative w-full" ref={ref}>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 border rounded text-xs focus:outline-none ${selected
            ? `${selected.bg} ${selected.border} ${selected.label}`
            : "bg-card border-border text-muted-foreground"
          } hover:brightness-95`}
      >
        <span className="capitalize font-medium">{selected ? selected.name : "Default (white)"}</span>
        <ChevronDown className="w-3 h-3 shrink-0 opacity-60" />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 bottom-full mb-0.5 left-0 right-0 bg-card border border-border rounded-lg shadow-lg py-1 overflow-hidden">
          {/* Default option */}
          <button
            type="button"
            onClick={() => { onChange(undefined); setOpen(false); }}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs bg-card text-muted-foreground hover:bg-background ${!value ? "font-semibold" : ""
              }`}
          >
            <span>Default (white)</span>
            {!value && <span className="text-primary">✓</span>}
          </button>
          {BG_PRESET_COLORS.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => { onChange(c.name); setOpen(false); }}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs ${c.bg} ${c.label} hover:brightness-95 ${value === c.name ? "font-semibold" : ""
                }`}
            >
              <span className="capitalize">{c.name}</span>
              {value === c.name && <span className="text-primary">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const PresetOptionListEditor = ({
  options,
  onChange,
  placeholder,
}: {
  options: PresetOption[];
  onChange: (options: PresetOption[]) => void;
  placeholder?: string;
}) => {
  const [input, setInput] = useState("");

  const add = () => {
    const trimmed = input.trim();
    if (trimmed && !options.some((o) => o.label === trimmed)) {
      onChange([...options, { label: trimmed }]);
      setInput("");
    }
  };

  const update = (i: number, patch: Partial<PresetOption>) =>
    onChange(options.map((o, idx) => (idx === i ? { ...o, ...patch } : o)));

  const remove = (i: number) => onChange(options.filter((_, idx) => idx !== i));

  return (
    <div className="space-y-1.5">
      <div className="flex gap-1">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
          placeholder={placeholder ?? "Add and press Enter"}
          className="flex-1 px-2.5 py-1.5 border border-border rounded-lg text-xs focus:outline-none focus:border-ring"
        />
        <button
          type="button"
          onClick={add}
          className="px-2 py-1.5 text-xs bg-primary/5 text-primary rounded-lg hover:bg-primary/10"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
      {options.length > 0 && (
        <div className="space-y-1">
          {options.map((opt, i) => (
            <div
              key={i}
              className="flex items-center gap-1.5 px-2 py-1.5 bg-background rounded-lg border border-border"
            >
              <span className="flex-1 min-w-0 px-2 py-0.5 text-xs text-foreground truncate">
                {opt.label}
              </span>
              <IconPickerButton
                value={opt.icon}
                onChange={(v) => update(i, { icon: v })}
              />
              <ColorPickerButton
                value={opt.color}
                onChange={(v) => update(i, { color: v })}
              />
              <button
                type="button"
                onClick={() => remove(i)}
                className="text-muted-foreground hover:text-red-400 shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Config editors per block type ───────────────────────────────────────────

function updateConfig<T extends PostBlockConfig>(
  block: PostBlockDefinition,
  onChange: (b: PostBlockDefinition) => void,
  patch: Partial<T>
) {
  onChange({ ...block, config: { ...block.config, ...patch } as PostBlockConfig });
}

const TagChipsEditor = ({
  block,
  onChange,
}: {
  block: PostBlockDefinition;
  onChange: (b: PostBlockDefinition) => void;
}) => {
  const config = block.config as TagChipsConfig;
  return (
    <>
      <Field label="Placeholder">
        <TextInput
          value={config.placeholder ?? ""}
          onChange={(v) =>
            updateConfig<TagChipsConfig>(block, onChange, { placeholder: v })
          }
        />
      </Field>
      <Field label="Color Scheme">
        <SelectInput
          value={config.colorScheme ?? "gray"}
          onChange={(v) =>
            updateConfig<TagChipsConfig>(block, onChange, {
              colorScheme: v as TagChipsConfig["colorScheme"],
            })
          }
          options={[
            { label: "Gray", value: "gray" },
            { label: "Blue", value: "blue" },
            { label: "Green", value: "green" },
            { label: "Orange", value: "orange" },
          ]}
        />
      </Field>
      <Field label="Max Tags">
        <NumberInput
          value={config.maxTags}
          onChange={(v) =>
            updateConfig<TagChipsConfig>(block, onChange, { maxTags: v })
          }
          min={1}
          max={20}
        />
      </Field>
      <Toggle
        checked={config.allowCreate ?? true}
        onChange={(v) =>
          updateConfig<TagChipsConfig>(block, onChange, { allowCreate: v })
        }
        label="Allow user to create new tags"
      />
      <Field label={!(config.allowCreate ?? true) ? <>Preset Options <span className="text-red-500">*</span></> : "Preset Options"}>
        {!(config.allowCreate ?? true) && (
          <p className="text-xs text-amber-600 mb-1">Required — users can only pick from these options.</p>
        )}
        <PresetOptionListEditor
          options={config.presetOptions ?? []}
          onChange={(opts) =>
            updateConfig<TagChipsConfig>(block, onChange, {
              presetOptions: opts,
            })
          }
          placeholder="Add preset tag"
        />
      </Field>
    </>
  );
};

const HeadingEditor = ({
  block,
  onChange,
}: {
  block: PostBlockDefinition;
  onChange: (b: PostBlockDefinition) => void;
}) => {
  const config = block.config as HeadingConfig;
  return (
    <>
      <Field label="Placeholder">
        <TextInput
          value={config.placeholder ?? ""}
          onChange={(v) =>
            updateConfig<HeadingConfig>(block, onChange, { placeholder: v })
          }
        />
      </Field>
      <Field label="Max Length">
        <NumberInput
          value={config.maxLength}
          onChange={(v) =>
            updateConfig<HeadingConfig>(block, onChange, { maxLength: v })
          }
          min={1}
        />
      </Field>
    </>
  );
};

const SubheadingEditor = ({
  block,
  onChange,
}: {
  block: PostBlockDefinition;
  onChange: (b: PostBlockDefinition) => void;
}) => {
  const config = block.config as SubheadingConfig;
  return (
    <>
      <Field label="Placeholder">
        <TextInput
          value={config.placeholder ?? ""}
          onChange={(v) =>
            updateConfig<SubheadingConfig>(block, onChange, { placeholder: v })
          }
        />
      </Field>
      <Field label="Max Length">
        <NumberInput
          value={config.maxLength}
          onChange={(v) =>
            updateConfig<SubheadingConfig>(block, onChange, { maxLength: v })
          }
          min={1}
        />
      </Field>
    </>
  );
};

const LabeledTextEditor = ({
  block,
  onChange,
}: {
  block: PostBlockDefinition;
  onChange: (b: PostBlockDefinition) => void;
}) => {
  const config = block.config as LabeledTextConfig;
  return (
    <>
      <Field label="Field Label (e.g. 'Indication')">
        <TextInput
          value={config.fieldLabel ?? ""}
          onChange={(v) =>
            updateConfig<LabeledTextConfig>(block, onChange, { fieldLabel: v })
          }
        />
      </Field>
      <Field label="Placeholder">
        <TextInput
          value={config.placeholder ?? ""}
          onChange={(v) =>
            updateConfig<LabeledTextConfig>(block, onChange, { placeholder: v })
          }
        />
      </Field>
      <Field label="Max Length">
        <NumberInput
          value={config.maxLength}
          onChange={(v) =>
            updateConfig<LabeledTextConfig>(block, onChange, { maxLength: v })
          }
          min={1}
        />
      </Field>
    </>
  );
};

const RichTextEditor_ = ({
  block,
  onChange,
}: {
  block: PostBlockDefinition;
  onChange: (b: PostBlockDefinition) => void;
}) => {
  const config = block.config as RichTextConfig;
  return (
    <>
      <Field label="Placeholder">
        <TextInput
          value={config.placeholder ?? ""}
          onChange={(v) =>
            updateConfig<RichTextConfig>(block, onChange, { placeholder: v })
          }
        />
      </Field>
      <Field label="Max Length">
        <NumberInput
          value={config.maxLength}
          onChange={(v) =>
            updateConfig<RichTextConfig>(block, onChange, { maxLength: v })
          }
          min={1}
        />
      </Field>
    </>
  );
};

const StatGridEditor = ({
  block,
  onChange,
}: {
  block: PostBlockDefinition;
  onChange: (b: PostBlockDefinition) => void;
}) => {
  const config = block.config as StatGridConfig;
  const stats = config.stats ?? [];

  const updateStat = (index: number, patch: Partial<StatDefinition>) => {
    const newStats = stats.map((s, i) => (i === index ? { ...s, ...patch } : s));
    updateConfig<StatGridConfig>(block, onChange, { stats: newStats });
  };

  const addStat = () => {
    const key = `stat_${stats.length + 1}`;
    updateConfig<StatGridConfig>(block, onChange, {
      stats: [...stats, { key, label: "", placeholder: "" }],
    });
  };

  const removeStat = (index: number) => {
    updateConfig<StatGridConfig>(block, onChange, {
      stats: stats.filter((_, i) => i !== index),
    });
  };

  return (
    <>
      <Field label="Columns">
        <SelectInput
          value={String(config.columns ?? 2)}
          onChange={(v) =>
            updateConfig<StatGridConfig>(block, onChange, {
              columns: parseInt(v) as 2 | 3 | 4,
            })
          }
          options={[
            { label: "2", value: "2" },
            { label: "3", value: "3" },
            { label: "4", value: "4" },
          ]}
        />
      </Field>
      <div className="space-y-2 mt-2">
        <p className="text-[10px] font-semibold text-muted-foreground uppercase">
          Stats ({stats.length})
        </p>
        {stats.map((stat, i) => (
          <div key={i} className="p-2 bg-background rounded-lg space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-muted-foreground">Stat {i + 1}</span>
              <button
                type="button"
                onClick={() => removeStat(i)}
                className="text-border hover:text-red-400"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <TextInput
              value={stat.key}
              onChange={(v) => updateStat(i, { key: v })}
              placeholder="Key (e.g. target_enrollment)"
            />
            <TextInput
              value={stat.label}
              onChange={(v) => updateStat(i, { label: v })}
              placeholder="Label (e.g. Target Enrollment)"
            />
            <TextInput
              value={stat.icon ?? ""}
              onChange={(v) => updateStat(i, { icon: v || undefined })}
              placeholder="Icon name (e.g. Users)"
            />
            <TextInput
              value={stat.iconColor ?? ""}
              onChange={(v) => updateStat(i, { iconColor: v || undefined })}
              placeholder="Icon color (e.g. text-primary)"
            />
            <TextInput
              value={stat.placeholder ?? ""}
              onChange={(v) => updateStat(i, { placeholder: v || undefined })}
              placeholder="Placeholder"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={addStat}
          className="flex items-center gap-1 text-xs text-primary hover:text-primary"
        >
          <Plus className="w-3 h-3" /> Add Stat
        </button>
      </div>
    </>
  );
};

const ChipGroupEditor = ({
  block,
  onChange,
}: {
  block: PostBlockDefinition;
  onChange: (b: PostBlockDefinition) => void;
}) => {
  const config = block.config as ChipGroupConfig;
  return (
    <>
      <Field label="Group Label">
        <TextInput
          value={config.groupLabel ?? ""}
          onChange={(v) =>
            updateConfig<ChipGroupConfig>(block, onChange, { groupLabel: v })
          }
        />
      </Field>
      <Field label="Icon">
        <IconPickerButton
          showLabel
          value={config.icon}
          onChange={(v) =>
            updateConfig<ChipGroupConfig>(block, onChange, { icon: v })
          }
        />
      </Field>
      <Field label="Background Color">
        <BgColorPickerButton
          value={config.bgColor}
          onChange={(v) =>
            updateConfig<ChipGroupConfig>(block, onChange, { bgColor: v || undefined })
          }
        />
      </Field>
      <Field label="Max Items">
        <NumberInput
          value={config.maxItems}
          onChange={(v) =>
            updateConfig<ChipGroupConfig>(block, onChange, { maxItems: v })
          }
          min={1}
        />
      </Field>
      <Toggle
        checked={config.allowCreate ?? false}
        onChange={(v) =>
          updateConfig<ChipGroupConfig>(block, onChange, { allowCreate: v })
        }
        label="Allow user to create new options"
      />
      <Field label={!(config.allowCreate ?? false) ? <>Preset Options <span className="text-red-500">*</span></> : "Preset Options"}>
        {!(config.allowCreate ?? false) && (
          <p className="text-xs text-amber-600 mb-1">Required — users can only pick from these options.</p>
        )}
        <PresetOptionListEditor
          options={config.presetOptions ?? []}
          onChange={(opts) =>
            updateConfig<ChipGroupConfig>(block, onChange, {
              presetOptions: opts,
            })
          }
        />
      </Field>
    </>
  );
};

const MetricRowEditor = ({
  block,
  onChange,
}: {
  block: PostBlockDefinition;
  onChange: (b: PostBlockDefinition) => void;
}) => {
  const config = block.config as MetricRowConfig;
  const metrics = config.metrics ?? [];

  const updateMetric = (index: number, patch: Partial<MetricDefinition>) => {
    const updated = metrics.map((m, i) =>
      i === index ? { ...m, ...patch } : m
    );
    updateConfig<MetricRowConfig>(block, onChange, { metrics: updated });
  };

  const addMetric = () => {
    const key = `metric_${metrics.length + 1}`;
    updateConfig<MetricRowConfig>(block, onChange, {
      metrics: [...metrics, { key, label: "", placeholder: "" }],
    });
  };

  const removeMetric = (index: number) => {
    updateConfig<MetricRowConfig>(block, onChange, {
      metrics: metrics.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-2">
      <p className="text-[10px] font-semibold text-muted-foreground uppercase">
        Metrics ({metrics.length})
      </p>
      {metrics.map((m, i) => (
        <div key={i} className="p-2 bg-background rounded-lg space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-muted-foreground">Metric {i + 1}</span>
            <button
              type="button"
              onClick={() => removeMetric(i)}
              className="text-border hover:text-red-400"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          <TextInput
            value={m.key}
            onChange={(v) => updateMetric(i, { key: v })}
            placeholder="Key"
          />
          <TextInput
            value={m.label}
            onChange={(v) => updateMetric(i, { label: v })}
            placeholder="Label"
          />
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-muted-foreground shrink-0">Value color</span>
            <ColorPickerButton
              showLabel
              value={m.valueColor}
              onChange={(v) => updateMetric(i, { valueColor: v || undefined })}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-muted-foreground shrink-0">Background</span>
            <BgColorPickerButton
              value={m.bgColor}
              onChange={(v) => updateMetric(i, { bgColor: v || undefined })}
            />
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={addMetric}
        className="flex items-center gap-1 text-xs text-primary hover:text-primary"
      >
        <Plus className="w-3 h-3" /> Add Metric
      </button>
    </div>
  );
};

const DataBoxesEditor = ({
  block,
  onChange,
}: {
  block: PostBlockDefinition;
  onChange: (b: PostBlockDefinition) => void;
}) => {
  const config = block.config as DataBoxesConfig;
  return (
    <>
      <Field label="Columns">
        <SelectInput
          value={String(config.columns ?? 2)}
          onChange={(v) =>
            updateConfig<DataBoxesConfig>(block, onChange, {
              columns: parseInt(v) as 2 | 3 | 4,
            })
          }
          options={[
            { label: "2", value: "2" },
            { label: "3", value: "3" },
            { label: "4", value: "4" },
          ]}
        />
      </Field>
      <Field label="Max Boxes">
        <NumberInput
          value={config.maxBoxes}
          onChange={(v) =>
            updateConfig<DataBoxesConfig>(block, onChange, { maxBoxes: v })
          }
          min={1}
          max={12}
        />
      </Field>
      <Field label="Default Fields Per Box">
        <NumberInput
          value={config.defaultFieldCount}
          onChange={(v) =>
            updateConfig<DataBoxesConfig>(block, onChange, {
              defaultFieldCount: v,
            })
          }
          min={1}
          max={10}
        />
      </Field>
      <Field label="Default Field Labels">
        <PresetOptionListEditor
          options={config.defaultFieldLabels ?? []}
          onChange={(opts) =>
            updateConfig<DataBoxesConfig>(block, onChange, {
              defaultFieldLabels: opts,
            })
          }
          placeholder="Add field label"
        />
      </Field>

      <Field label="Box Header Icon">
        <div className="flex items-center gap-1.5">
          <div className="flex-1 min-w-0">
            <IconPickerButton
              showLabel
              value={config.boxIcon}
              onChange={(v) =>
                updateConfig<DataBoxesConfig>(block, onChange, { boxIcon: v })
              }
            />
          </div>
          <ColorPickerButton
            showLabel
            value={config.boxIconColor}
            onChange={(v) =>
              updateConfig<DataBoxesConfig>(block, onChange, { boxIconColor: v || undefined })
            }
          />
        </div>
      </Field>
      <Field label="Background">
        <BgColorPickerButton
          value={config.bgColor}
          onChange={(v) =>
            updateConfig<DataBoxesConfig>(block, onChange, { bgColor: v || undefined })
          }
        />
      </Field>
    </>
  );
};

const CalloutEditor = ({
  block,
  onChange,
}: {
  block: PostBlockDefinition;
  onChange: (b: PostBlockDefinition) => void;
}) => {
  const config = block.config as CalloutConfig;
  return (
    <>
      <Field label="Callout Label">
        <TextInput
          value={config.calloutLabel ?? ""}
          onChange={(v) =>
            updateConfig<CalloutConfig>(block, onChange, { calloutLabel: v })
          }
          placeholder="e.g. Key Takeaway"
        />
      </Field>
      <Field label="Background Color">
        <TextInput
          value={config.bgColor ?? ""}
          onChange={(v) =>
            updateConfig<CalloutConfig>(block, onChange, {
              bgColor: v || undefined,
            })
          }
          placeholder="e.g. bg-amber-50"
        />
      </Field>
      <Field label="Border Color">
        <TextInput
          value={config.borderColor ?? ""}
          onChange={(v) =>
            updateConfig<CalloutConfig>(block, onChange, {
              borderColor: v || undefined,
            })
          }
          placeholder="e.g. border-amber-200"
        />
      </Field>
      <Field label="Label Color">
        <TextInput
          value={config.labelColor ?? ""}
          onChange={(v) =>
            updateConfig<CalloutConfig>(block, onChange, {
              labelColor: v || undefined,
            })
          }
          placeholder="e.g. text-amber-700"
        />
      </Field>
      <Field label="Placeholder">
        <TextInput
          value={config.placeholder ?? ""}
          onChange={(v) =>
            updateConfig<CalloutConfig>(block, onChange, { placeholder: v })
          }
        />
      </Field>
    </>
  );
};

const CtaButtonEditor = ({
  block,
  onChange,
}: {
  block: PostBlockDefinition;
  onChange: (b: PostBlockDefinition) => void;
}) => {
  const config = block.config as CtaButtonConfig;
  return (
    <>
      <Field label="Button Label">
        <TextInput
          value={config.buttonLabel ?? ""}
          onChange={(v) =>
            updateConfig<CtaButtonConfig>(block, onChange, { buttonLabel: v })
          }
          placeholder="e.g. Easy Apply"
        />
      </Field>
      <Field label="Variant">
        <SelectInput
          value={config.variant ?? "primary"}
          onChange={(v) =>
            updateConfig<CtaButtonConfig>(block, onChange, {
              variant: v as "primary" | "secondary",
            })
          }
          options={[
            { label: "Primary", value: "primary" },
            { label: "Secondary", value: "secondary" },
          ]}
        />
      </Field>
      <Field label="Action Type">
        <SelectInput
          value={config.actionType ?? "callback"}
          onChange={(v) =>
            updateConfig<CtaButtonConfig>(block, onChange, {
              actionType: v as "link" | "callback",
            })
          }
          options={[
            { label: "Callback", value: "callback" },
            { label: "Link", value: "link" },
          ]}
        />
      </Field>
      <Field label="Icon">
        <SelectInput
          value={config.icon ?? ""}
          onChange={(v) =>
            updateConfig<CtaButtonConfig>(block, onChange, {
              icon: v || undefined,
            })
          }
          options={[
            { label: "— None —", value: "" },
            ...Object.keys(ICON_MAP).map((ic) => ({ label: ic, value: ic })),
          ]}
        />
      </Field>
      <Field label="Width">
        <SelectInput
          value={config.width ?? "full"}
          onChange={(v) =>
            updateConfig<CtaButtonConfig>(block, onChange, {
              width: v as CtaButtonConfig["width"],
            })
          }
          options={[
            { label: "Full width", value: "full" },
            { label: "Half width", value: "half" },
            { label: "Auto (fit content)", value: "auto" },
          ]}
        />
      </Field>
      {(config.width === "half" || config.width === "auto") && (
        <Field label="Alignment">
          <SelectInput
            value={config.align ?? "center"}
            onChange={(v) =>
              updateConfig<CtaButtonConfig>(block, onChange, {
                align: v as CtaButtonConfig["align"],
              })
            }
            options={[
              { label: "Left", value: "left" },
              { label: "Center", value: "center" },
              { label: "Right", value: "right" },
            ]}
          />
        </Field>
      )}
    </>
  );
};

const AuthorLineEditor = ({
  block,
  onChange,
}: {
  block: PostBlockDefinition;
  onChange: (b: PostBlockDefinition) => void;
}) => {
  const config = block.config as AuthorLineConfig;
  return (
    <Field label="Placeholder">
      <TextInput
        value={config.placeholder ?? ""}
        onChange={(v) =>
          updateConfig<AuthorLineConfig>(block, onChange, { placeholder: v })
        }
        placeholder="e.g. Dr. Jane Smith et al."
      />
    </Field>
  );
};

const CtaSectionEditor = ({
  block,
  onChange,
}: {
  block: PostBlockDefinition;
  onChange: (b: PostBlockDefinition) => void;
}) => {
  const config = block.config as CtaSectionConfig;
  return (
    <>
      <Field label="Message Placeholder">
        <TextInput
          value={config.textPlaceholder ?? ""}
          onChange={(v) =>
            updateConfig<CtaSectionConfig>(block, onChange, { textPlaceholder: v })
          }
          placeholder="e.g. Ready to connect? Let's talk."
        />
      </Field>
      <Field label="Default Button Label">
        <TextInput
          value={config.buttonLabel ?? ""}
          onChange={(v) =>
            updateConfig<CtaSectionConfig>(block, onChange, { buttonLabel: v })
          }
          placeholder="e.g. Connect with Us"
        />
      </Field>
      <Field label="Button Icon">
        <IconPickerButton
          showLabel
          value={config.buttonIcon}
          onChange={(v) =>
            updateConfig<CtaSectionConfig>(block, onChange, { buttonIcon: v })
          }
        />
      </Field>
      <Field label="Button Variant">
        <SelectInput
          value={config.variant ?? "primary"}
          onChange={(v) =>
            updateConfig<CtaSectionConfig>(block, onChange, {
              variant: v as "primary" | "secondary",
            })
          }
          options={[
            { label: "Primary (filled)", value: "primary" },
            { label: "Secondary (outline)", value: "secondary" },
          ]}
        />
      </Field>
      <Field label="Action Type">
        <SelectInput
          value={config.actionType ?? "callback"}
          onChange={(v) =>
            updateConfig<CtaSectionConfig>(block, onChange, {
              actionType: v as "link" | "callback",
            })
          }
          options={[
            { label: "Callback", value: "callback" },
            { label: "Link", value: "link" },
          ]}
        />
      </Field>
      <Field label="Background Color">
        <BgColorPickerButton
          value={config.bgColor}
          onChange={(v) =>
            updateConfig<CtaSectionConfig>(block, onChange, { bgColor: v || undefined })
          }
        />
      </Field>
      <Field label="Text Alignment">
        <SelectInput
          value={config.textAlign ?? "center"}
          onChange={(v) =>
            updateConfig<CtaSectionConfig>(block, onChange, {
              textAlign: v as "left" | "center" | "right",
            })
          }
          options={[
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
            { label: "Right", value: "right" },
          ]}
        />
      </Field>
    </>
  );
};

// ── Config editor registry ──────────────────────────────────────────────────

const CONFIG_EDITORS: Record<
  PostBlockType,
  React.FC<{ block: PostBlockDefinition; onChange: (b: PostBlockDefinition) => void }>
> = {
  tag_chips: TagChipsEditor,
  heading: HeadingEditor,
  subheading: SubheadingEditor,
  labeled_text: LabeledTextEditor,
  rich_text: RichTextEditor_,
  stat_grid: StatGridEditor,
  chip_group: ChipGroupEditor,
  metric_row: MetricRowEditor,
  data_boxes: DataBoxesEditor,
  callout: CalloutEditor,
  cta_button: CtaButtonEditor,
  cta_section: CtaSectionEditor,
  divider: () => (
    <p className="text-xs text-muted-foreground italic">
      No configuration needed for dividers.
    </p>
  ),
  author_line: AuthorLineEditor,
};

// ── Main component ──────────────────────────────────────────────────────────

const BlockPropertyEditor = ({ block, onChange }: BlockPropertyEditorProps) => {
  const ConfigEditor = CONFIG_EDITORS[block.type];

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        Block Properties
      </p>

      {/* Common fields */}
      <Field label="Label">
        <TextInput
          value={block.label}
          onChange={(v) => onChange({ ...block, label: v })}
          placeholder="Block label"
        />
      </Field>

      {block.type !== "divider" && (
        <Toggle
          checked={block.required}
          onChange={(v) => onChange({ ...block, required: v })}
          label="Required"
        />
      )}

      {/* Divider */}
      <hr className="border-border" />

      {/* Type-specific config */}
      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
        {block.type.replace(/_/g, " ")} Config
      </p>
      {ConfigEditor && <ConfigEditor block={block} onChange={onChange} />}
    </div>
  );
};

export default BlockPropertyEditor;
