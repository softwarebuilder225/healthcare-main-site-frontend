import React from "react";

import { EditOutlined } from "@ant-design/icons";
import { UserInfoProfile } from "@/types/user-profile";
import Table from "@/components/ui/table/Table";

export default function UserProfileAssociatedOrganizations({
  userInfo,
  setEditOrgsOpen,
}: {
  userInfo: UserInfoProfile;
  setEditOrgsOpen: (open: boolean) => void;
}) {
  const cardBase =
    "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

  return (
    <div className={`${cardBase}`}>
      <button
        onClick={() => setEditOrgsOpen(true)}
        className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10"
        title="Edit Associated Organizations"
      >
        <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
      </button>
      <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
        Associated Organizations
      </h3>
      <div className="px-4 sm:px-8">
        <Table
          id="associated-orgs-table"
          columns={[
            {
              label: "Organization",
              accessor: "name",
              sortable: true,
              renderCell: (row: any) => (
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#101828] truncate">
                    {row.name}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {row.role}
                    {row.department ? ` · ${row.department}` : ""}
                  </p>
                </div>
              ),
            },
            {
              label: "Since",
              accessor: "since_year",
              sortable: true,
              renderCell: (row: any) => (
                <span className="text-sm text-gray-500">
                  Since {row.since_year}
                </span>
              ),
            },
            {
              label: "Status",
              accessor: "is_active",
              sortable: false,
              renderCell: (row: any) => (
                <span
                  className={`text-xs font-medium ${
                    row.is_active ? "text-green-600" : "text-gray-400"
                  }`}
                >
                  {row.is_active ? "Active" : "Past"}
                </span>
              ),
            },
          ]}
          data={userInfo.associated_orgs ?? []}
          loading={false}
          searchPlaceholder="Search organizations..."
          filters={[]}
          onFilterChange={() => {}}
          onApplyFilters={() => {}}
          onRemoveFilter={() => {}}
          onResetFilters={() => {}}
        />
      </div>
    </div>
  );
}
