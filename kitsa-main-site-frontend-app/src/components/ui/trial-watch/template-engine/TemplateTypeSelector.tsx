"use client";

import { Pencil } from "lucide-react";
import Select from "@/components/ui/Select";
import { getIcon } from "@/utils/icon-map";
import type { PostTemplate } from "@/types/post-template";

interface TemplateTypeSelectorProps {
  templates: PostTemplate[];
  selectedSlug: string | null; // null = "general"
  onSelect: (slug: string | null, template: PostTemplate | null) => void;
  disabled?: boolean;
}

type TemplateOption = {
  value: string; // "" = general
  label: string;
  template: PostTemplate | null;
};

export default function TemplateTypeSelector({
  templates,
  selectedSlug,
  onSelect,
  disabled,
}: TemplateTypeSelectorProps) {
  const activeTemplates = templates.filter((t) => t.is_active);

  const generalOption: TemplateOption = {
    value: "",
    label: "General Post",
    template: null,
  };

  const options: TemplateOption[] = [
    generalOption,
    ...activeTemplates.map((tmpl) => ({
      value: tmpl.slug,
      label: tmpl.name,
      template: tmpl,
    })),
  ];

  const selectedOption =
    options.find((o) => o.value === (selectedSlug ?? "")) ?? generalOption;

  const handleChange = (selected: any) => {
    if (!selected || selected.value === "") {
      onSelect(null, null);
    } else {
      const tmpl = activeTemplates.find((t) => t.slug === selected.value) ?? null;
      onSelect(selected.value, tmpl);
    }
  };

  const formatOptionLabel = (option: unknown) => {
    const o = option as TemplateOption;
    const Icon = o.template ? (getIcon(o.template.icon) ?? Pencil) : Pencil;
    return (
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 shrink-0 text-blue-500" />
        <span>{o.label}</span>
        {o.template?.description && (
          <span className="text-xs text-gray-400 truncate">
            — {o.template.description}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
        Post type
      </label>
      <Select
        options={options}
        value={selectedOption}
        onChange={handleChange}
        isDisabled={disabled}
        isSearchable={false}
        formatOptionLabel={formatOptionLabel}
      />
    </div>
  );
}
