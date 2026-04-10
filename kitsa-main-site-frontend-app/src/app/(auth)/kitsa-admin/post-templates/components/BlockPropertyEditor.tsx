"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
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
  AuthorLineConfig,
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
  label: string;
  children: React.ReactNode;
}) => (
  <label className="block text-xs text-gray-600 mb-2">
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
    className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-blue-400"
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
    className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-blue-400"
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
    className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-blue-400 bg-white"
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
  <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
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
          className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-blue-400"
        />
        <button
          type="button"
          onClick={addTag}
          className="px-2 py-1.5 text-xs bg-blue-50 text-blue-500 rounded-lg hover:bg-blue-100"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {tags.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[10px]"
            >
              {t}
              <button
                type="button"
                onClick={() => onChange(tags.filter((x) => x !== t))}
                className="text-gray-400 hover:text-red-400"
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
      <Field label="Preset Options">
        <TagListEditor
          tags={config.presetOptions ?? []}
          onChange={(tags) =>
            updateConfig<TagChipsConfig>(block, onChange, {
              presetOptions: tags,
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
        <p className="text-[10px] font-semibold text-gray-500 uppercase">
          Stats ({stats.length})
        </p>
        {stats.map((stat, i) => (
          <div key={i} className="p-2 bg-gray-50 rounded-lg space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-gray-400">Stat {i + 1}</span>
              <button
                type="button"
                onClick={() => removeStat(i)}
                className="text-gray-300 hover:text-red-400"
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
              placeholder="Icon color (e.g. text-blue-500)"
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
          className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-600"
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
        <TextInput
          value={config.icon ?? ""}
          onChange={(v) =>
            updateConfig<ChipGroupConfig>(block, onChange, {
              icon: v || undefined,
            })
          }
          placeholder="Lucide icon name"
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
      <Field label="Preset Options">
        <TagListEditor
          tags={config.presetOptions ?? []}
          onChange={(tags) =>
            updateConfig<ChipGroupConfig>(block, onChange, {
              presetOptions: tags,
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
      <p className="text-[10px] font-semibold text-gray-500 uppercase">
        Metrics ({metrics.length})
      </p>
      {metrics.map((m, i) => (
        <div key={i} className="p-2 bg-gray-50 rounded-lg space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-gray-400">Metric {i + 1}</span>
            <button
              type="button"
              onClick={() => removeMetric(i)}
              className="text-gray-300 hover:text-red-400"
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
          <TextInput
            value={m.valueColor ?? ""}
            onChange={(v) => updateMetric(i, { valueColor: v || undefined })}
            placeholder="Value color (e.g. text-green-600)"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={addMetric}
        className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-600"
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
        <TagListEditor
          tags={config.defaultFieldLabels ?? []}
          onChange={(tags) =>
            updateConfig<DataBoxesConfig>(block, onChange, {
              defaultFieldLabels: tags,
            })
          }
          placeholder="Add field label"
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
  divider: () => (
    <p className="text-xs text-gray-400 italic">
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
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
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

      <Toggle
        checked={block.required}
        onChange={(v) => onChange({ ...block, required: v })}
        label="Required"
      />

      {/* Divider */}
      <hr className="border-gray-100" />

      {/* Type-specific config */}
      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
        {block.type.replace(/_/g, " ")} Config
      </p>
      {ConfigEditor && <ConfigEditor block={block} onChange={onChange} />}
    </div>
  );
};

export default BlockPropertyEditor;
