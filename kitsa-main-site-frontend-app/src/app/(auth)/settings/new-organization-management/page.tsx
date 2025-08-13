// Updated UserManagementPage.tsx - Fixed to work with the new getOrgUsers API
"use client";
import React, { useEffect, useState, useRef } from "react";
import {
  DeleteOutlined,
  EditOutlined,
  CheckOutlined,
  CloseOutlined,
  LoadingOutlined,
  PlusOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import TextField from "@/components/ui/TextField";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { useAuth } from "@/components/contexts/AuthContext";
import AddUserModal from "./AddUserModal";
import EditUserModal from "./EditUserModal";
import { DeleteConfirmModal } from "./DeleteUserModal";
import { FilterField } from "@/types";
import {
  AdminAddUserForm,
  AdminUpdateUserForm,
  OrgUserData,
  GetOrgUsersData
} from "@/types/org";
import {
  getOrgUsers,
  addOrgUser,
  deleteOrgUser,
  updateOrgUserRole,
  updateOrgUserProfile,
} from "@/app/api/kitsa-admin/org";
import { USER_ROLE_TYPES } from "@/constants/orgs";

export default function UserManagementPage() {
  const { user, fetchUserOrgData } = useAuth();

  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  // Message state for page-level notifications
  const [pageMessage, setPageMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  const FILTERS_STORAGE_KEY = "user-management-table-filters";
  const defaultFilters: FilterField[] = [
    {
      key: "role",
      label: "Role",
      chipLabel: "Role",
      type: "select" as const,
      value: "",
      options: [
        { label: "Admin", value: "admin" },
        { label: "Member", value: "member" },
        { label: "Viewer", value: "viewer" },
        { label: "Superadmin", value: "superadmin" },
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
        } catch { }
      }
    }
    return defaultFilters;
  });

  // Modal state for edit
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<OrgUserData | null>(null);

  // Modal state for delete confirmation
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<{
    orgUniqueId: string;
    targetUserId: string;
    userName: string;
  } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // State for managing role editing
  const [editingRole, setEditingRole] = useState<{
    targetUserId: number;
    currentRole: string;
    org_uq_id: string;
  } | null>(null);
  const [isEditingRole, setIsEditingRole] = useState(false);
  const [tempRole, setTempRole] = useState<string>("");

  const [data, setData] = useState<OrgUserData[]>([]);

  // Helper function to determine if editing or deleting should be disabled for a user
  const isEditDeleteDisabled = (row: OrgUserData) => {
    if (!activeOrganization) return true;

    if (activeOrganization.org_uq_id === "kitsa") {
      if (row.role === "superadmin") {
        return true;
      } else {
        return !["admin", "superadmin"].includes(activeOrganization.role);
      }
    } else {
      // For other organizations, user can only edit or delete within their own organization
      // and only if they are admin or superadmin
      if (activeOrganization.role === "superadmin") return false;
      if (activeOrganization.role === "admin") {
        return row.role === "superadmin"; // Admins cannot edit or delete superadmins
      }
      return (
        !["admin", "superadmin"].includes(activeOrganization.role) // Other roles cannot edit or delete
      ); 
    }
  };

  // Helper function to get available roles for a user
  const getAvailableRoles = (row: OrgUserData) => {
    if (!activeOrganization?.id) return [];

    if (activeOrganization.org_uq_id === "kitsa") {
      if (["admin", "superadmin"].includes(activeOrganization.role)) {
        if (row.org_uq_id === "kitsa") {
          return USER_ROLE_TYPES.filter((role) => role.value !== "superadmin");
        } else {
          return USER_ROLE_TYPES;
        }
      } else {
        return [];
      }
    } else {
      if (row.org_uq_id === activeOrganization.org_uq_id) {
        if (activeOrganization.role === "superadmin") {
          return USER_ROLE_TYPES;
        } else if (activeOrganization.role === "admin") {
          return USER_ROLE_TYPES.filter((role) => role.value !== "superadmin");
        } else {
          return [];
        }
      }
      return [];
    }
  };

  // Auto-dismiss page messages after 5 seconds
  useEffect(() => {
    if (pageMessage) {
      const timer = setTimeout(() => {
        setPageMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [pageMessage]);

  // Role Badge Component
  const RoleBadge = ({ role }: { role: string }) => {
    const getStyleByRole = (role: string) => {
      switch (role) {
        case "superadmin":
          return "bg-orange-100 text-orange-800";
        case "admin":
          return "bg-blue-100 text-blue-800";
        default:
          return "bg-green-100 text-green-800";
      }
    };

    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStyleByRole(
          role
        )}`}
      >
        {role}
      </span>
    );
  };

  const handleClickAddUser = () => {
    setIsAddModalOpen(true);
  };

  const handleClickEditUserProfile = (targetUserId: number) => {
    const user = data.find((u) => u.user_id === targetUserId);
    if (user) {
      setSelectedUser(user);
      setIsEditModalOpen(true);
    }
  };

  const handleAddUser = async (formData: AdminAddUserForm) => {
    try {
      setLoading(true);

      const response = await addOrgUser(formData);

      if (response.status === "success") {
        if (user?.email === formData.email) {
          await fetchUserOrgData(user.id.toString());
          location.reload(); // Reload to update user data in context
        } else {
          await fetchUsers(false);
          setIsAddModalOpen(false);

          setPageMessage({
            type: "success",
            text: response.message || "User added successfully!",
          });
        }
      } else {
        throw new Error(response.message || "Failed to add user");
      }
    } catch (error: any) {
      throw new Error(error?.message || "Failed to add user to organization");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async (
    formData: AdminUpdateUserForm,
    targetUserId?: number
  ) => {
    if (targetUserId) {
      try {
        await updateOrgUserProfile(targetUserId, formData);
        setPageMessage({
          type: "success",
          text: "User profile updated successfully!",
        });
      } catch (error) {
        throw error;
      }
    }
  };

  const handleDeleteUser = (orgUniqueId: string, targetUserId: string) => {
    const user = data.find((u) => u.user_id === parseInt(targetUserId));
    const userName = user ? user.name : "this user";

    setUserToDelete({
      orgUniqueId,
      targetUserId,
      userName,
    });
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    setDeleteLoading(true);
    try {
      const response = await deleteOrgUser(
        userToDelete.orgUniqueId,
        userToDelete.targetUserId
      );

      if (response.status === "success") {
        if (user?.id && user.id.toString() === userToDelete.targetUserId) {
          await fetchUserOrgData(user.id.toString());
          location.reload(); // Reload to update user data in context
        } else {
          await fetchUsers(false);

          // Close modal and reset state
          setIsDeleteModalOpen(false);
          setUserToDelete(null);

          // Show success message on page
          setPageMessage({
            type: "success",
            text: response.message || "User deleted successfully!",
          });

          // Scroll to top to show the success message
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } else {
        // Throw error so modal can catch it
        throw new Error(response.message || "Failed to delete user");
      }
    } catch (err: any) {
      // Re-throw the error so the modal can catch it and display it
      throw new Error(err.message || "Failed to delete user");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleCloseDeleteModal = () => {
    if (!deleteLoading) {
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
    }
  };

  const handleEditRole = (
    targetUserId: number,
    currentRole: string,
    org_uq_id: string
  ) => {
    setEditingRole({ targetUserId, currentRole, org_uq_id });
    setTempRole(currentRole);
  };

  const handleSaveRole = async (
    targetUserId: string | number,
    orgId: string
  ) => {
    try {
      const payload = {
        role: tempRole,
      };
      setIsEditingRole(true);
      await updateOrgUserRole(orgId, targetUserId, payload);
      setData((prevData) =>
        prevData.map((user) =>
          user.user_id === Number(targetUserId) && user.org_uq_id === orgId
            ? { ...user, role: tempRole }
            : user
        )
      );

      setEditingRole(null);
      setTempRole("");
      setIsEditingRole(false);

      setPageMessage({
        type: "success",
        text: "User role updated successfully!",
      });
    } catch (err: any) {
      setPageMessage({
        type: "error",
        text: err?.message || "Failed to update role",
      });
      setIsEditingRole(false);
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
      renderCell: (row: OrgUserData) =>
        row.email ? (
          <a
            href={`mailto:${row.email}`}
            className="text-blue-600 hover:text-blue-800 underline"
          >
            {row.email}
          </a>
        ) : (
          <span className="text-gray-400">No email</span>
        ),
    },
    {
      label: "Role",
      accessor: "role",
      sortable: true,
      renderCell: (row: OrgUserData) => {
        const isEditing =
          editingRole?.targetUserId === row.user_id &&
          editingRole.org_uq_id === row.org_uq_id;
        const disabled = isEditDeleteDisabled(row);
        const availableRoles = getAvailableRoles(row);

        if (isEditing) {
          return (
            <div className="flex items-center gap-2">
              <select
                value={tempRole}
                onChange={(e) => setTempRole(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
                disabled={disabled}
              >
                {availableRoles.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button
                onClick={() =>
                  handleSaveRole(String(row.user_id), String(row.org_uq_id))
                }
                className="text-green-600 hover:text-green-800 p-1 disabled:text-gray-400 disabled:cursor-not-allowed"
                title="Save"
                disabled={isEditingRole || disabled}
              >
                {isEditingRole ? (
                  <LoadingOutlined className="text-xs" />
                ) : (
                  <CheckOutlined className="text-xs" />
                )}
              </button>
              <button
                onClick={handleCancelEdit}
                className="text-red-600 hover:text-red-800 p-1 disabled:text-gray-400 disabled:cursor-not-allowed"
                title="Cancel"
                disabled={isEditingRole}
              >
                <CloseOutlined className="text-xs" />
              </button>
            </div>
          );
        }

        return (
          <div className="flex items-center gap-2 group">
            {row.role && <RoleBadge role={row.role} />}
            {!disabled && (
              <button
                onClick={() =>
                  handleEditRole(
                    row.user_id,
                    row.role ?? "",
                    row.org_uq_id ?? ""
                  )
                }
                className="text-gray-500 hover:text-blue-600 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                title="Edit role"
              >
                <EditOutlined className="text-xs" />
              </button>
            )}
          </div>
        );
      },
    },
    {
      label: "Email Verified",
      accessor: "is_email_verified",
      sortable: true,
      renderCell: (row: OrgUserData) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${row.is_email_verified
            ? "bg-green-100 text-green-800"
            : "bg-red-100 text-red-800"
            }`}
        >
          {row.is_email_verified ? "Verified" : "Not Verified"}
        </span>
      ),
    },
    {
      label: "Actions",
      accessor: "action",
      renderCell: (row: OrgUserData) => {
        const disabled = isEditDeleteDisabled(row);

        return (
          <ActionCell
            buttons={[
              {
                icon: (
                  <EditOutlined
                    className={disabled ? "text-gray-400" : "text-blue-500"}
                  />
                ),
                onClick: () => handleClickEditUserProfile(row.user_id),
                ariaLabel: "edit-user-profile",
                disabled: isEditDeleteDisabled(row),
              },
              {
                icon: (
                  <DeleteOutlined
                    className={disabled ? "text-gray-400" : "text-red-500"}
                  />
                ),
                onClick: () =>
                  handleDeleteUser(String(row.org_uq_id), String(row.user_id)),
                ariaLabel: "user-delete",
                disabled: isEditDeleteDisabled(row),
              },
            ]}
          />
        );
      },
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

    const shouldFetch =
      isInitialLoadRef.current ||
      currentPage !== prevPage ||
      currentPageSize !== prevPageSize;

    if (shouldFetch) {
      fetchUsers(false);
      prevPaginationRef.current = {
        page: currentPage,
        pageSize: currentPageSize,
      };

      if (isInitialLoadRef.current) {
        isInitialLoadRef.current = false;
      }
    }
  }, [pagination.page, pagination.pageSize, filters]);

  const fetchUsers = async (isReset: boolean) => {
    setLoading(true);
    try {
      // Ensure we have required parameters
      if (!user?.id || !activeOrganization?.id) {
        setPageMessage({
          type: "error",
          text: "Missing user or organization information",
        });
        return;
      }

      const getFilterValue = (key: string, defaultValue: any = undefined) => {
        const filter = filters.find((f) => f.key === key);
        if (!filter?.value) return defaultValue;

        if (filter.type === "select") {
          return filter.value || defaultValue;
        }

        return filter.value || defaultValue;
      };

      const payload = isReset
        ? {
          user_id: user.id,
          active_org_id: activeOrganization.id,
          page: pagination.page - 1, // Convert to 0-based indexing
          limit: pagination.pageSize,
        }
        : {
          user_id: user.id,
          active_org_id: activeOrganization.id,
          role: getFilterValue("role"),
          email: getFilterValue("email"),
          name: getFilterValue("name"),
          page: pagination.page - 1, // Convert to 0-based indexing
          limit: pagination.pageSize,
        };

      // Remove undefined values to clean up the payload but ensure user_id is always included
      const cleanPayload = Object.fromEntries(
        Object.entries(payload).filter(
          ([key, value]) => (key === 'user_id' || (value !== undefined && value !== ""))
        )
      );

      const responseData = await getOrgUsers(cleanPayload as GetOrgUsersData);

      const users = responseData?.data?.users || [];

      // Transform users to match OrgUserData interface
      const transformedUsers: OrgUserData[] = users.map((user: any) => ({
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
        is_email_verified: user.is_email_verified,
        org_name: activeOrganization.name,
        org_id: activeOrganization.id,
        org_uq_id: activeOrganization.org_uq_id,
      }));

      setData(transformedUsers);

      setPagination((p) => ({
        ...p,
        total: responseData.pagination?.total_items || responseData.pagination?.total_count || 0,
      }));
    } catch (err: any) {
      console.error("Error fetching users:", err);
      setPageMessage({
        type: "error",
        text: err?.message || "Failed to fetch users",
      });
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
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchUsers(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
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

  // Define the buttons for the table
  const tableButtons = [
    {
      icon: <PlusOutlined />,
      onClick: handleClickAddUser,
      ariaLabel: "add-user",
      title: "Add User",
      variant: "primary" as const,
      disabled: !["admin", "superadmin"].includes(activeOrganization?.role || ""),
    },
  ];

  return (
    <div className="flex-1 min-h-0">
      {/* Page-level message banner */}
      {pageMessage && (
        <InlineMessage
          type={pageMessage.type}
          message={pageMessage.text}
          onClose={() => setPageMessage(null)}
        />
      )}

      <MainCard
        className="relative w-full h-full flex flex-col p-4 sm:p-6 lg:p-[20px] mb-4"
        border={true}
      >
        <div className="mb-4 sm:mb-6 flex-shrink-0">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
            Organization Management
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Browse and manage active organization.
          </p>
        </div>

        {/* Active Organization Information */}

        {activeOrganization && (
          <div className="flex-1 min-h-0 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TextField
                label="Organization Name"
                fullWidth
                disabled={true}
                value={activeOrganization.name || 'N/A'}
              />

              <TextField
                label="Organization Type"
                fullWidth
                disabled={true}
                value={activeOrganization.org_type ?
                  activeOrganization.org_type.charAt(0).toUpperCase() + activeOrganization.org_type.slice(1) :
                  'N/A'
                }
              />

              <TextField
                label="Your Role"
                fullWidth
                disabled={true}
                value={activeOrganization.role ?
                  activeOrganization.role.charAt(0).toUpperCase() + activeOrganization.role.slice(1) :
                  'N/A'
                }
              />

              <TextField
                label="Organization ID"
                fullWidth
                disabled={true}
                value={activeOrganization.id ? activeOrganization.id.toString() : 'N/A'}
              />

              {activeOrganization.description && (
                <div className="col-span-2">
                  <TextField
                    label="Description"
                    fullWidth
                    disabled={true}
                    value={activeOrganization.description}
                  />
                </div>
              )}

              {activeOrganization.website && (
                <div className="col-span-2">
                  <TextField
                    label="Website"
                    fullWidth
                    disabled={true}
                    value={activeOrganization.website}
                  />
                </div>
              )}
            </div>
          </div>
        )}

      </MainCard>

      <MainCard
        className="relative w-full h-full flex flex-col p-4 sm:p-6 lg:p-[20px]"
        border={true}
      >
        <div className="mb-4 sm:mb-6 flex-shrink-0">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
            Organization Users
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Browse and manage users in your active organization.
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
            buttons={tableButtons}
            onFilterChange={handleFilterChange}
            onApplyFilters={handleApplyFilters}
            onResetFilters={handleResetFilters}
            onRemoveFilter={handleRemoveFilter}
            searchPlaceholder="Search users..."
          />
        </div>
      </MainCard>

      {/* Add Modal */}
      <AddUserModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        activeOrganization={activeOrganization}
        onSave={handleAddUser}
      />

      {/* Edit Modal */}
      <EditUserModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        user={selectedUser}
        onSave={handleUpdateUser}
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