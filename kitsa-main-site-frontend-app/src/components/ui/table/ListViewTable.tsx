import React, { useState, useMemo, useEffect } from "react";
import {
  DownOutlined,
  CaretUpOutlined,
  CaretDownOutlined,
  RightOutlined,
  CaretRightOutlined,
} from "@ant-design/icons";

import DebouncedInput from "@/components/ui/DebouncedInput";
import ColumnVisibility from "@/components/ui/table/ColumnVisibility";
import FilterChips from "@/components/ui/table/FilterChips";
import TableFooter from "@/components/ui/table/TableFooter";
import { FilterField } from "@/types";
import Spin from "@/components/ui/Spin";
import { FILTERS_STORAGE_KEY } from "@/constants/sites";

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
  hidden?: boolean;
  searchable_columns?: string[];
};

type Pagination = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};

type ButtonProps = {
  icon?: React.ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
  title?: string;
  variant?: "primary" | "secondary" | "tertiary";
};

type TableProps<T> = {
  id: string;
  columns: Column<T>[];
  data: T[];
  filters: FilterField[];
  buttons?: ButtonProps[];
  onApplyFilters: () => void;
  onResetFilters: () => void;
  onRemoveFilter: (key: string) => void;
  onEditCell?: (row: T, column: Column<T>, value: any) => void;
  expandableRows?: boolean;
  renderExpandedRow?: (row: T) => React.ReactNode;
  onRowExpand?: (row: T, expanded: boolean) => void;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  searchValue?: string;
  headerActions?: React.ReactNode;
  pagination?: Pagination;
  loading?: boolean;
  toggleButton?: () => React.ReactNode; // Fixed: Changed to function that returns ReactNode
  disableColumnVisability?: boolean;
};

// --- Table ---
export default function Table<T extends object>({
  id,
  columns,
  data,
  filters,
  buttons,
  onApplyFilters,
  onResetFilters,
  onRemoveFilter,
  onEditCell,
  expandableRows,
  renderExpandedRow,
  onRowExpand,
  searchPlaceholder,
  onSearch,
  searchValue,
  headerActions,
  pagination,
  loading,
  toggleButton,
  disableColumnVisability = false,
}: TableProps<T>) {
  const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>({});
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
    null
  );

  // Helper to get the full visibility map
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

  // Initialize from localStorage
  const [columnVisibility, setColumnVisibility] = useState<
    Record<string, boolean>
  >(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(`${id}-column-visibility`);
      if (stored) {
        try {
          return getFullVisibilityMap(JSON.parse(stored));
        } catch {}
      }
    }
    return getFullVisibilityMap();
  });

  const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
  const filterStates = stored ? JSON.parse(stored) : null;
  const facilityNameValue: string | undefined = filterStates?.find(
    (item: { key: string; value: string }) => item.key === "facility_name"
  )?.value;

  // Sync to localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(
        `${id}-column-visibility`,
        JSON.stringify(columnVisibility)
      );
    }
  }, [columnVisibility, id]);

  // If columns change (e.g., new columns added/removed), update the map
  useEffect(() => {
    setColumnVisibility((prev) => getFullVisibilityMap(prev));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columns.length]);

  // Column visibility
  const visibleColumns = useMemo(
    () =>
      columns.filter((col) =>
        columnVisibility?.[String(col.accessor)] !== undefined
          ? columnVisibility?.[String(col.accessor)]
          : !col.hidden
      ),
    [columns, columnVisibility]
  );

  // Search and sorting logic (client-side)
  const searchedAndSortedData = useMemo(() => {
    let filteredData = data;

    // Helper function to get nested object values
    const getNestedValue = (obj: any, path: string) => {
      const result = path.split(".").reduce((current, key) => {
        return current && current.hasOwnProperty(key) ? current[key] : null;
      }, obj);
      console.log(
        `getNestedValue for path "${path}":`,
        result,
        "from obj:",
        obj
      );
      return result;
    };

    // Apply search filter first
    if (searchValue && searchValue.trim() !== "") {
      const searchTerm = searchValue.toLowerCase().trim();
      filteredData = data.filter((row) => {
        // Check if any column has searchable_columns defined
        const hasSearchableColumns = visibleColumns.some(
          (col) => col.searchable_columns
        );

        if (hasSearchableColumns) {
          // Use searchable_columns from visible columns
          return visibleColumns.some((col) => {
            if (!col.searchable_columns || col.searchable_columns.length === 0)
              return false;

            return col.searchable_columns.some((searchPath) => {
              const value = getNestedValue(row, searchPath);
              if (value == null) return false;
              return String(value).toLowerCase().includes(searchTerm);
            });
          });
        } else {
          // Fallback to original search behavior - search across all string fields
          return Object.values(row).some((value) => {
            if (value == null) return false;
            return String(value).toLowerCase().includes(searchTerm);
          });
        }
      });
    }

    // Apply sorting
    if (!sortBy || !sortDirection) return filteredData;
    const col = columns.find((c) => c.accessor === sortBy);
    if (!col) return filteredData;

    console.log("Sorting by:", sortBy, "direction:", sortDirection);
    console.log("Sample data before sorting:", filteredData.slice(0, 2));

    return [...filteredData].sort((a, b) => {
      const aValue = getNestedValue(a, sortBy);
      const bValue = getNestedValue(b, sortBy);

      console.log("Comparing:", {
        aValue,
        bValue,
        aValueType: typeof aValue,
        bValueType: typeof bValue,
      });

      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;
      if (typeof aValue === "number" && typeof bValue === "number") {
        const result =
          sortDirection === "asc" ? aValue - bValue : bValue - aValue;
        console.log("Numeric comparison result:", result);
        return result;
      }
      const result =
        sortDirection === "asc"
          ? String(aValue).localeCompare(String(bValue))
          : String(bValue).localeCompare(String(aValue));
      console.log("String comparison result:", result);
      return result;
    });
  }, [data, searchValue, sortBy, sortDirection, columns]);

  // Row expansion
  const handleExpand = (idx: number) => {
    setExpandedRows((prev) => {
      const next = { ...prev, [idx]: !prev[idx] };
      onRowExpand?.(searchedAndSortedData[idx], next[idx]);
      return next;
    });
  };

  return (
    <div className={`flex w-full`}>
      {/* Main Content */}
      <div className="flex-1">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-4">
            {onSearch && (
              <DebouncedInput
                value={searchValue || ""}
                onChange={onSearch}
                placeholder={searchPlaceholder || "Search"}
                className="h-[40px] rounded-[48px]"
              />
            )}
            {/* --- Add this span for "Showing X of Y" --- */}
            {pagination && (
              <span className="text-sm text-gray-700 whitespace-nowrap">
                Showing{" "}
                <span className="font-bold">
                  {Math.min(data.length, pagination.total)}
                </span>{" "}
                <span className="font-bold">of</span>{" "}
                <span className="font-bold">{pagination.total}</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {headerActions}

            {!disableColumnVisability && (
              <ColumnVisibility
                columns={columns}
                columnVisibility={columnVisibility}
                onColumnVisibilityChange={(colKey, visible) => {
                  setColumnVisibility((prev) => {
                    // Build a new visibility map for all columns
                    const newVisibility = { ...prev, [colKey]: visible };
                    columns.forEach((col) => {
                      const key = String(col.accessor);
                      if (!(key in newVisibility)) {
                        newVisibility[key] = true;
                      }
                    });
                    return newVisibility;
                  });
                }}
              />
            )}
            {/* Fixed: Call toggleButton as a function */}
            {toggleButton && toggleButton()}
          </div>
        </div>
        <div className="flex mb-2 pl-[10px]">
          <FilterChips
            filters={filters}
            buttons={buttons}
            onApply={onApplyFilters}
            onReset={onResetFilters}
            onRemoveFilter={onRemoveFilter}
            showMapBounds={true}
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-white">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="bg-[#f5f5f5]">
                {expandableRows && <th className="w-8"></th>}
                {visibleColumns.map((col) => (
                  <th
                    key={col.accessor as string}
                    className={`px-4 py-2 text-left text-sm text-[#262626] font-bold select-none ${
                      col.sortable ? "cursor-pointer group" : ""
                    }`}
                    style={col.width ? { width: col.width } : undefined}
                    onClick={
                      col.sortable
                        ? () => {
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
                          }
                        : undefined
                    }
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.label}
                      {col.sortable && (
                        <span className="flex flex-col ml-1 gap-[2px]">
                          <CaretUpOutlined
                            className={`text-xs ${
                              sortBy === col.accessor && sortDirection === "asc"
                                ? "text-[#D9D9D9] font-semibold"
                                : "text-[#8C8C8C]"
                            }`}
                            style={{ fontSize: "10px" }}
                          />
                          <CaretDownOutlined
                            className={`text-xs -mt-1 ${
                              sortBy === col.accessor &&
                              sortDirection === "desc"
                                ? "text-[#D9D9D9] font-semibold"
                                : "text-[#8C8C8C]"
                            }`}
                            style={{ fontSize: "10px" }}
                          />
                        </span>
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="font-normal text-sm">
              {loading ? (
                <tr>
                  <td
                    colSpan={visibleColumns.length + (expandableRows ? 1 : 0)}
                    className="text-center py-8"
                  >
                    <Spin size="medium" color="#1677ff" />
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td
                    colSpan={visibleColumns.length + (expandableRows ? 1 : 0)}
                    className="text-center py-8 text-gray-500 text-sm"
                  >
                    No results found.
                  </td>
                </tr>
              ) : (
                searchedAndSortedData.map((row, idx) => (
                  <React.Fragment key={idx}>
                    <tr
                      className={`hover:bg-gray-50 border-b border-[#E0E0E0] ${
                        expandableRows ? "cursor-pointer" : ""
                      }`}
                      onClick={
                        expandableRows ? () => handleExpand(idx) : undefined
                      }
                    >
                      {expandableRows && (
                        <td
                          className="pl-4 border-b border-[#E0E0E0]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button onClick={() => handleExpand(idx)}>
                            {expandedRows[idx] ? (
                              <CaretDownOutlined
                                style={{ fontSize: 12, color: "#0000008a" }}
                              />
                            ) : (
                              <CaretRightOutlined
                                style={{ fontSize: 12, color: "#0000008a" }}
                              />
                            )}
                          </button>
                        </td>
                      )}
                      {visibleColumns.map((col) => (
                        <td
                          key={col.accessor as string}
                          className="px-4 py-2 border-b border-[#E0E0E0]"
                          style={col.width ? { width: col.width } : undefined}
                        >
                          {col.editable && onEditCell ? (
                            col.renderCell ? (
                              col.renderCell(
                                row,
                                row[col.accessor as keyof T],
                                (val) => onEditCell(row, col, val)
                              )
                            ) : (
                              <input
                                className="input input-sm"
                                value={row[col.accessor as keyof T] as any}
                                onChange={(e) =>
                                  onEditCell(row, col, e.target.value)
                                }
                              />
                            )
                          ) : col.renderCell ? (
                            col.renderCell(
                              row,
                              row[col.accessor as keyof T],
                              () => {}
                            )
                          ) : (
                            (row[col.accessor as keyof T] as any)
                          )}
                        </td>
                      ))}
                    </tr>
                    {expandableRows &&
                      expandedRows[idx] &&
                      renderExpandedRow && (
                        <tr>
                          <td
                            colSpan={visibleColumns.length + 1}
                            className="bg-gray-50 border-b border-[#E0E0E0]"
                          >
                            {renderExpandedRow(row)}
                          </td>
                        </tr>
                      )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>

        {pagination && (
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
  );
}
