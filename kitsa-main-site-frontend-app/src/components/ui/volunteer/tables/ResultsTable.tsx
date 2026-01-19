import React, { useState, useCallback, useMemo } from "react";
import { CaretUpOutlined, CaretDownOutlined } from "@ant-design/icons";
import HighlightTableCell from "./HighlightTableCell";

interface Column {
  accessor: string;
  name?: string;
  highlight?: boolean;
  render?: (value: any, record: any) => React.ReactNode;
  width?: string;
}

interface ResultsTableProps {
  columns: Column[];
  data: any[];
  searchText?: string;
}

interface SortConfig {
  key: string | null;
  direction: "asc" | "desc";
}

const ResultsTable: React.FC<ResultsTableProps> = ({
  columns,
  data,
  searchText,
}) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: null,
    direction: "asc",
  });

  const handleSort = useCallback((key: string) => {
    setSortConfig((prevSortConfig) => {
      if (prevSortConfig.key === key) {
        return {
          key,
          direction: prevSortConfig.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key, direction: "asc" };
    });
  }, []);

  const sortedData = useMemo(() => {
    if (!sortConfig.key || !data) return data;

    return [...data].sort((a, b) => {
      const valueA = a[sortConfig.key!];
      const valueB = b[sortConfig.key!];

      if (valueA === null || valueA === undefined) return 1;
      if (valueB === null || valueB === undefined) return -1;

      const compareResult =
        typeof valueA === "string"
          ? valueA.localeCompare(valueB)
          : valueA - valueB;

      return sortConfig.direction === "asc" ? compareResult : -compareResult;
    });
  }, [data, sortConfig]);

  const renderRecord = (
    render: ((value: any, record: any) => React.ReactNode) | undefined,
    highlight: boolean | undefined,
    value: any,
    idx: number,
    record: any
  ) => {
    // Convert null/undefined to empty string to prevent "undefined" or "null" strings
    const safeValue = value == null ? "" : value;

    if (highlight) {
      const textValue = render
        ? String(render(safeValue, record) ?? "")
        : String(safeValue);

      return (
        <td key={idx} className="p-2 border-b border-gray-200">
          <HighlightTableCell text={textValue} searchText={searchText} />
        </td>
      );
    } else {
      const cellContent = render ? render(safeValue, record) : safeValue;

      return (
        <td key={idx} className="p-2 border-b border-gray-200">
          {cellContent === "" ? (
            <span className="text-gray-400">—</span>
          ) : (
            cellContent
          )}
        </td>
      );
    }
  };

  if (!data) {
    return <></>;
  }

  return (
    <div className="relative max-w-full h-[400px] overflow-hidden rounded-[20px] border border-gray-300">
      <div className="max-h-full overflow-auto rounded-[20px]">
        <table className="w-full min-w-[800px] border-collapse border-spacing-0">
          <thead className="sticky top-0 z-10 bg-gray-100">
            <tr>
              {columns.map(({ name, accessor }, idx) => (
                <th
                  key={idx}
                  className="relative text-sm p-2 bg-gray-100 text-left cursor-pointer border-b-2 border-gray-200 hover:bg-gray-150"
                  onClick={() => handleSort(accessor)}
                >
                  <div className="flex items-center">
                    <span>{name || accessor}</span>
                    <div className="ml-1">
                      {sortConfig.key === accessor ? (
                        <div className="inline-flex flex-col">
                          <CaretUpOutlined
                            className="text-[10px]"
                            style={{
                              color:
                                sortConfig.direction === "asc"
                                  ? "rgb(140, 140, 140)"
                                  : "rgb(217, 217, 217)",
                            }}
                          />
                          <CaretDownOutlined
                            className="text-[10px]"
                            style={{
                              color:
                                sortConfig.direction === "desc"
                                  ? "rgb(140, 140, 140)"
                                  : "rgb(217, 217, 217)",
                            }}
                          />
                        </div>
                      ) : (
                        <div className="inline-flex flex-col">
                          <CaretUpOutlined className="text-[10px] text-gray-300" />
                          <CaretDownOutlined className="text-[10px] text-gray-300" />
                        </div>
                      )}
                    </div>
                  </div>
                  {/* Column resize handle - visual only */}
                  <div className="absolute right-0 top-0 h-full w-1 cursor-col-resize select-none touch-none hover:bg-black/20" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((record, idx) => (
              <tr key={idx} className="hover:bg-gray-50 transition-colors">
                {columns.map(({ accessor, render, highlight }, colIdx) =>
                  renderRecord(
                    render,
                    highlight,
                    record[accessor],
                    colIdx,
                    record
                  )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ResultsTable;
