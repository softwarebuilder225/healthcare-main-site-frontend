"use client";
import React, { useEffect, useState, useRef } from "react";
import { DeleteOutlined, EditOutlined, CheckOutlined, CloseOutlined } from "@ant-design/icons";
import { toast } from "react-toastify";

import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import EditUserModal from "./EditUserModal";
import { DeleteConfirmModal } from "./DeleteUserModal";
import { FilterField } from "@/types";
import { AdminUpdateUserForm, OrgUserData } from "@/types/org";
import { getOrgUsers, deleteOrgUser, updateOrgUserRole, updateOrgUserProfile } from "@/app/api/org";


export default function UserManagementPage() {
  const FILTERS_STORAGE_KEY = "user-management-table-filters";
  const defaultFilters: FilterField[] = [
    {
      key: "role",
      label: "Role",
      chipLabel: "Role",
      type: "select" as const,
      value: "",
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

  const roleOptions = [
    { label: "Admin", value: "admin" },
    { label: "Member", value: "member" },
    { label: "Viewer", value: "viewer" },
    { label: "Superadmin", value: "superadmin" },
  ];

  const [filters, setFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch { }
      }
    }
    return defaultFilters;
  });

  // Modal state for edit
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<OrgUserData | null>(null);

  // Modal state for delete confirmation
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<{
    orgId: string;
    userId: string;
    userName: string;
  } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // State for managing role editing
  const [editingRole, setEditingRole] = useState<{ userId: number; currentRole: string } | null>(null);
  const [tempRole, setTempRole] = useState<string>("");

  const [data, setData] = useState<OrgUserData[]>([]);

  // Role Badge Component
  const RoleBadge = ({ role }: { role: string }) => {
    const getStyleByRole = (role: string) => {
      switch (role) {
        case "superadmin": return "bg-orange-100 text-orange-800";
        case "admin": return "bg-blue-100 text-blue-800";
        default: return "bg-green-100 text-green-800";
      }
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStyleByRole(role)}`}>
        {role}
      </span>
    );
  };

  const handleEditUserProfile = (userId: number, orgId: string | number) => {
    const user = data.find(u => u.user_id === userId);
    if (user) {
      setSelectedUser(user);
      setIsEditModalOpen(true);
    }
  };

  const handleSaveUser = async (formData: AdminUpdateUserForm, userId: number) => {
    try {
      const response = await updateOrgUserProfile(userId, formData);

      toast.success(response.message);

      // Update local state with the values from the form
      // and only update the user with matching ID
      if (response.status === "success") {
        setData(prevData =>
          prevData.map(user =>
            user.user_id === userId
              ? {
                ...user,
                name: formData.name || user.name,
                email: user.email, // Keep existing email as it might not be in formData
                role: user.role // Keep existing role as it might not be in formData
              }
              : user
          )
        );
      }
      await fetchUsers(false); // Refresh data
    } catch (error) {
      toast.error("Failed to update user");
      throw error;
    }
  };

  // Modified to open delete modal instead of showing confirm dialog
  const handleDeleteUser = (orgId: string, userId: string) => {
    const user = data.find(u => u.user_id === parseInt(userId));
    const userName = user ? user.name : "this user";

    setUserToDelete({
      orgId,
      userId,
      userName
    });
    setIsDeleteModalOpen(true);
  };

  // New function to handle actual deletion from modal
  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    setDeleteLoading(true);
    try {
      const response = await deleteOrgUser(userToDelete.orgId, userToDelete.userId);

      if (response.status === "success") {
        setData((prevData) =>
          prevData.filter((item: any) => item.user_id !== parseInt(userToDelete.userId))
        );
      }

      toast.success(response.message);

      // Close modal and reset state
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to delete user");
    } finally {
      setDeleteLoading(false);
    }
  };

  // Function to close delete modal
  const handleCloseDeleteModal = () => {
    if (!deleteLoading) {
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
    }
  };

  const handleEditRole = (userId: number, currentRole: string) => {
    setEditingRole({ userId, currentRole });
    setTempRole(currentRole);
  };

  const handleSaveRole = async (userId: string | number, orgId: string) => {
    try {
      const payload = {
        org_id: orgId,
        user_id: userId,
        role: tempRole
      };
      await updateOrgUserRole(orgId, userId, payload);

      // Update local state
      setData(prevData =>
        prevData.map(user =>
          user.user_id === userId
            ? { ...user, role: tempRole }
            : user
        )
      );

      setEditingRole(null);
      setTempRole("");
      toast.success("Role updated successfully");
    } catch (err: any) {
      toast.error(err?.message || "Failed to update role");
    }
  };

  const handleCancelEdit = () => {
    setEditingRole(null);
    setTempRole("");
  };

  // Updated columns to match the actual data structure
  const columns = [
    {
      label: "Name",
      accessor: "name",
      sortable: true,
    },
    {
      label: "Email",
      accessor: "email",
      sortable: false,
      renderCell: (row: OrgUserData) => (
        row.email ? (
          <a
            href={`mailto:${row.email}`}
            className="text-blue-600 hover:text-blue-800 underline"
          >
            {row.email}
          </a>
        ) : (
          <span className="text-gray-400">No email</span>
        )
      ),
    },
    {
      label: "Role",
      accessor: "role",
      sortable: true,
      renderCell: (row: OrgUserData) => {
        const isEditing = editingRole?.userId === row.user_id;

        if (isEditing) {
          return (
            <div className="flex items-center gap-2">
              <select
                value={tempRole}
                onChange={(e) => setTempRole(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              >
                {roleOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button
                onClick={() => handleSaveRole(String(row.user_id), String(row.org_id))}
                className="text-green-600 hover:text-green-800 p-1"
                title="Save"
              >
                <CheckOutlined className="text-xs" />
              </button>
              <button
                onClick={handleCancelEdit}
                className="text-red-600 hover:text-red-800 p-1"
                title="Cancel"
              >
                <CloseOutlined className="text-xs" />
              </button>
            </div>
          );
        }

        return (
          <div className="flex items-center gap-2 group">
            {row.role && <RoleBadge role={row.role} />}
            <button
              onClick={() => handleEditRole(row.user_id, row.role || "")}
              className="text-gray-500 hover:text-blue-600 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              title="Edit role"
            >
              <EditOutlined className="text-xs" />
            </button>
          </div>
        );
      },
    },
    {
      label: "Organization",
      accessor: "org_name",
      sortable: true,
    },
    {
      label: "Email Verified",
      accessor: "is_email_verified",
      sortable: true,
      renderCell: (row: OrgUserData) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${row.is_email_verified
          ? "bg-green-100 text-green-800"
          : "bg-red-100 text-red-800"
          }`}>
          {row.is_email_verified ? "Verified" : "Not Verified"}
        </span>
      ),
    },
    {
      label: "Actions",
      accessor: "action",
      renderCell: (row: OrgUserData) => (
        <ActionCell
          buttons={[
            {
              icon: <EditOutlined className="text-blue-500" />,
              onClick: () => handleEditUserProfile(row.user_id, row.org_id),
              ariaLabel: "edit-user-profile",
            },
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => handleDeleteUser(String(row.org_id), String(row.user_id)),
              ariaLabel: "user-delete",
            },
          ]}
        />
      ),
    },
  ];

  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });
  const [search, setSearch] = useState("");

  // Use refs to track the previous values to prevent unnecessary API calls
  const prevPaginationRef = useRef({ page: 1, pageSize: 25 });
  const isInitialLoadRef = useRef(true);

  // Single useEffect to handle both initial load and pagination changes
  useEffect(() => {
    const currentPage = pagination.page;
    const currentPageSize = pagination.pageSize;
    const prevPage = prevPaginationRef.current.page;
    const prevPageSize = prevPaginationRef.current.pageSize;

    // Check if this is initial load or if page/pageSize actually changed
    const shouldFetch = isInitialLoadRef.current ||
      currentPage !== prevPage ||
      currentPageSize !== prevPageSize;

    if (shouldFetch) {
      fetchUsers(false);

      // Update the ref with current values
      prevPaginationRef.current = { page: currentPage, pageSize: currentPageSize };

      // Mark initial load as complete
      if (isInitialLoadRef.current) {
        isInitialLoadRef.current = false;
      }
    }
  }, [pagination.page, pagination.pageSize, filters]);

  // Function to flatten organization data into user array
  const flattenUserData = (organizations: any[]) => {
    const users: OrgUserData[] = [];

    organizations.forEach(org => {
      if (org.users && Array.isArray(org.users)) {
        org.users.forEach((user: any) => {
          users.push({
            user_id: user.user_id,
            name: user.name,
            email: user.email,
            role: user.role,
            is_email_verified: user.is_email_verified,
            org_name: org.name,
            org_id: org.org_id,
          });
        });
      }
    });

    return users;
  };

  const fetchUsers = async (isReset: boolean) => {
    setLoading(true);
    try {
      // Helper function to extract filter values properly
      const getFilterValue = (key: string, defaultValue: any = undefined) => {
        const filter = filters.find((f) => f.key === key);
        if (!filter?.value) return defaultValue;

        // Handle select filters (role) - return the selected value
        if (filter.type === "select") {
          return filter.value || defaultValue;
        }

        // Handle text filters (email, name) - return string value
        return filter.value || defaultValue;
      };

      const payload = isReset
        ? {
          role: undefined,
          email: undefined,
          name: undefined,
        }
        : {
          role: getFilterValue("role"),
          email: getFilterValue("email"),
          name: getFilterValue("name"),
        };

      // Remove undefined values from payload
      const cleanPayload = Object.fromEntries(
        Object.entries(payload).filter(([_, value]) => value !== undefined && value !== "")
      );

      const responseData = await getOrgUsers({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...cleanPayload,
      });

      // Flatten the organizations data into a user array
      const flattenedUsers = flattenUserData(responseData.data.organizations || []);
      setData(flattenedUsers);

      // Update only the total to avoid triggering useEffect again
      setPagination((p) => ({
        ...p,
        total: responseData.data.pagination.total_items
      }));
    } catch (err: any) {
      console.error("Error fetching users:", err);
      toast.error(err?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    // Reset to page 1 when applying filters
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchUsers(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    // Reset to page 1 when resetting filters
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchUsers(true);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
            ...f,
            value: f.type === "select" ? "" : "",
          }
          : f
      )
    );
  };

  return (
    <div className="flex-1 min-h-0">
      <MainCard className="relative w-full h-full flex flex-col p-4 sm:p-6 lg:p-[20px]" border={true}>
        <div className="mb-4 sm:mb-6 flex-shrink-0">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800">User Management</h2>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Browse and manage all users across organizations in the system.
          </p>
        </div>

        <div className="flex-1 min-h-0">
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
            searchPlaceholder="Search users..."
          />
        </div>
      </MainCard>

      {/* Edit Modal */}
      <EditUserModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        user={selectedUser}
        onSave={handleSaveUser}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        userName={userToDelete?.userName || ""}
        loading={deleteLoading}
      />
    </div>
  );
}