import React, { useState, useRef, useEffect } from "react";
import {
  EditOutlined,
  CloseCircleOutlined,
  SaveOutlined,
} from "@ant-design/icons";

import TextField from "@/components/ui/TextField";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

type NoteCellProps = {
  row: any;
  value?: string;
  api: any;
  buildPayload: (row: any, notes: string) => any;
  onSave?: (notes: string) => void;
};

export default function NoteCell({
  row,
  value,
  api,
  buildPayload,
  onSave,
}: NoteCellProps) {
  const initialData = value ?? row.notes ?? "";
  const [edit, setEdit] = useState(false);
  const [notes, setNotes] = useState(initialData);
  const [saving, setSaving] = useState(false);
  const textFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setNotes(initialData);
  }, [initialData]);

  const handleSave = async () => {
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

  return (
    <div className="flex items-center gap-2">
      {edit ? (
        <>
          <TextField
            ref={textFieldRef}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            fullWidth
          />
          <Button
            variant="tertiary"
            size="small"
            onClick={handleCancel}
            title=""
            endIcon={
              <CloseCircleOutlined
                style={{ fontSize: "16px", color: "#212121" }}
              />
            }
            noGap
            className="border-none px-[0px]"
          />
          <Button
            variant="primary"
            size="small"
            onClick={handleSave}
            title=""
            endIcon={
              saving ? (
                <Spin size="small" />
              ) : (
                <SaveOutlined style={{ fontSize: "16px", color: "#212121" }} />
              )
            }
            disabled={saving}
            noGap
            className="border-none px-[0px]"
          />
        </>
      ) : (
        <>
          <TextField value={notes} disabled fullWidth />
          <Button
            variant="primary"
            size="small"
            onClick={() => setEdit(true)}
            title=""
            endIcon={
              <EditOutlined style={{ fontSize: "16px", color: "#212121" }} />
            }
            noGap
            className="border-none px-[0px]"
          />
        </>
      )}
    </div>
  );
}
