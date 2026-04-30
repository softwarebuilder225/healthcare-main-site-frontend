import React, { useState, useMemo, useEffect, useRef } from "react";
import { twMerge } from "tailwind-merge";
import {
  MinusOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { PanelLeftClose, PanelLeftOpen, ArrowUpDown, ArrowUp, ArrowDown, Search, ChevronDown, ChevronRight } from "lucide-react";
import { Range } from "react-range";

import Button, { ButtonSize, ButtonVariant } from "@/components/ui/Button";
import MainCard from "@/components/ui/MainCard";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import Checkbox from "@/components/ui/Checkbox";
import DebouncedInput from "@/components/ui/DebouncedInput";
import ColumnVisibility from "@/components/ui/table/ColumnVisibility";
import FilterChips from "@/components/ui/table/FilterChips";
import TableFooter from "@/components/ui/table/TableFooter";
import { FilterField } from "@/types";
import Autocomplete from "@/components/ui/Autocomplete";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import SearchableAutocomplete from "@/components/ui/SearchableAutocomplete";
import Spin from "@/components/ui/Spin";
import DateTimePicker from "@/components/ui/DateTimePicker";
import ActionButtons from "@/components/ui/ActionButtons";
import { MenuItem } from "@/components/ui/ActionButtons";
import TrialSearchAutocomplete from "@/components/ui/manage/site/TrialSearchAutocomplete";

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
  width?: string;
  cellClassName?: string;
  headerCellClassName?: string;
  hidden?: boolean;
  searchable_columns?: string[];
  sortValue?: (row: T) => any;
};

type Pagination = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};

type ButtonProps = {
  type?: "Button" | "ActionButton" | string;
  icon?: React.ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
  title?: string;
  variant?: string | undefined;
  disabled?: boolean;
  className?: string;
  menuItems?: MenuItem[];
  defaultSelected?: string;
  isLoading?: boolean;
  loadingButtonId?: string | null;
  minWidth?: string;
  size?: ButtonSize;
};

type TableProps<T> = {
  id: string;
  columns: Column<T>[];
  data: T[];
  filters: FilterField[];
  buttons?: ButtonProps[];
  onFilterChange: (filters: FilterField[]) => void;
  onApplyFilters: () => void;
  onResetFilters: () => void;
  onRemoveFilter: (key: string) => void;
  staticFilterChips?: string[];
  onEditCell?: (row: T, column: Column<T>, value: any, idx: number) => void;
  expandableRows?: boolean;
  renderExpandedRow?: (row: T) => React.ReactNode;
  onRowExpand?: (row: T, expanded: boolean) => void;
  selectableRows?: boolean;
  isMultipleSelectable?: boolean;
  selectedRows?: Record<number | string, boolean>;
  onRowSelectionChange?: (
    selectedRows: Record<number | string, boolean>
  ) => void;
  onFilteredDataChange?: (filteredData: T[]) => void;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  searchValue?: string;
  headerActions?: React.ReactNode;
  advancedFilter?: React.ReactNode;
  pagination?: Pagination;
  loading?: boolean;
  clearAdvancedFilterQuery?: () => void;
  advancedFilterQuery?: string;
  isBasicTable?: boolean;
  trialSearchAutocomplete?: {
    onTrialSelect: (trial: any) => Promise<void>;
    placeholder?: string;
    className?: string;
    minSearchLength?: number;
    debounceMs?: number;
    style?: React.CSSProperties;
  };
  isColumnVisibilityEnabled?: boolean;

  // Restored: drag & drop row reordering
  isRowDraggable?: boolean;
  getRowId?: (row: T, idx: number) => string | number;
  onReorderRows?: (
    nextOrder: { id: string | number; row: T }[],
    meta?: { draggedId: string | number }
  ) => void;
  loadingRowIds?: Array<string | number>;

  // Restored: optional header button slot when no pagination “Total items”
  headerButton?: ButtonProps;
  className?: string;
};

type LeftDrawerProps = {
  open: boolean;
  loading: boolean;
  filters: FilterField[];
  onChange: (filters: FilterField[]) => void;
  onApply: () => void;
  onReset: () => void;
  filteredCount?: number;
};

function DrawerSection({
  label,
  count = 0,
  defaultOpen = false,
  children,
}: {
  label: string;
  count?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border/40 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-[12px] font-semibold text-foreground hover:bg-muted/50"
      >
        <span className="flex items-center gap-1.5">
          {label}
          {count > 0 && (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary/15 px-1 text-[10px] font-semibold text-primary">
              {count}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && <div className="px-2 pb-3 pt-1">{children}</div>}
    </div>
  );
}

// --- LeftDrawer ---
export function LeftDrawer({
  loading,
  open,
  filters,
  onChange,
  onApply,
  onReset,
  filteredCount = 0,
}: LeftDrawerProps) {
  const getFilterCount = (filter: FilterField): number => {
    if (filter.value === null || filter.value === undefined || filter.value === "") return 0;
    if (Array.isArray(filter.value)) return filter.value.length;
    if (typeof filter.value === "object") {
      return filter.value.start_date_time || filter.value.end_date_time ? 1 : 0;
    }
    return 1;
  };

  const hasActiveFilters = filters.some((f) => getFilterCount(f) > 0);

  return (
    <div
      className={twMerge(
        "shrink-0 transition-all duration-300",
        open
          ? "w-72 z-10"
          : "w-0 z-[-1] overflow-hidden pointer-events-none opacity-0"
      )}
    >
      <div className="flex max-h-[70vh] flex-col rounded-xl border border-border bg-card shadow-sm md:sticky md:top-20 md:max-h-[calc(100vh-6rem)]">
        <div className="flex-1 space-y-1 overflow-y-auto px-2 py-2">
          {filters.map((filter, idx) => (
            <DrawerSection
              key={filter.key}
              label={filter.label}
              count={getFilterCount(filter)}
              defaultOpen
            >
              <div className={`flex ${filter.showNot ? "flex-row gap-1 justify-between" : "flex-col"}`}>
                <div className={`${filter.showNot ? "flex-1" : ""}`}>
                  {/* label removed — now shown in DrawerSection header */}
                  {false && (<></>)}
                  {filter.type === "text" && (
                    <TextField
                      variant="primary"
                      type="text"
                      value={filter.value || ""}
                      onChange={(e) => {
                        const newFilters = [...filters];
                        newFilters[idx].value = e.target.value;
                        onChange(newFilters);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          onApply();
                        }
                      }}
                      placeholder={filter.placeholder || ""}
                    />
                  )}
                  {filter.type === "autocomplete" && (
                    <Autocomplete
                      isMulti
                      options={filter.options || []}
                      value={filter.value}
                      onChange={(newValue) => {
                        const newFilters = [...filters];
                        newFilters[idx].value = newValue;
                        onChange(newFilters);
                      }}
                      placeholder={filter.placeholder || ""}
                      className="min-w-[200px]"
                    />
                  )}
                </div>
                {filter.type === "number" && (
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <input
                      type="number"
                      className="flex-1 border border-border rounded-[10px] w-20 h-[41px] px-2"
                      value={filter.value ?? 0}
                      min={filter.min ?? 0}
                      max={filter.max ?? 10000}
                      onChange={(e) => {
                        const newFilters = [...filters];
                        newFilters[idx].value =
                          e.target.value === "" ? "" : Number(e.target.value);
                        onChange(newFilters);
                      }}
                    />

                    <button
                      type="button"
                      className="border border-border rounded-[10px] w-9 h-[41px] flex items-center justify-center text-lg disabled:opacity-50"
                      onClick={() => {
                        const newFilters = [...filters];
                        const val = Number(filter.value) || 0;
                        newFilters[idx].value = Math.max(0, val - 1);
                        onChange(newFilters);
                      }}
                      disabled={Number(filter.value) <= (filter.min ?? 0)}
                      tabIndex={-1}
                    >
                      <MinusOutlined style={{ color: "#595959" }} />
                    </button>

                    <button
                      type="button"
                      className="border border-border rounded-[10px] w-9 h-[41px] flex items-center justify-center text-lg disabled:opacity-50"
                      onClick={() => {
                        const newFilters = [...filters];
                        const val = Number(filter.value) || 0;
                        newFilters[idx].value = Math.min(
                          val + 1,
                          filter.max ?? 10000
                        );
                        onChange(newFilters);
                      }}
                      disabled={Number(filter.value) >= (filter.max ?? 10000)}
                      tabIndex={-1}
                    >
                      <PlusOutlined style={{ color: "#595959" }} />
                    </button>
                  </div>
                )}
                {filter.type === "creatableautocomplete" && (
                  <div onClick={(e) => e.stopPropagation()}>
                    <CreatableAutocomplete
                      isMulti
                      options={filter.options || []}
                      value={filter.value}
                      onChange={(newValue) => {
                        const newFilters = [...filters];
                        newFilters[idx].value = newValue;
                        onChange(newFilters);
                      }}
                      placeholder={filter.placeholder}
                      className="min-w-[200px]"
                      isClearable={true}
                      isSearchable={true}
                    />
                  </div>
                )}
                {filter.type === "searchableautocomplete" && (
                  <div onClick={(e) => e.stopPropagation()}>
                    <SearchableAutocomplete
                      isMulti
                      searchableOptions={filter.searchableOptions || []}
                      charLimit={filter.charLimit || 3}
                      value={filter.value}
                      onChange={(newValue) => {
                        const newFilters = [...filters];
                        newFilters[idx].value = newValue;
                        onChange(newFilters);
                      }}
                      placeholder={filter.placeholder}
                      className="min-w-[200px]"
                      isClearable={true}
                      isSearchable={true}
                    />
                  </div>
                )}
                {filter.type === "select" && (
                  <Select
                    options={filter.options || []}
                    value={
                      filter.options?.find((opt) => opt.value === filter.value) ||
                      null
                    }
                    onChange={(selected) => {
                      const newFilters = [...filters];
                      newFilters[idx].value =
                        typeof selected === "object" &&
                          selected !== null &&
                          "value" in selected
                          ? selected.value
                          : "";
                      onChange(newFilters);
                    }}
                    isClearable={true}
                  />
                )}
                {filter.type === "range" && (
                  <div className="w-full mt-2">
                    {(() => {
                      const STEP = filter.step ?? 1;
                      const MIN = filter.min ?? 0;
                      const MAX = filter.max ?? 100;
                      const markerStep = filter.marker_step ?? 10;
                      return (
                        <>
                          <label className="block font-medium text-sm mb-1">
                            {filter.label} (
                            {Array.isArray(filter.value) &&
                              filter.value[0] !== null
                              ? filter.value[0]
                              : MIN}{" "}
                            -{" "}
                            {Array.isArray(filter.value) &&
                              filter.value[1] !== null
                              ? filter.value[1]
                              : MAX}
                            )
                          </label>
                          <Range
                            values={
                              Array.isArray(filter.value) &&
                                filter.value[0] !== null &&
                                filter.value[1] !== null
                                ? filter.value
                                : [MIN, MAX]
                            }
                            step={STEP}
                            min={MIN}
                            max={MAX}
                            onChange={(vals) => {
                              const newFilters = [...filters];
                              newFilters[idx].value = vals;
                              onChange(newFilters);
                            }}
                            renderTrack={({ props, children }) => {
                              // Calculate left and width for the colored track
                              const left =
                                (((Array.isArray(filter.value) &&
                                  filter.value[0] !== null
                                  ? filter.value[0]
                                  : MIN) -
                                  MIN) /
                                  (MAX - MIN)) *
                                100;
                              const right =
                                (((Array.isArray(filter.value) &&
                                  filter.value[1] !== null
                                  ? filter.value[1]
                                  : MAX) -
                                  MIN) /
                                  (MAX - MIN)) *
                                100;
                              return (
                                <div
                                  {...props}
                                  style={{
                                    ...props.style,
                                    height: "4px",
                                    width: "100%",
                                    background: "#FFE0D1", // light orange rail
                                    borderRadius: "4px",
                                    position: "relative",
                                  }}
                                >
                                  {/* Track (selected range) */}
                                  <div
                                    style={{
                                      position: "absolute",
                                      height: "4px",
                                      borderRadius: "4px",
                                      background: "#FF5722",
                                      left: `${left}%`,
                                      width: `${right - left}%`,
                                      top: 0,
                                      zIndex: 1,
                                    }}
                                  />
                                  {children}
                                </div>
                              );
                            }}
                            renderThumb={({ props }) => (
                              <div
                                {...props}
                                key={props.key}
                                style={{
                                  ...props.style,
                                  height: "15px",
                                  width: "15px",
                                  borderRadius: "50%",
                                  background: "#fff",
                                  border: "3px solid #FF5722",
                                  boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  zIndex: 2,
                                }}
                              />
                            )}
                          />
                          {/* Marks */}
                          <div className="flex justify-between text-xs text-muted-foreground mt-1">
                            {Array.from(
                              {
                                length: Math.floor((MAX - MIN) / markerStep) + 1,
                              },
                              (_, i) => MIN + i * markerStep
                            ).map((val) => (
                              <span key={val}>{val}</span>
                            ))}
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}
                {filter.type === "date" && (
                  <DateTimePicker
                    key={`${filter.key}-${filter.value || "empty"}`}
                    value={filter.value || ""}
                    minDate={filter.min_date || ""}
                    maxDate={filter.max_date || ""}
                    dateOnly={true}
                    onChange={(newValue) => {
                      const newFilters = [...filters];
                      newFilters[idx].value = newValue;
                      onChange(newFilters);
                    }}
                  />
                )}
                {filter.type === "datetimerange" && (
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-muted-foreground">
                        Start Date & Time
                      </label>
                      <DateTimePicker
                        key={`${filter.key}-start-${filter.value?.start_date_time || "empty"
                          }`}
                        value={filter.value?.start_date_time || ""}
                        minDate={filter.min_date || ""}
                        maxDate={filter.max_date || ""}
                        onChange={(newValue) => {
                          const newFilters = [...filters];
                          const currentValue = newFilters[idx].value || {
                            start_date_time: "",
                            end_date_time: "",
                          };
                          newFilters[idx].value = {
                            ...currentValue,
                            start_date_time: newValue,
                          };
                          onChange(newFilters);
                        }}
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-muted-foreground">
                        End Date & Time
                      </label>
                      <DateTimePicker
                        key={`${filter.key}-end-${filter.value?.end_date_time || "empty"
                          }`}
                        value={filter.value?.end_date_time || ""}
                        minDate={
                          filter.value?.start_date_time || filter.min_date || ""
                        }
                        maxDate={filter.max_date || ""}
                        onChange={(newValue) => {
                          const newFilters = [...filters];
                          const currentValue = newFilters[idx].value || {
                            start_date_time: "",
                            end_date_time: "",
                          };
                          newFilters[idx].value = {
                            ...currentValue,
                            end_date_time: newValue,
                          };
                          onChange(newFilters);
                        }}
                      />
                    </div>
                  </div>
                )}
                {filter.type === "checkbox" &&
                  Array.isArray(filter.options) &&
                  filter.options.length > 0 && (
                    <div
                      className={`flex ${filter.horizontal
                        ? "flex-wrap justify-between flex-row gap-4"
                        : "flex-col gap-2"
                        } mt-1`}
                    >
                      {filter.options.map((opt, optIdx) => (
                        <label
                          key={opt.value}
                          className="flex items-center gap-2 cursor-pointer text-sm font-normal"
                        >
                          <Checkbox
                            checked={
                              Array.isArray(filter.value)
                                ? filter.value.includes(opt.value)
                                : false
                            }
                            onChange={() => {
                              const newFilters = [...filters];
                              let newValue: any[] = Array.isArray(filter.value)
                                ? [...filter.value]
                                : [];
                              if (newValue.includes(opt.value)) {
                                newValue = newValue.filter(
                                  (v) => v !== opt.value
                                );
                              } else {
                                newValue.push(opt.value);
                              }
                              newFilters[idx].value = newValue;
                              onChange(newFilters);
                            }}
                          />
                          {opt.label}
                        </label>
                      ))}
                    </div>
                  )}
                {filter.type === "boolean" && (
                  <div className="flex items-center gap-3 mt-2">
                    <label className="text-sm text-muted-foreground">No</label>
                    <div className="relative inline-block w-12 h-6 transition duration-200 ease-in-out">
                      <input
                        type="checkbox"
                        className="opacity-0 w-0 h-0"
                        checked={filter.value === true}
                        onChange={(e) => {
                          const newFilters = [...filters];
                          newFilters[idx].value = e.target.checked;
                          onChange(newFilters);
                        }}
                      />
                      <label
                        className={`toggle-label block overflow-hidden h-6 rounded-full cursor-pointer transition-colors duration-200 ${filter.value === true ? "bg-primary" : "bg-muted-foreground/30"
                          }`}
                      >
                        <span
                          className={`block h-4 w-4 rounded-full bg-card shadow transform transition-transform duration-200 ${filter.value === true
                            ? "translate-x-6"
                            : "translate-x-1"
                            }`}
                          style={{ marginTop: "2px" }}
                        />
                      </label>
                    </div>
                    <label className="text-sm text-muted-foreground">Yes</label>
                  </div>
                )}
                {filter.showNot && (
                  <label className="flex font-medium items-center gap-2 text-xs mt-5">
                    NOT
                    <Checkbox
                      checked={!!filter.not}
                      onChange={(e) => {
                        const newFilters = [...filters];
                        newFilters[idx].not = e.target.checked;
                        onChange(newFilters);
                      }}
                    />
                  </label>
                )}
              </div>
            </DrawerSection>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border/60 px-3 py-2.5">
          <span className="text-[11px] text-muted-foreground">
            {filteredCount} match{filteredCount === 1 ? "" : "es"}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onApply}
              disabled={loading}
              className="text-xs font-medium text-primary transition-colors hover:text-primary/80 hover:underline disabled:opacity-50"
            >
              Apply
            </button>
            <button
              type="button"
              onClick={onReset}
              disabled={!hasActiveFilters}
              className="h-7 rounded-md px-3 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Table ---
export default function Table<T extends object>({
  id,
  columns,
  data,
  filters,
  buttons,
  onFilterChange,
  onApplyFilters,
  onResetFilters,
  onRemoveFilter,
  staticFilterChips = [],
  onEditCell,
  expandableRows,
  renderExpandedRow,
  onRowExpand,
  selectableRows,
  isMultipleSelectable = true,
  selectedRows: externalSelectedRows,
  onRowSelectionChange,
  onFilteredDataChange,
  searchPlaceholder,
  onSearch,
  searchValue,
  headerActions,
  advancedFilter,
  pagination,
  loading,
  clearAdvancedFilterQuery,
  advancedFilterQuery,
  isBasicTable = false,
  trialSearchAutocomplete,
  isColumnVisibilityEnabled = true,

  // Restored props
  isRowDraggable = false,
  getRowId,
  onReorderRows,
  loadingRowIds = [],
  headerButton,
  className,
}: TableProps<T>) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [expandedRows, setExpandedRows] = useState<
    Record<number | string, boolean>
  >({});
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
    null
  );

  // Internal selected rows (keyed by stable row key)
  const [internalSelectedRows, setInternalSelectedRows] = useState<
    Record<number | string, boolean>
  >({});
  const selectedRows =
    externalSelectedRows !== undefined
      ? externalSelectedRows
      : internalSelectedRows;
  const setSelectedRows = onRowSelectionChange || setInternalSelectedRows;

  const selectAllCheckboxRef = useRef<HTMLInputElement>(null);

  // Drag & drop state
  const [draggingRowKey, setDraggingRowKey] = useState<string | number | null>(
    null
  );
  const isRowLoading = (rowKey: string | number) =>
    (loadingRowIds || []).some((id) => String(id) === String(rowKey));
  const disableDnDGlobal = (loadingRowIds || []).length > 0;

  // Column visibility persisted and normalized
  function getFullVisibilityMap(base: Record<string, boolean> = {}) {
    const map: Record<string, boolean> = {};
    columns
      .filter((col) => !col?.hidden)
      .forEach((col) => {
        const key = String(col.accessor);
        map[key] = base.hasOwnProperty(key) ? base[key] : true;
      });
    return map;
  }

  const [columnVisibility, setColumnVisibility] = useState<
    Record<string, boolean>
  >(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(`${id}-column-visibility`);
      if (stored) {
        try {
          return getFullVisibilityMap(JSON.parse(stored));
        } catch { }
      }
    }
    return getFullVisibilityMap();
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(
        `${id}-column-visibility`,
        JSON.stringify(columnVisibility)
      );
    }
  }, [columnVisibility, id]);

  useEffect(() => {
    setColumnVisibility((prev) => getFullVisibilityMap(prev));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columns.length]);

  const visibleColumns = useMemo(
    () =>
      columns.filter((col) =>
        columnVisibility?.[String(col.accessor)] !== undefined
          ? columnVisibility?.[String(col.accessor)]
          : !col.hidden
      ),
    [columns, columnVisibility]
  );

  // Search + sort (unchanged)
  const searchedAndSortedData = useMemo(() => {
    let filteredData = data;
    const getNestedValue = (obj: any, path: string) =>
      path.split(".").reduce((current, key) => {
        return current && Object.prototype.hasOwnProperty.call(current, key)
          ? current[key]
          : null;
      }, obj);

    if (searchValue && searchValue.trim() !== "") {
      const searchTerm = searchValue.toLowerCase().trim();
      filteredData = data.filter((row) => {
        const hasSearchableColumns = visibleColumns.some(
          (col) => col.searchable_columns
        );
        if (hasSearchableColumns) {
          return visibleColumns.some((col) => {
            if (!col.searchable_columns || col.searchable_columns.length === 0)
              return false;
            return col.searchable_columns.some((searchPath) => {
              const value = getNestedValue(row, searchPath);
              if (value == null) return false;
              return String(value).toLowerCase().includes(searchTerm);
            });
          });
        }
        return Object.values(row).some((value) => {
          if (value == null) return false;
          return String(value).toLowerCase().includes(searchTerm);
        });
      });
    }

    if (!sortBy || !sortDirection) return filteredData;
    const col = columns.find((c) => c.accessor === sortBy);
    if (!col) return filteredData;

    const updated = [...filteredData].sort((a, b) => {
      const aValue = col.sortValue
        ? col.sortValue(a)
        : getNestedValue(a, sortBy);
      const bValue = col.sortValue
        ? col.sortValue(b)
        : getNestedValue(b, sortBy);
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;
      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
      }
      return sortDirection === "asc"
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue));
    });
    return updated;
  }, [data, searchValue, sortBy, sortDirection, columns, visibleColumns]);

  // Expand rows uses stable keys. Only one row can be expanded at a time —
  // opening a new row collapses any other expanded row.
  const handleExpand = (rowKey: number | string) => {
    setExpandedRows((prev) => {
      const wasOpen = !!prev[rowKey];
      const next: Record<number | string, boolean> = wasOpen
        ? {}
        : { [rowKey]: true };
      const rowIdx = searchedAndSortedData.findIndex(
        (row: any, idx) =>
          String(getRowId?.(row, idx) ?? row.id ?? row.uuid ?? idx) ===
          String(rowKey)
      );
      if (rowIdx >= 0)
        onRowExpand?.(searchedAndSortedData[rowIdx], !wasOpen);
      return next;
    });
  };

  // Selection with stable keys
  const handleRowSelect = (rowKey: number | string, selected: boolean) => {
    let newSelectedRows: Record<number | string, boolean>;
    if (isMultipleSelectable) {
      newSelectedRows = { ...selectedRows, [rowKey]: selected };
    } else {
      newSelectedRows = selected ? { [rowKey]: true } : { ...selectedRows };
    }
    setSelectedRows(newSelectedRows);
  };

  const handleSelectAll = (selected: boolean) => {
    let newSelectedRows: Record<number | string, boolean> = {};
    if (isMultipleSelectable) {
      if (selected) {
        searchedAndSortedData.forEach((row: any, idx) => {
          const key = getRowId?.(row, idx) ?? row.id ?? row.uuid ?? String(idx);
          newSelectedRows[key] = true;
        });
      }
    } else {
      if (selected && searchedAndSortedData.length > 0) {
        const first = searchedAndSortedData[0];
        const key =
          getRowId?.(first, 0) ??
          (typeof (first as any).id !== "undefined"
            ? (first as any).id
            : typeof (first as any).uuid !== "undefined"
              ? (first as any).uuid
              : 0);
        newSelectedRows[key] = true;
      }
    }
    setSelectedRows(newSelectedRows);
  };

  const isAllSelected =
    searchedAndSortedData.length > 0 &&
    (isMultipleSelectable
      ? searchedAndSortedData.every((row: any, idx) => {
        const key = getRowId?.(row, idx) ?? row.id ?? row.uuid ?? String(idx);
        return selectedRows[key];
      })
      : Object.keys(selectedRows).length === 1);

  const isIndeterminate =
    !isAllSelected &&
    (isMultipleSelectable
      ? searchedAndSortedData.some((row: any, idx) => {
        const key = getRowId?.(row, idx) ?? row.id ?? row.uuid ?? String(idx);
        return selectedRows[key];
      })
      : Object.keys(selectedRows).length > 0);

  useEffect(() => {
    if (selectAllCheckboxRef.current) {
      selectAllCheckboxRef.current.indeterminate = isIndeterminate;
    }
  }, [isIndeterminate]);

  // Track viewport width for mobile (<768px) behaviors
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    onFilteredDataChange?.(searchedAndSortedData);
  }, [searchedAndSortedData, onFilteredDataChange]);

  useEffect(() => {
    setExpandedRows({});
  }, [pagination?.page]);

  const getCurrentPageRange = () => {
    if (!pagination) return { start: 0, end: 0 };
    const start = (pagination.page - 1) * pagination.pageSize + 1;
    const end = Math.min(
      pagination.page * pagination.pageSize,
      pagination.total
    );
    return { start, end };
  };
  const { start, end } = getCurrentPageRange();

  // DnD helpers
  const handleDragStart = (rowKey: string | number) => {
    if (isRowLoading(rowKey) || disableDnDGlobal) return;
    setDraggingRowKey(rowKey);
  };
  const handleDragOver = (e: React.DragEvent, overKey: string | number) => {
    if (!isRowDraggable || isRowLoading(overKey) || disableDnDGlobal) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };
  const handleDrop = (e: React.DragEvent, dropKey: string | number) => {
    if (
      !isRowDraggable ||
      draggingRowKey == null ||
      isRowLoading(dropKey) ||
      disableDnDGlobal
    )
      return;
    e.preventDefault();

    const currentOrder = searchedAndSortedData.map((row: any, idx: number) => {
      const key = getRowId?.(row, idx) ?? row.id ?? row.uuid ?? String(idx);
      return { id: key, row };
    });

    const fromIdx = currentOrder.findIndex(
      (x) => String(x.id) === String(draggingRowKey)
    );
    const toIdx = currentOrder.findIndex(
      (x) => String(x.id) === String(dropKey)
    );
    if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) {
      setDraggingRowKey(null);
      return;
    }

    const nextOrder = [...currentOrder];
    const [moved] = nextOrder.splice(fromIdx, 1);
    nextOrder.splice(toIdx, 0, moved);

    onReorderRows?.(nextOrder, { draggedId: draggingRowKey });
    setDraggingRowKey(null);
  };

  // Compute active filter count for the badge
  const activeFilterCount = filters.filter(
    (f) =>
      f.value !== "" &&
      f.value !== undefined &&
      f.value !== null &&
      !(Array.isArray(f.value) && f.value.length === 0) &&
      !(f.type === "number" && f.value === 0) &&
      !(
        Array.isArray(f.value) &&
        f.type === "range" &&
        f.value[0] === null &&
        f.value[1] === null
      ) &&
      !(
        f.type === "datetimerange" &&
        !f.value?.start_date_time &&
        !f.value?.end_date_time
      ) &&
      !(f.type === "date" && (!f.value || f.value === ""))
  ).length;

  return (
    <div className={`w-full ${className || ""}`}>
      {/* Header toolbar — full width, above the drawer/table flex row so Filters button stays fixed */}
      {!isBasicTable && (
        <>
          <div className="mb-3 mt-1 flex min-h-9 flex-wrap items-center gap-3">
            {filters.length > 0 && (
              <button
                type="button"
                onClick={() => setDrawerOpen((prev) => !prev)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-input bg-background px-3 text-xs font-medium transition-colors hover:bg-accent"
              >
                {drawerOpen ? (
                  <PanelLeftClose className="h-3.5 w-3.5" />
                ) : (
                  <PanelLeftOpen className="h-3.5 w-3.5" />
                )}
                Filters
                {activeFilterCount > 0 && (
                  <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            )}

            {advancedFilter}

            {pagination ? (
              pagination.total > 0 && (
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {searchValue && searchValue.trim() !== "" ? (
                    <>
                      Found{" "}
                      <span className="font-medium text-foreground">
                        {searchedAndSortedData.length}
                      </span>
                      {" of "}
                      <span className="font-medium text-foreground">
                        {pagination.total}
                      </span>
                      {" results"}
                    </>
                  ) : (
                    <>
                      Showing{" "}
                      <span className="font-medium text-foreground">{start}</span>
                      {" - "}
                      <span className="font-medium text-foreground">{end}</span>
                      {" of "}
                      <span className="font-medium text-foreground">
                        {pagination.total}
                      </span>
                    </>
                  )}
                </span>
              )
            ) : (
              <>
                {headerButton && (
                  <Button
                    variant={headerButton.variant as ButtonVariant}
                    title={headerButton.title || ""}
                    onClick={headerButton.onClick}
                    startIcon={headerButton.icon}
                    disabled={headerButton.disabled}
                    size={headerButton.size as ButtonSize}
                    className={twMerge(
                      "shadow-none",
                      headerButton.className
                    )}
                  />
                )}
              </>
            )}

            <div className="ml-auto flex flex-wrap items-center gap-2">
              {headerActions}

              {buttons &&
                buttons.map((button, index) =>
                  button.type === "ActionButton" ? (
                    <ActionButtons
                      key={`${button.title || "button"}-${index}`}
                      menuItems={button.menuItems || []}
                      defaultSelected={button.defaultSelected}
                      isLoading={button.isLoading}
                      loadingButtonId={button.loadingButtonId}
                      minWidth={button.minWidth}
                      className={button.className}
                    />
                  ) : (
                    <Button
                      key={`${button.title || "button"}-${index}`}
                      variant={button.variant as ButtonVariant}
                      size={button.size as ButtonSize}
                      title={button.title || ""}
                      onClick={button.onClick}
                      startIcon={button.icon}
                      disabled={button.disabled}
                      className={button.className}
                    />
                  )
                )}

              {trialSearchAutocomplete && (
                <TrialSearchAutocomplete
                  onTrialSelect={trialSearchAutocomplete.onTrialSelect}
                  placeholder={trialSearchAutocomplete.placeholder}
                  className={trialSearchAutocomplete.className}
                  minSearchLength={trialSearchAutocomplete.minSearchLength}
                  debounceMs={trialSearchAutocomplete.debounceMs}
                  style={trialSearchAutocomplete.style}
                />
              )}

              {isColumnVisibilityEnabled && (
                <ColumnVisibility
                  columns={columns}
                  columnVisibility={columnVisibility}
                  onColumnVisibilityChange={(colKey, visible) => {
                    setColumnVisibility((prev) => {
                      const newVisibility = { ...prev, [colKey]: visible };
                      columns.forEach((col) => {
                        const key = String(col.accessor);
                        if (!(key in newVisibility)) {
                          newVisibility[key] = visible;
                        }
                      });
                      return newVisibility;
                    });
                  }}
                />
              )}
            </div>
          </div>

        </>
      )}

      {/* 2-column row: LeftDrawer + table content */}
      <div className={`flex w-full ${drawerOpen ? "gap-4" : ""}`}>
        {/* Filters: desktop inline drawer, mobile overlay drawer */}
        {filters.length > 0 && !isMobile && (
          <LeftDrawer
            loading={loading || false}
            open={drawerOpen}
            filters={filters}
            onChange={onFilterChange}
            onApply={onApplyFilters}
            onReset={onResetFilters}
            filteredCount={data.length}
          />
        )}

        {/* Mobile overlay for filters */}
        {filters.length > 0 && isMobile && drawerOpen && (
          <>
            <div
              className="fixed inset-0 bg-black/40 z-40 md:hidden"
              onClick={() => setDrawerOpen(false)}
            />
            <div className="fixed inset-y-0 left-0 w-[80%] max-w-xs z-50 md:hidden">
              <LeftDrawer
                loading={loading || false}
                open={true}
                filters={filters}
                onChange={onFilterChange}
                onApply={onApplyFilters}
                onReset={onResetFilters}
                filteredCount={data.length}
              />
            </div>
          </>
        )}

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {filters.length > 0 && (
            <FilterChips
              filters={filters}
              staticChips={staticFilterChips}
              advancedFilterQuery={advancedFilterQuery}
              clearAdvancedFilterQuery={clearAdvancedFilterQuery}
              onApply={onApplyFilters}
              onReset={onResetFilters}
              onRemoveFilter={onRemoveFilter}
            />
          )}
          <div className="w-full">

            {/* Table */}
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-border bg-muted/60">
                      {selectableRows && (
                        <th className="w-8 px-5 py-3.5">
                          {isMultipleSelectable ? (
                            <Checkbox
                              ref={selectAllCheckboxRef}
                              checked={isAllSelected}
                              onChange={(e) => handleSelectAll(e.target.checked)}
                            />
                          ) : (
                            <></>
                          )}
                        </th>
                      )}
                      {expandableRows && <th className="w-8"></th>}
                      {isRowDraggable && <th className="w-4 px-2 py-3.5"></th>}
                      {visibleColumns.map((col) => (
                        <th
                          key={col.accessor as string}
                          className={col.headerCellClassName ?? `px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground select-none whitespace-nowrap`}
                          style={col.width ? { width: col.width, minWidth: col.width, maxWidth: col.width } : undefined}
                        >
                          {col.sortable ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (sortBy !== col.accessor) {
                                  setSortBy(col.accessor as string);
                                  setSortDirection("asc");
                                } else if (sortDirection === "asc") {
                                  setSortDirection("desc");
                                } else if (sortDirection === "desc") {
                                  setSortBy(null);
                                  setSortDirection(null);
                                } else {
                                  setSortDirection("asc");
                                }
                              }}
                              className="flex items-center gap-1 text-left hover:text-foreground uppercase"
                            >
                              {col.label}
                              {sortBy === col.accessor ? (
                                sortDirection === "asc"
                                  ? <ArrowUp className="h-3 w-3 shrink-0" />
                                  : <ArrowDown className="h-3 w-3 shrink-0" />
                              ) : (
                                <ArrowUpDown className="h-3 w-3 shrink-0" />
                              )}
                            </button>
                          ) : (
                            <span>{col.label}</span>
                          )}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="font-normal text-sm">
                    {loading ? (
                      <tr>
                        <td
                          colSpan={
                            visibleColumns.length +
                            (expandableRows ? 1 : 0) +
                            (selectableRows ? 1 : 0) +
                            (isRowDraggable ? 1 : 0)
                          }
                          className="text-center py-8"
                        >
                          <Spin size="medium" color="#1677ff" />
                        </td>
                      </tr>
                    ) : data.length === 0 ? (
                      <tr>
                        <td
                          colSpan={
                            visibleColumns.length +
                            (expandableRows ? 1 : 0) +
                            (selectableRows ? 1 : 0) +
                            (isRowDraggable ? 1 : 0)
                          }
                        >
                          <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                              <Search className="h-4 w-4 text-muted-foreground" />
                            </div>
                            <p className="text-sm font-medium text-foreground">No data found</p>
                            <p className="text-xs text-muted-foreground">Try adjusting your search or clearing filters.</p>
                            {onResetFilters && (
                              <button
                                type="button"
                                onClick={onResetFilters}
                                className="mt-2 inline-flex h-8 items-center rounded-md border border-border bg-background px-4 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
                              >
                                Clear filters
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ) : (
                      searchedAndSortedData.map((row: any, idx: number) => {
                        const rowKey =
                          getRowId?.(row, idx) ?? row.id ?? row.uuid ?? String(idx);
                        const rowIsLoading = isRowLoading(rowKey);
                        const disableDnD = rowIsLoading || disableDnDGlobal;

                        const rowExpanded = !!expandedRows[rowKey];
                        return (
                          <React.Fragment key={rowKey}>
                            <tr
                              className={`group/row border-b border-border transition-colors ${rowExpanded ? "bg-primary/[0.03]" : "hover:bg-primary/[0.04]"} ${expandableRows ? "cursor-pointer" : ""
                                } ${isRowDraggable ? "draggable" : ""} ${rowIsLoading ? "opacity-80" : ""
                                }`}
                              onClick={
                                expandableRows
                                  ? () => handleExpand(rowKey)
                                  : undefined
                              }
                              draggable={isRowDraggable && !disableDnD}
                              onDragStart={
                                isRowDraggable && !disableDnD
                                  ? (e) => {
                                    e.stopPropagation();
                                    handleDragStart(rowKey);
                                  }
                                  : undefined
                              }
                              onDragOver={
                                isRowDraggable && !disableDnD
                                  ? (e) => {
                                    e.stopPropagation();
                                    handleDragOver(e, rowKey);
                                  }
                                  : undefined
                              }
                              onDrop={
                                isRowDraggable && !disableDnD
                                  ? (e) => {
                                    e.stopPropagation();
                                    handleDrop(e, rowKey);
                                  }
                                  : undefined
                              }
                            >
                              {isRowDraggable && (
                                <td
                                  className={`px-2 py-2 select-none ${rowIsLoading || disableDnDGlobal
                                    ? "cursor-not-allowed"
                                    : "cursor-grab"
                                    }`}
                                  title={
                                    rowIsLoading
                                      ? "Reordering..."
                                      : disableDnDGlobal
                                        ? "Reorder in progress…"
                                        : "Drag to reorder"
                                  }
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {rowIsLoading ? (
                                    <Spin size={16} color="#1677ff" />
                                  ) : (
                                    "⋮⋮"
                                  )}
                                </td>
                              )}

                              {selectableRows && (
                                <td
                                  className="px-4 py-2"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {isMultipleSelectable ? (
                                    <Checkbox
                                      checked={!!selectedRows[rowKey]}
                                      onChange={(e) => {
                                        e.stopPropagation();
                                        handleRowSelect(rowKey, e.target.checked);
                                      }}
                                    />
                                  ) : (
                                    <input
                                      type="radio"
                                      name={`${id}-row-selection`}
                                      checked={!!selectedRows[rowKey]}
                                      onChange={(e) => {
                                        e.stopPropagation();
                                        handleRowSelect(rowKey, e.target.checked);
                                      }}
                                      className="w-4 h-4 text-primary bg-muted border-border focus:ring-ring focus:ring-2"
                                    />
                                  )}
                                </td>
                              )}

                              {expandableRows && (
                                <td
                                  className="pl-4 border-b border-border"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleExpand(rowKey)}
                                    className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                                    aria-label={rowExpanded ? "Collapse row" : "Expand row"}
                                  >
                                    {rowExpanded ? (
                                      <ChevronDown className="h-4 w-4" />
                                    ) : (
                                      <ChevronRight className="h-4 w-4" />
                                    )}
                                  </button>
                                </td>
                              )}

                              {visibleColumns.map((col) => (
                                <td
                                  key={col.accessor as string}
                                  className={col.cellClassName ?? "px-4 py-2 border-b border-border"}
                                  style={
                                    col.width ? { width: col.width, minWidth: col.width, maxWidth: col.width } : undefined
                                  }
                                >
                                  {col.editable && onEditCell ? (
                                    col.renderCell ? (
                                      <div onClick={(e) => e.stopPropagation()}>
                                        {col.renderCell(
                                          row,
                                          row[col.accessor as keyof typeof row],
                                          (val) =>
                                            onEditCell(row, col, val, rowKey as any)
                                        )}
                                      </div>
                                    ) : (
                                      <input
                                        className="input input-sm"
                                        value={
                                          row[
                                          col.accessor as keyof typeof row
                                          ] as any
                                        }
                                        onChange={(e) => {
                                          e.stopPropagation();
                                          onEditCell(
                                            row,
                                            col,
                                            e.target.value,
                                            rowKey as any
                                          );
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                      />
                                    )
                                  ) : col.renderCell ? (
                                    col.renderCell(
                                      row,
                                      row[col.accessor as keyof typeof row],
                                      () => { }
                                    )
                                  ) : (
                                    (row[col.accessor as keyof typeof row] as any)
                                  )}
                                </td>
                              ))}
                            </tr>

                            {expandableRows &&
                              rowExpanded &&
                              renderExpandedRow && (
                                <tr className="bg-primary/[0.03]">
                                  <td
                                    colSpan={
                                      visibleColumns.length +
                                      (selectableRows ? 1 : 0) +
                                      (isRowDraggable ? 1 : 0) +
                                      1
                                    }
                                    className="border-b border-border p-0"
                                  >
                                    {renderExpandedRow(row)}
                                  </td>
                                </tr>
                              )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {!isBasicTable && pagination && (
              <TableFooter
                page={pagination.page}
                pageSize={pagination.pageSize}
                total={pagination.total}
                onPageChange={pagination.onPageChange}
                onPageSizeChange={pagination.onPageSizeChange}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
