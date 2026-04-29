"use client";

import { Pencil } from "lucide-react";
import Select from "@/components/ui/Select";
import { getIcon } from "@/utils/icon-map";
import type { PostTemplate } from "@/types/post-template";

interface TemplateTypeSelectorProps {
  templates: PostTemplate[];
  selectedId: string | null; // null = "general"; value = template_uq_id
  onSelect: (id: string | null, template: PostTemplate | null) => void;
  disabled?: boolean;
  isLoading?: boolean;
}

type TemplateOption = {
  value: string; // "" = general, else template_uq_id
  label: string;
  template: PostTemplate | null;
};

export default function TemplateTypeSelector({
  templates,
  selectedId,
  onSelect,
  disabled,
  isLoading,
}: TemplateTypeSelectorProps) {
  const visibleTemplates = templates.filter((t) => t.is_public ?? t.is_active);

  const generalOption: TemplateOption = {
    value: "",
    label: "General Post",
    template: null,
  };

  const options: TemplateOption[] = [
    generalOption,
    ...visibleTemplates.map((tmpl) => ({
      value: tmpl.template_uq_id,
      label: tmpl.name,
      template: tmpl,
    })),
  ];

  const selectedOption =
    options.find((o) => o.value === (selectedId ?? "")) ?? generalOption;

  const handleChange = (selected: any) => {
    if (!selected || selected.value === "") {
      onSelect(null, null);
    } else {
      const tmpl = visibleTemplates.find((t) => t.template_uq_id === selected.value) ?? null;
      onSelect(selected.value, tmpl);
    }
  };

  const formatOptionLabel = (option: unknown) => {
    const o = option as TemplateOption;
    const Icon = o.template ? (getIcon(o.template.icon) ?? Pencil) : Pencil;
    return (
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 shrink-0 text-primary" />
        <span>{o.label}</span>
        {o.template?.description && (
          <span className="text-xs text-muted-foreground truncate">
            — {o.template.description}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
        Post type
      </label>
      <Select
        options={options}
        value={selectedOption}
        onChange={handleChange}
        isDisabled={disabled}
        isLoading={isLoading}
        isSearchable={false}
        formatOptionLabel={formatOptionLabel}
      />
    </div>
  );
}
