import React, { useState, useRef, useEffect, useMemo } from "react";
import { twMerge } from "tailwind-merge";
import {
  EditOutlined,
  CloseCircleOutlined,
  SaveOutlined,
} from "@ant-design/icons";

import Spin from "@/components/ui/Spin";
import Button from "@/components/ui/Button";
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
      showErrorToast(err?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    console.log("initialTags", initialTags);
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
      className="flex items-center gap-2"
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
          />
          <div className="group relative">
            <Button
              variant="tertiary"
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                handleCancel();
              }}
              title=""
              endIcon={
                <CloseCircleOutlined
                  style={{ fontSize: "16px", color: "#1890ff" }}
                />
              }
              noGap
              disabled={saving}
              className="border-none px-[0px]"
            />
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
              Cancel
            </div>
          </div>
          <div className="group relative">
            <Button
              variant="primary"
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                handleSave();
              }}
              title=""
              endIcon={
                saving ? (
                  <Spin size="small" />
                ) : (
                  <SaveOutlined
                    style={{ fontSize: "16px", color: "#22c55e" }}
                  />
                )
              }
              disabled={saving}
              noGap
              className="border-none px-[0px]"
            />
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
              {saveTooltip}
            </div>
          </div>
        </>
      ) : (
        <>
          {tags.length > 0 ? (
            <ChipItems
              items={tags.map((t: any) => t.value)}
              maxVisible={maxVisible}
              chipColor="tag"
              size="small"
            />
          ) : !readonly ? (
            <CreatableAutocomplete
              isMulti
              value={[]}
              onChange={() => {}}
              options={tagOptions.map((t: any) => ({ label: t, value: t }))}
              className={autocompleteClasses}
              placeholder=""
              fullWidth={true}
              {...({ isDisabled: true } as any)}
            />
          ) : null}
          {!readonly && (
            <div className="group relative">
              <Button
                variant="primary"
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  setEdit(true);
                }}
                title=""
                endIcon={
                  <EditOutlined
                    style={{ fontSize: "16px", color: "#1890ff" }}
                  />
                }
                noGap
                className="border-none px-[0px]"
              />
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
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
