import React, { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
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
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [menuPosition, setMenuPosition] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  const currentStatus = useMemo(
    () => (availableStatus || []).find((s) => s.value === status),
    [status, availableStatus]
  );

  console.log('********************** avalibleOptions', availableStatus, row);

  const updateMenuPosition = useCallback(() => {
    if (typeof window === "undefined") return;

    const anchor = buttonRef.current ?? dropdownRef.current;
    if (!anchor) return;

    const rect = anchor.getBoundingClientRect();
    setMenuPosition({
      top: rect.bottom + 4,
      left: rect.left,
      width: rect.width,
    });
  }, []);

  // Close dropdown on outside click (supports portal)
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;

      if (dropdownRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;

      setOpen(false);
    }

    if (!open) return;

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  // Keep portal menu aligned to the trigger even inside scroll containers
  useEffect(() => {
    if (!open) return;
    updateMenuPosition();

    const onReposition = () => updateMenuPosition();
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
  }, [open, updateMenuPosition]);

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
      console.error(err?.message || "Failed to update");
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
        ref={buttonRef}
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

      {open && !saving && !readonly && availableStatus && typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            className="bg-white border border-gray-200 rounded-lg shadow-lg py-2 max-h-60 overflow-auto animate-fade-in"
            style={{
              position: "fixed",
              zIndex: 9999,
              top: menuPosition?.top ?? 0,
              left: menuPosition?.left ?? 0,
              width: menuPosition?.width ?? undefined,
            }}
            onClick={(e) => e.stopPropagation()}
          >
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
          </div>,
          document.body
        )}
    </div>
  );
};

export default StatusCell;
