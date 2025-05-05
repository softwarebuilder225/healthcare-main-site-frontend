"use client";

import React, { useState } from "react";
import {
  getCoreRowModel,
  flexRender,
  useReactTable,
  getFilteredRowModel,
  getSortedRowModel,
  ColumnDef,
} from "@tanstack/react-table";

import DebouncedInput from "./DebounceInput";

type TableProps = {
  columns: ColumnDef<any, any>[];
  data: any[];
  totalColumns: number;
};

const Table = ({ columns, data, totalColumns }: TableProps) => {
  const [globalFilter, setGlobalFilter] = useState("");

  const getStoredColumnVisibility = () => {
    try {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem("columnVisibility");
        return stored ? JSON.parse(stored) : { display_ethnicity: false };
      }
      return { display_ethnicity: false };
    } catch (error) {
      console.error(
        "Error parsing column visibility from localStorage:",
        error
      );
      return { display_ethnicity: false };
    }
  };

  const [columnVisibility, setColumnVisibility] = useState(
    getStoredColumnVisibility()
  );

  const handleColumnVisibilityChange = (updatedColumnVisibility: any) => {
    try {
      const newVisibility =
        typeof updatedColumnVisibility === "function"
          ? updatedColumnVisibility(columnVisibility)
          : updatedColumnVisibility;

      setColumnVisibility(newVisibility);
      if (typeof window !== "undefined") {
        localStorage.setItem("columnVisibility", JSON.stringify(newVisibility));
      }
    } catch (error) {
      console.error("Error saving column visibility to localStorage:", error);
      setColumnVisibility({ display_ethnicity: false });
    }
  };

  const table = useReactTable({
    data,
    columns,
    state: {
      globalFilter,
      columnVisibility,
    },
    onColumnVisibilityChange: handleColumnVisibilityChange,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
    enableColumnResizing: true,
    columnResizeMode: "onChange",
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    columnResizeDirection: "ltr", // Add this for left-to-right resizing
    defaultColumn: {
      minSize: 50,  // Minimum column width
      maxSize: 1000, // Maximum column width
      size: 150,    // Default column width if not specified
    },
  });

  return (
    <div className="p-2 block max-w-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <DebouncedInput
            value={globalFilter ?? ""}
            onChange={(value) => setGlobalFilter(String(value))}
            className="p-2 border border-gray-300 rounded h-10"
            placeholder="Search all columns..."
          />
          <span>
            Showing{" "}
            <span className="font-bold">
              {data.length} of {totalColumns}
            </span>
          </span>
        </div>
      </div>

      {/* Table section */}
      <div className="overflow-auto max-w-full">
        <table style={{ minWidth: "100%", width: table.getTotalSize() }} className="border-none">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    className="relative text-left text-sm p-2 border-b border-gray-200 bg-transparent group"
                    style={{ width: header.getSize(), maxWidth: header.getSize() }}
                  >
                    {!header.isPlaceholder && (
                      <>
                        <div
                          className={`flex items-center ${
                            header.column.getCanSort()
                              ? "cursor-pointer select-none"
                              : ""
                          }`}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          <span>
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                          </span>
                          {header.column.getCanSort() && (
                            <div className="ml-1 inline-flex flex-col">
                              {/* Tailwind CSS SVG Up Arrow */}
                              <svg
                                className={`w-3 h-3 ${
                                  header.column.getIsSorted() === "asc"
                                    ? "text-gray-600"
                                    : "text-gray-300"
                                }`}
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M5 15l7-7 7 7"
                                />
                              </svg>

                              {/* Tailwind CSS SVG Down Arrow */}
                              <svg
                                className={`w-3 h-3 ${
                                  header.column.getIsSorted() === "desc"
                                    ? "text-gray-600"
                                    : "text-gray-300"
                                }`}
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 9l-7 7-7-7"
                                />
                              </svg>
                            </div>
                          )}
                        </div>
                        {header.column.getCanResize() && (
                          <div
                            onMouseDown={header.getResizeHandler()}
                            onTouchStart={header.getResizeHandler()}
                            className={`absolute right-0 top-0 h-full w-[1px] 
                            transition-opacity duration-200
                            opacity-0 group-hover:opacity-50
                            bg-gray-400 cursor-col-resize select-none touch-none ${
                              header.column.getIsResizing()
                                ? "bg-blue-500 opacity-100"
                                : ""
                            }`}
                          />
                        )}
                      </>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-gray-50">
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className="p-2 border-b border-gray-200"
                    style={{ width: cell.column.getSize(), maxWidth: cell.column.getSize() }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Table;
