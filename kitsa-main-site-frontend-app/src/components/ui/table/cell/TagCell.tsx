import React, { useState, useRef, useEffect, useMemo } from "react";
import { twMerge } from "tailwind-merge";
import {
  CloseCircleOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import { Pencil } from "lucide-react";

import Spin from "@/components/ui/Spin";
import ChipItems from "@/components/ui/ChipItems";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

interface EditableTagCellProps {
  readonly?: false;
  row: any;
  api: (payload: any) => Promise<any>;
  buildPayload: (row: any, tags: string[]) => any;
  tagOptions?: string[];
  onSave?: (tags: string[]) => void;
  value: string[];
  maxVisible?: number;
  className?: string;
  editTooltip?: string;
  saveTooltip?: string;
}

interface ReadOnlyTagCellProps {
  readonly: true;
  row: any;
  api?: (payload: any) => Promise<any>;
  buildPayload?: (row: any, tags: string[]) => any;
  tagOptions?: string[];
  onSave?: (tags: string[]) => void;
  value: string[];
  maxVisible?: number;
  className?: string;
  editTooltip?: string;
  saveTooltip?: string;
}

type TagCellProps = EditableTagCellProps | ReadOnlyTagCellProps;

const TagCell: React.FC<TagCellProps> = ({
  row,
  api,
  buildPayload,
  tagOptions = [],
  onSave,
  value,
  readonly = false,
  maxVisible = 2,
  className = "",
  editTooltip = "Edit Tags",
  saveTooltip = "Save Tags",
}) => {
  const initialTags = useMemo(
    () =>
      value.map((t: any) => ({
        label: t,
        value: t,
      })),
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

  const handleSave = async (updatedTags?: any[]) => {
    if (readonly || !api || !buildPayload) return;

    setSaving(true);
    try {
      // If there's input text, add it as a tag before saving
      let finalTags = updatedTags || [...tags];
      if (inputValue.trim()) {
        const newTag = { label: inputValue.trim(), value: inputValue.trim() };
        finalTags = [...finalTags, newTag];
        setTags(finalTags);
        setInputValue(""); // Clear the input
      }

      const payload = buildPayload(
        row,
        finalTags.map((t: any) => t.value)
      );
      const response = await api(payload);
      setEdit(false);
      onSave && onSave(finalTags.map((t: any) => t.value));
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
        // Add the current input as a new tag
        const newTag = { label: inputValue.trim(), value: inputValue.trim() };
        const updatedTags = [...tags, newTag];
        setTags(updatedTags);
        setInputValue(""); // Clear the input
      }

      // Always save when Enter is pressed (whether adding new tag or just saving existing changes)
      setTimeout(() => {
        handleSave();
      }, 50);
    }
  };

  const handleInputChange = (newInputValue: string) => {
    setInputValue(newInputValue);
  };

  const baseStyles = "min-w-[120px] w-full";

  const autocompleteClasses = twMerge(baseStyles, className);

  return (
    <div
      className="group flex items-center gap-2"
      onClick={(e) => {
        e.stopPropagation();
      }}
    >
      {!readonly && edit ? (
        <>
          <CreatableAutocomplete
            isMulti
            value={tags}
            onChange={(newValue: any) => setTags(newValue || [])}
            options={tagOptions.map((t: any) => ({ label: t, value: t }))}
            className={autocompleteClasses}
            placeholder=""
            ref={inputRef}
            onKeyDown={handleKeyDown}
            onInputChange={handleInputChange}
            inputValue={inputValue}
            fullWidth={true}
            controlMinHeight='36px'
          />
          <div className="group/cancel relative">
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); handleCancel(); }}
              disabled={saving}
              className="flex items-center justify-center h-6 w-6 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-40"
              aria-label="Cancel"
            >
              <CloseCircleOutlined style={{ fontSize: "13px" }} />
            </button>
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 text-xs text-background bg-foreground rounded opacity-0 group-hover/cancel:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
              Cancel
            </div>
          </div>
          <div className="group/save relative">
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); handleSave(); }}
              disabled={saving}
              className="flex items-center justify-center h-6 w-6 rounded-md text-muted-foreground hover:text-success hover:bg-success/10 transition-colors disabled:opacity-40"
              aria-label="Save"
            >
              {saving ? <Spin size="small" /> : <SaveOutlined style={{ fontSize: "13px" }} />}
            </button>
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 text-xs text-background bg-foreground rounded opacity-0 group-hover/save:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
              {saveTooltip}
            </div>
          </div>
        </>
      ) : (
        <>
          <CreatableAutocomplete
            isMulti
            value={tags}
            onChange={() => { }}
            options={tagOptions.map((t: any) => ({ label: t, value: t }))}
            className={autocompleteClasses}
            placeholder=""
            fullWidth={true}
            backgroundColor="#f3f4f6"
            controlMinHeight='36px'
            {...({ isDisabled: true } as any)}
          />
          {!readonly && (
            <div className="group/editbtn relative flex-shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setEdit(true);
                }}
                className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                aria-label={editTooltip}
                data-edit-trigger="true"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 text-xs text-background bg-foreground rounded opacity-0 group-hover/editbtn:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                {editTooltip}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TagCell;
