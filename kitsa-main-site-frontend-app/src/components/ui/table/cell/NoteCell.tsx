import React, { useState, useRef, useEffect } from "react";
import {
  EditOutlined,
  CloseCircleOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import { Tooltip } from "antd";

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
  const textFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setNotes(initialData);
  }, [initialData]);

  const handleSave = async () => {
    if (readonly || !buildPayload) return;

    setSaving(true);
    try {
      await api(buildPayload(row, notes));
      setEdit(false);
      onSave?.(notes);
      showSuccessToast("Successfully saved notes");
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to save notes");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setNotes(initialData);
    setEdit(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    }
  };

  return (
    <div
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
            onChange={(e) => setNotes(e.target.value)}
            onKeyPress={handleKeyPress}
            fullWidth
          />
          <Tooltip title="Cancel">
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
          </Tooltip>
          <Tooltip title="Save Notes">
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
                  <SaveOutlined style={{ fontSize: "16px", color: "#22c55e" }} />
                )
              }
              disabled={saving}
              noGap
              className="border-none px-[0px]"
            />
          </Tooltip>
        </>
      ) : (
        <>
          <TextField readOnly={readonly} value={notes} disabled fullWidth />
          {!readonly && (
            <Tooltip title={editTooltip}>
              <Button
                variant="primary"
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  setEdit(true);
                }}
                title=""
                endIcon={
                  <EditOutlined style={{ fontSize: "16px", color: "#1890ff" }} />
                }
                noGap
                className="border-none px-[0px]"
              />
            </Tooltip>
          )}
        </>
      )}
    </div>
  );
}
