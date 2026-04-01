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
    maxHeight: number;
  } | null>(null);
  const [menuPlacement, setMenuPlacement] = useState<"up" | "down">("down");

  const currentStatus = useMemo(
    () => (availableStatus || []).find((s) => s.value === status),
    [status, availableStatus]
  );

  const updateMenuPosition = useCallback(() => {
    if (typeof window === "undefined") return;

    const anchor = buttonRef.current ?? dropdownRef.current;
    if (!anchor) return;

    const rect = anchor.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const gap = 4;
    const minMenuHeight = 160;
    const maxMenuHeight = 240;
    const optionHeight = 36;
    const menuVerticalPadding = 16;

    const spaceBelow = viewportHeight - rect.bottom - gap;
    const spaceAbove = rect.top - gap;
    const openUpwards = spaceBelow < minMenuHeight && spaceAbove > spaceBelow;
    const estimatedMenuHeight = Math.min(
      maxMenuHeight,
      Math.max(minMenuHeight, (availableStatus?.length || 0) * optionHeight + menuVerticalPadding)
    );
    const computedMaxHeight = Math.max(
      120,
      Math.min(maxMenuHeight, openUpwards ? spaceAbove : spaceBelow)
    );
    const visibleMenuHeight = Math.min(estimatedMenuHeight, computedMaxHeight);
    const computedTop = openUpwards
      ? Math.max(gap, rect.top - visibleMenuHeight - gap)
      : rect.bottom + gap;
    const computedLeft = Math.min(
      rect.left,
      Math.max(gap, viewportWidth - rect.width - gap)
    );

    setMenuPlacement(openUpwards ? "up" : "down");
    setMenuPosition({
      top: computedTop,
      left: computedLeft,
      width: rect.width,
      maxHeight: computedMaxHeight,
    });
  }, [availableStatus]);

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

  // Snap to the trigger using the rendered menu height (eliminates visual floating)
  useEffect(() => {
    if (!open || !menuRef.current || typeof window === "undefined") return;

    const gap = 4;
    const anchor = buttonRef.current ?? dropdownRef.current;
    if (!anchor) return;

    const anchorRect = anchor.getBoundingClientRect();
    const menuRect = menuRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;

    let nextTop =
      menuPlacement === "up"
        ? anchorRect.top - menuRect.height - gap
        : anchorRect.bottom + gap;

    nextTop = Math.max(gap, Math.min(nextTop, viewportHeight - menuRect.height - gap));

    setMenuPosition((prev) => {
      if (!prev) return prev;
      if (Math.abs(prev.top - nextTop) < 1) return prev;
      return { ...prev, top: nextTop };
    });
  }, [open, menuPlacement, availableStatus, menuPosition?.maxHeight]);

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
            className="bg-white border border-gray-200 rounded-lg shadow-lg py-2 overflow-auto animate-fade-in"
            style={{
              position: "fixed",
              zIndex: 9999,
              top: menuPosition?.top ?? 0,
              left: menuPosition?.left ?? 0,
              width: menuPosition?.width ?? undefined,
              maxHeight: menuPosition?.maxHeight ?? 240,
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
