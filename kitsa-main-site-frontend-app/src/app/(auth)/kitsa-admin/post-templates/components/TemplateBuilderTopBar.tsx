"use client";

import { ArrowLeft, Save, Eye, EyeOff } from "lucide-react";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";

interface TemplateBuilderTopBarProps {
  isNew: boolean;
  name: string;
  saving: boolean;
  showPreview: boolean;
  onBack: () => void;
  onTogglePreview: () => void;
  onSave: () => void;
}

export default function TemplateBuilderTopBar({
  isNew,
  name,
  saving,
  showPreview,
  onBack,
  onTogglePreview,
  onSave,
}: TemplateBuilderTopBarProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-muted-foreground hover:bg-muted"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h2 className="text-base font-semibold text-foreground">
          {isNew ? "New Template" : `Edit: ${name}`}
        </h2>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="tertiary"
          title={showPreview ? "Hide Preview" : "Show Preview"}
          size="small"
          startIcon={
            showPreview ? (
              <EyeOff className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )
          }
          onClick={onTogglePreview}
        />
        <Button
          variant="secondary"
          title={saving ? "Saving..." : "Save Template"}
          size="small"
          startIcon={
            saving ? (
              <Spin size="small" color="white" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )
          }
          onClick={onSave}
          disabled={saving}
          className="min-w-[135px]"
        />
      </div>
    </div>
  );
}
