import React, { useRef, useState, useEffect } from "react";
import { SettingOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";

type Column<T> = {
  label: string;
  accessor: keyof T | string;
  sortable?: boolean;
  editable?: boolean;
  renderCell?: (
    row: T,
    value: any,
    onEdit: (val: any) => void
  ) => React.ReactNode;
  width?: string | number;
  hidden?: boolean;
};

type ColumnVisibilityProps<T> = {
  columns: Column<T>[];
  columnVisibility: Record<string, boolean>;
  onColumnVisibilityChange?: (colKey: string, visible: boolean) => void;
};

export default function ColumnVisibility<T extends object>({
  columns,
  columnVisibility,
  onColumnVisibilityChange,
}: ColumnVisibilityProps<T>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <Button
        variant="quaternary"
        title="Show/Hide"
        onClick={() => setOpen((prev) => !prev)}
        startIcon={<SettingOutlined />}
        className="px-[20px] font-normal border-[#DDDDDD]"
      />

      {open && (
        <div className="absolute right-0 bg-white border rounded z-50 px-4 py-2">
          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto w-max">
            {columns.map((col) => (
              <label
                key={col.accessor as string}
                className="flex items-center gap-2 cursor-pointer text-sm mr-6"
              >
                <Checkbox
                  checked={
                    columnVisibility[col.accessor as string] !== undefined
                      ? columnVisibility[col.accessor as string]
                      : !col?.hidden
                  }
                  onChange={(e) =>
                    onColumnVisibilityChange?.(
                      col.accessor as string,
                      e.target.checked
                    )
                  }
                />
                {col.label}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
