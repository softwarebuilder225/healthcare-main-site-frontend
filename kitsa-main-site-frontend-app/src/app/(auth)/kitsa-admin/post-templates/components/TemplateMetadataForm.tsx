"use client";

import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import ICON_MAP from "@/utils/icon-map";

const ICON_OPTIONS = Object.keys(ICON_MAP);

interface TemplateMetadataFormProps {
  name: string;
  description: string;
  icon: string;
  isPublic: boolean;
  onNameChange: (v: string) => void;
  onDescriptionChange: (v: string) => void;
  onIconChange: (v: string) => void;
  onIsPublicChange: (v: boolean) => void;
}

export default function TemplateMetadataForm({
  name,
  description,
  icon,
  isPublic,
  onNameChange,
  onDescriptionChange,
  onIconChange,
  onIsPublicChange,
}: TemplateMetadataFormProps) {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-background rounded-xl">
        <TextField
          label="Name"
          required
          fullWidth
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="e.g. Trial Announcement"
        />
        <div>
          <label className="block text-sm font-medium text-foreground mb-1 h-6">Icon</label>
          <Select
            options={ICON_OPTIONS.map((ic) => ({ value: ic, label: ic }))}
            value={icon ? { value: icon, label: icon } : null}
            placeholder="Select an icon"
            onChange={(selected: any) => onIconChange(selected?.value ?? "")}
            formatOptionLabel={(option: any) => {
              const IconComp = ICON_MAP[option.value];
              return (
                <div className="flex items-center gap-2">
                  {IconComp && <IconComp className="w-4 h-4 shrink-0" />}
                  <span>{option.label}</span>
                </div>
              );
            }}
          />
        </div>
        <TextField
          label="Description"
          fullWidth
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Short description"
        />
      </div>

      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => onIsPublicChange(e.target.checked)}
            className="accent-blue-500"
          />
          Public
          <span className="text-muted-foreground">(visible in post creation)</span>
        </label>
      </div>
    </>
  );
}
