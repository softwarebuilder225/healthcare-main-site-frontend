"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { toast } from "react-toastify";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { FilterField } from "@/types";
import { getOrgUsers } from "@/app/api/user";

export default function UserManagementPage() {
  const router = useRouter();
  const FILTERS_STORAGE_KEY = "user-management-table-filters";
  const defaultFilters: FilterField[] = [
    {
      key: "role",
      label: "Role",
      chipLabel: "Role",
      type: "autocomplete" as const,
      value: [],
      options: [
        {
          label: "Admin",
          value: "admin",
        },
        {
          label: "Member",
          value: "member",
        },
        {
          label: "Viewer",
          value: "viewer",
        },
        {
          label: "Superadmin",
          value: "superadmin",
        },
      ],
    },
    {
      key: "email",
      label: "Email",
      chipLabel: "Email",
      type: "text" as const,
      value: "",
    },
    {
      key: "name",
      label: "Name",
      chipLabel: "Name",
      type: "text" as const,
      value: "",
    },
  ];

  const [filters, setFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {}
      }
    }
    return defaultFilters;
  });

  const handleDeleteUser = async (orgId: string, userId: string) => {
    // const payload = { org_id: orgId, target_user_id: userId };
    // try {
    //   const responseData = await protocolSponsorTrialsDelete(payload);
    //   setData((prevData) =>
    //     prevData.filter((item: any) => item.target_user_id !== userId)
    //   );
    //   toast.success(responseData.message);
    // } catch (err: any) {
    //   toast.error(err.message || "Failed to delete user");
    // }
  };

  const [data, setData] = useState<any[]>([]);
  const columns = [
    {
      label: "User Email",
      accessor: "email",
      sortable: true,
    },
    {
      label: "Display Name",
      accessor: "display_name",
      sortable: true,
    },
    {
      label: "First Name",
      accessor: "first_name",
      sortable: true,
    },
    {
      label: "Last Name",
      accessor: "last_name",
      sortable: true,
    },
    {
      label: "Phone",
      accessor: "phone",
      sortable: true,
    },
    {
      label: "User Group",
      accessor: "user_group",
      editable: true,
      sortable: true,
      width: "200px",
    },
    {
      label: "",
      accessor: "action",
      renderCell: (row: any) => (
        <ActionCell
          buttons={[
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => handleDeleteUser(row.org_id, row.target_user_id),
              ariaLabel: "user-delete",
            },
          ]}
        />
      ),
    },
  ];

  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });
  const [search, setSearch] = useState("");

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchUsers(false)]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
      }
    };

    initializeData();
  }, []);

  // Handle pagination changes
  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      setLoading(true);
      await fetchUsers(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchUsers = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
            role: [],
            email: "",
            name: "",
          }
        : {
            role:
              filters.filter((f) => f.key === "role").map((f) => f.value)[0] ||
              [],
            email:
              filters.filter((f) => f.key === "email").map((f) => f.value)[0] ||
              "",
            name:
              filters.filter((f) => f.key === "name").map((f) => f.value)[0] ||
              "",
          };

      const responseData = await getOrgUsers({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      setData(responseData.data);
      setPagination((p) => ({ ...p, total: responseData.total }));
    } catch (err: any) {
      toast.error(err?.message || "Failed to fetch users");
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    await fetchUsers(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchUsers(true);
    setLoading(false);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
              ...f,
              value:
                f.type === "checkbox" ||
                f.type === "select" ||
                f.type === "autocomplete"
                  ? []
                  : "",
            }
          : f
      )
    );
  };

  return (
    <div className="flex-1">
      <MainCard className="relative w-full p-[20px] flex-1" border={true}>
        <Table
          id={"user-management-table"}
          columns={columns}
          data={data}
          loading={loading}
          searchValue={search}
          onSearch={setSearch}
          pagination={pagination}
          filters={filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
        />
      </MainCard>
    </div>
  );
}
