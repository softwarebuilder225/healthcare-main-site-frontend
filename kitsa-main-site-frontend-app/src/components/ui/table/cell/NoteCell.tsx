import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  EditOutlined,
  CloseCircleOutlined,
  SaveOutlined,
} from "@ant-design/icons";

import TextField from "@/components/ui/TextField";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

interface ReadonlyNoteCellProps {
  readonly: true;
  row: any;
  value?: string;
  api?: any;
  buildPayload?: (row: any, notes: string) => any;
  onSave?: (notes: string) => void;
  editTooltip?: string;
}

interface EditableNoteCellProps {
  readonly?: false;
  row: any;
  value?: string;
  api: any;
  buildPayload: (row: any, notes: string) => any;
  onSave?: (notes: string) => void;
  editTooltip?: string;
}

export default function NoteCell({
  readonly,
  row,
  value,
  api,
  buildPayload,
  onSave,
  editTooltip = "Edit Notes",
}: ReadonlyNoteCellProps | EditableNoteCellProps) {
  const initialData = value ?? row.notes ?? "";
  const [edit, setEdit] = useState(false);
  const [notes, setNotes] = useState(initialData);
  const [saving, setSaving] = useState(false);
  const textFieldRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNotes(initialData);
  }, [initialData]);

  // Auto-resize textarea based on content
  const autoResize = useCallback(() => {
    const textarea = textFieldRef.current;
    if (!textarea) return;

    // Reset height to auto to get the correct scrollHeight
    textarea.style.height = "auto";

    // Calculate new height based on scrollHeight
    const scrollHeight = textarea.scrollHeight;
    const minHeight = 40; // Minimum height for 1 row
    const maxHeight = edit ? 400 : 200; // Max height: 400px when editing, 200px when displaying

    // Set the height, clamping between min and max
    const newHeight = Math.max(minHeight, Math.min(scrollHeight, maxHeight));
    textarea.style.height = `${newHeight}px`;
    textarea.style.overflowY = scrollHeight > maxHeight ? "auto" : "hidden";
  }, [edit]);

  // Auto-resize when notes change or edit mode changes
  useEffect(() => {
    autoResize();
  }, [notes, autoResize]);

  // Auto-resize when component mounts or when entering edit mode
  useEffect(() => {
    // Small delay to ensure textarea is rendered
    setTimeout(autoResize, 0);
  }, [edit, autoResize]);

  const handleSave = async () => {
    if (readonly || !buildPayload) return;

    setSaving(true);
    try {
      await api(buildPayload(row, notes));
      setEdit(false);
      onSave?.(notes);
      showSuccessToast("Successfully saved notes");
    } catch (err: any) {
      console.error(err?.message || "Failed to save notes");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setNotes(initialData);
    setEdit(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Save on Enter (without Shift), allow Shift+Enter for new lines
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    }
  };

  return (
    <div
      ref={containerRef}
      className="flex items-center gap-2"
      onClick={(e) => {
        e.stopPropagation();
      }}
    >
      {edit ? (
        <>
          <TextField
            ref={textFieldRef}
            value={notes}
            readOnly={readonly}
            onChange={(e) => {
              setNotes(e.target.value);
              // Trigger auto-resize after state update
              setTimeout(autoResize, 0);
            }}
            onKeyDown={handleKeyDown}
            multiple={true}
            rows={1}
            fullWidth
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
              className="border-none px-[0px]"
              disabled={saving}
            />
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-background bg-foreground rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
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
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-background bg-foreground rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
              Save Notes
            </div>
          </div>
        </>
      ) : (
        <>
          <TextField
            ref={textFieldRef}
            readOnly={readonly}
            value={notes}
            disabled
            multiple={true}
            rows={1}
            fullWidth
          />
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
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-background bg-foreground rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                {editTooltip}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
