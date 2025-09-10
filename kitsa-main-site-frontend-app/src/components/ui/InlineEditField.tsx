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

interface InlineEditFieldProps {
  value: string;
  placeholder?: string;
  type?: "text" | "email" | "url" | "tel";
  maxLength?: number;
  onSave: (newValue: string) => Promise<void>;
  disabled?: boolean;
  className?: string;
  label?: string;
}

export default function InlineEditField({
  value,
  placeholder = "",
  type = "text",
  maxLength,
  onSave,
  disabled = false,
  className = "",
  label,
}: InlineEditFieldProps) {
  const [edit, setEdit] = useState(false);
  const [fieldValue, setFieldValue] = useState(value || "");
  const [saving, setSaving] = useState(false);
  const textFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFieldValue(value || "");
  }, [value]);

  const handleSave = async () => {
    if (disabled || saving) return;

    setSaving(true);
    try {
      await onSave(fieldValue);
      setEdit(false);
      showSuccessToast("Successfully updated");
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFieldValue(value || "");
    setEdit(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    }
    if (e.key === "Escape") {
      handleCancel();
    }
  };

  // Focus the input when entering edit mode
  useEffect(() => {
    if (edit && textFieldRef.current) {
      textFieldRef.current.focus();
    }
  }, [edit]);

  return (
    <div
      className={`flex items-center gap-1 ${className}`}
      onClick={(e) => {
        e.stopPropagation();
      }}
    >
      {edit ? (
        <>
          <TextField
            ref={textFieldRef}
            value={fieldValue}
            onChange={(e) => setFieldValue(e.target.value)}
            onKeyPress={handleKeyPress}
            onKeyDown={handleKeyPress}
            fullWidth
            placeholder={placeholder}
            type={type}
            maxLength={maxLength}
            disabled={saving}
            className="min-w-0 flex-1"
          />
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
                style={{ fontSize: "16px", color: "#4A5565" }}
              />
            }
            noGap
            className="border-none px-[0px]"
            disabled={saving}
          />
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
                <SaveOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
              )
            }
            disabled={saving}
            noGap
            className="border-none px-[0px]"
          />
        </>
      ) : (
        <>
          <div className="flex-1 min-w-0">
            {label && (
              <span className="text-xs text-[#3E3E3E] block mb-1">{label}</span>
            )}
            <span className="text-xs text-[#101828] break-all">
              {fieldValue || "N/A"}
            </span>
          </div>
          {!disabled && (
            <Button
              variant="primary"
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                setEdit(true);
              }}
              title=""
              endIcon={
                <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
              }
              noGap
              className="border-none px-[0px]"
            />
          )}
        </>
      )}
    </div>
  );
}
