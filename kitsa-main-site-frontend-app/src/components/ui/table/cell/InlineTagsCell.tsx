"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";
import { CloseCircleOutlined, SaveOutlined } from "@ant-design/icons";
import { Pencil, Plus } from "lucide-react";

import Spin from "@/components/ui/Spin";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import { showSuccessToast } from "@/components/ui/Toast";

interface InlineTagsCellProps {
  row: any;
  value: string[];
  api: (payload: any) => Promise<any>;
  buildPayload: (row: any, tags: string[]) => any;
  onSave?: (tags: string[]) => void;
  tagOptions?: string[];
  /** Label shown in the dashed empty-state button, e.g. "Add group" or "Add tag" */
  addLabel: string;
  editTooltip?: string;
  saveTooltip?: string;
  className?: string;
  readonly?: boolean;
}

const InlineTagsCell: React.FC<InlineTagsCellProps> = ({
  row,
  value,
  api,
  buildPayload,
  onSave,
  tagOptions = [],
  addLabel,
  editTooltip = "Edit",
  saveTooltip = "Save",
  className = "",
  readonly = false,
}) => {
  const initialTags = useMemo(
    () => value.map((t) => ({ label: t, value: t })),
    [value]
  );

  const [edit, setEdit] = useState(false);
  const [tags, setTags] = useState(initialTags);
  const [saving, setSaving] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    setTags(initialTags);
  }, [initialTags]);

  const handleSave = async (updatedTags?: { label: string; value: string }[]) => {
    if (readonly) return;
    setSaving(true);
    try {
      let finalTags = updatedTags || [...tags];
      if (inputValue.trim()) {
        const newTag = { label: inputValue.trim(), value: inputValue.trim() };
        finalTags = [...finalTags, newTag];
        setTags(finalTags);
        setInputValue("");
      }
      const payload = buildPayload(row, finalTags.map((t) => t.value));
      const response = await api(payload);
      setEdit(false);
      onSave?.(finalTags.map((t) => t.value));
      showSuccessToast(response?.message || "Successfully saved");
    } catch (err: any) {
      console.error(err?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setTags(initialTags);
    setInputValue("");
    setEdit(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      if (inputValue.trim()) {
        const newTag = { label: inputValue.trim(), value: inputValue.trim() };
        setTags([...tags, newTag]);
        setInputValue("");
      }
      setTimeout(() => handleSave(), 50);
    }
  };

  const stop = (e: React.MouseEvent) => e.stopPropagation();

  if (edit && !readonly) {
    return (
      <div className="flex items-center gap-0.5" onClick={stop}>
        <div className={twMerge("min-w-0 flex-1", className)}>
          <CreatableAutocomplete
            isMulti
            value={tags}
            onChange={(next: any) => setTags(next || [])}
            options={tagOptions.map((t) => ({ label: t, value: t }))}
            placeholder=""
            ref={inputRef}
            onKeyDown={handleKeyDown}
            onInputChange={(v: string) => setInputValue(v)}
            inputValue={inputValue}
            fullWidth
            controlMinHeight="32px"
          />
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleCancel();
          }}
          disabled={saving}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
          aria-label="Cancel"
        >
          <CloseCircleOutlined style={{ fontSize: 13 }} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSave();
          }}
          disabled={saving}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-success/10 hover:text-success disabled:opacity-40"
          aria-label={saveTooltip}
        >
          {saving ? <Spin size="small" /> : <SaveOutlined style={{ fontSize: 13 }} />}
        </button>
      </div>
    );
  }

  const hasTags = tags.length > 0;

  return (
    <div className="flex items-center gap-2" onClick={stop}>
      <div className="min-w-0 flex-1">
        {hasTags ? (
          <div className="flex flex-wrap gap-1">
            {tags.map((t) => (
              <span
                key={t.value}
                className="inline-flex items-center rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-foreground/80"
              >
                {t.label}
              </span>
            ))}
          </div>
        ) : (
          !readonly && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setEdit(true);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-dashed border-border px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground/80 transition-colors hover:border-primary/60 hover:bg-primary/5 hover:text-primary"
            >
              <Plus className="h-3 w-3" />
              {addLabel}
            </button>
          )
        )}
      </div>
      {!readonly && hasTags && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setEdit(true);
          }}
          className="rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-primary/10 hover:text-primary group-hover/row:opacity-100"
          aria-label={editTooltip}
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};

export default InlineTagsCell;
