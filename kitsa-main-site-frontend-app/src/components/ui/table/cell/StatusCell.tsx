import React, { useState, useMemo, useRef, useEffect } from "react";
import { CaretDownOutlined } from "@ant-design/icons";
import { twMerge } from "tailwind-merge";

import Chip from "@/components/ui/Chip";
import Spin from "@/components/ui/Spin";

import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

type StatusOption = { value: string; label: string };

interface EditableStatusCellProps {
  readonly?: false;
  row: any;
  valueKey?: string;
  api: (payload: any) => Promise<any>;
  buildPayload: (row: any, status: string) => any;
  availableStatus: StatusOption[];
  className?: string;
  onSave?: (status: string) => void;
  defaultValue?: string;
}

interface ReadOnlyStatusCellProps {
  readonly: true;
  row: any;
  valueKey?: string;
  api?: (payload: any) => Promise<any>;
  buildPayload?: (row: any, status: string) => any;
  availableStatus: StatusOption[];
  className?: string;
  onSave?: (status: string) => void;
  defaultValue?: string;
}

type StatusCellProps = EditableStatusCellProps | ReadOnlyStatusCellProps;

const StatusCell: React.FC<StatusCellProps> = ({
  row,
  api,
  buildPayload,
  availableStatus,
  readonly = false,
  valueKey = "status",
  className,
  onSave,
  defaultValue = "Draft",
}) => {
  const initialStatus = row[valueKey] || "";
  const [status, setStatus] = useState(initialStatus);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentStatus = useMemo(
    () => (availableStatus || []).find((s) => s.value === status),
    [status, availableStatus]
  );

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  const handleSelect = async (newValue: string) => {
    if (readonly || !api || !buildPayload) return;

    if (newValue === status) {
      setOpen(false);
      return;
    }

    setSaving(true);
    try {
      await api(buildPayload(row, newValue));
      setStatus(newValue);
      showSuccessToast("Successfully updated");
      setOpen(false);
      onSave && onSave(newValue);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to update");
    } finally {
      setSaving(false);
    }
  };

  const displayChip = (
    <Chip
      status={status || defaultValue}
      label={currentStatus?.label || defaultValue}
      className={
        !status ? "bg-gray-100 text-gray-500 border border-gray-200" : ""
      }
    />
  );

  return (
    <div
      className={twMerge("min-w-[180px] relative", className)}
      ref={dropdownRef}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className={`w-full flex items-center justify-between px-2 py-1 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none transition min-h-[38px] ${
          open ? "ring-2 ring-blue-400" : ""
        } ${readonly ? "bg-transparent" : "bg-white"}`}
        onClick={() => {
          if (!saving && !readonly) setOpen((v) => !v);
        }}
        disabled={saving || readonly}
        tabIndex={0}
      >
        <span>{displayChip}</span>
        <span className="ml-2 flex items-center">
          {saving ? (
            <Spin size="small" />
          ) : !readonly ? (
            <CaretDownOutlined
              className={`transition-transform ${open ? "rotate-180" : ""}`}
            />
          ) : (
            <></>
          )}
        </span>
      </button>

      {open && !saving && !readonly && availableStatus && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg py-2 max-h-60 overflow-auto animate-fade-in">
          {availableStatus.map((s) => (
            <button
              key={s.value}
              type="button"
              className={`w-full flex items-center px-3 py-1.5 hover:bg-gray-50 focus:bg-gray-100 transition text-left ${
                status === s.value ? "bg-blue-50" : ""
              }`}
              onClick={() => handleSelect(s.value)}
              tabIndex={0}
            >
              <Chip
                status={s.value || "draft"}
                label={s.label || "Draft"}
                className={
                  !s.value
                    ? "bg-gray-100 text-gray-500 border border-gray-200"
                    : ""
                }
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default StatusCell;
