"use client";
import React, { useState, useMemo } from "react";
import { PlusOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import TableFooter from "@/components/ui/table/TableFooter";

interface App {
  id: number;
  app_name: string;
  app_uq_name_id: string;
  is_active: boolean;
  access_level: string;
  subscription_start: string;
  subscription_end: string;
  tags: string[];
  notes: string;
}

interface AppTableProps {
  apps: App[];
  selectedApps: App[];
  onAddApp: (app: App) => void;
  isAppSelected: (appId: number) => boolean;
}

const AppTable: React.FC<AppTableProps> = ({
  apps,
  selectedApps,
  onAddApp,
  isAppSelected,
}) => {
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });

  // Update total when apps change
  React.useEffect(() => {
    setPagination((p) => ({ ...p, total: apps.length }));
  }, [apps.length]);

  // Calculate current page data
  const currentPageData = useMemo(() => {
    const start = (pagination.page - 1) * pagination.pageSize;
    const end = start + pagination.pageSize;
    return apps.slice(start, end);
  }, [apps, pagination.page, pagination.pageSize]);

  const columns = [
    {
      label: "App ID",
      accessor: "id",
      sortable: true,
      width: "100px",
    },
    {
      label: "App Name",
      accessor: "app_name",
      sortable: true,
    },
    {
      label: "Actions",
      accessor: "actions",
      sortable: false,
      width: "120px",
      renderCell: (row: App) => (
        <Button
          variant="primary"
          title=""
          onClick={() => onAddApp(row)}
          disabled={isAppSelected(row.id)}
          startIcon={<PlusOutlined />}
          className="h-8 px-3 text-xs"
        />
      ),
    },
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-lg">
      <table className="min-w-full divide-y divide-gray-200">
        <thead>
          <tr className="bg-[#f5f5f5]">
            {columns.map((col) => (
              <th
                key={col.accessor as string}
                className="px-4 py-2 text-left text-sm text-[#262626] font-bold select-none"
                style={col.width ? { width: col.width } : undefined}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="font-normal text-sm">
          {currentPageData.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="text-center py-8 text-gray-500 text-sm"
              >
                No apps available
              </td>
            </tr>
          ) : (
            currentPageData.map((app, idx) => (
              <tr
                key={app.id}
                className="hover:bg-gray-50 border-b border-[#E0E0E0]"
              >
                <td className="px-4 py-2 border-b border-[#E0E0E0]">
                  {app.id}
                </td>
                <td className="px-4 py-2 border-b border-[#E0E0E0]">
                  {app.app_name}
                </td>
                <td className="px-4 py-2 border-b border-[#E0E0E0]">
                  {isAppSelected(app.id) ? (
                    <></>
                  ) : (
                    <Button
                      variant="primary"
                      title=""
                      onClick={() => onAddApp(app)}
                      disabled={isAppSelected(app.id)}
                      startIcon={<PlusOutlined />}
                      className="h-8 px-3 text-xs"
                      noGap={true}
                    />
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Pagination */}
      {pagination.total > 0 && (
        <div className="mt-4">
          <TableFooter
            page={pagination.page}
            pageSize={pagination.pageSize}
            total={pagination.total}
            onPageChange={pagination.onPageChange}
            onPageSizeChange={pagination.onPageSizeChange}
          />
        </div>
      )}
    </div>
  );
};

export default AppTable;
