import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  CloseCircleOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import { Pencil } from "lucide-react";

import TextField from "@/components/ui/TextField";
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
    const minHeight = 36; // Minimum height for 1 row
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
      className="group flex items-center gap-2"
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
              aria-label="Save Notes"
            >
              {saving ? <Spin size="small" /> : <SaveOutlined style={{ fontSize: "13px" }} />}
            </button>
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 text-xs text-background bg-foreground rounded opacity-0 group-hover/save:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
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
            variant="secondary"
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
}
