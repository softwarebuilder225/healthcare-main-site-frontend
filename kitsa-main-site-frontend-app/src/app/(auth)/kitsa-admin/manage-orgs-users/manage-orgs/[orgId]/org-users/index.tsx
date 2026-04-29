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
import { useAuth } from "@/components/contexts/AuthContext";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import AddUserModal from "./AddUserModal";
import EditUserModal from "./EditUserModal";
import { DeleteConfirmModal } from "./DeleteUserModal";
import { FilterField } from "@/types";
import { UserOrg } from "@/types/auth";
import {
  AddUserForm,
  UpdateUserAPIForm,
  OrgUserData,
  GetOrgUsersData,
} from "@/types/org";
import {
  getOrgUsers,
  addOrgUser,
  deleteOrgUser,
  updateOrgUserRole,
  updateOrgUserProfile,
} from "@/app/api/kitsa-admin/users";
import { OrganizationData } from "@/types/org";
import { USER_ROLE_TYPES } from "@/constants";

export default function UserManagementSection({
  activeOrganization,
  organizationData,
  setPageNotification,
}: {
  activeOrganization: UserOrg;
  organizationData: OrganizationData | null;
  setPageNotification: React.Dispatch<
    React.SetStateAction<{
      type: "success" | "error" | "info";
      text: string;
    } | null>
  >;
}) {
  const { user } = useAuth();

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
    userEmail: string;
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
    if (!activeOrganization?.id) return true;
    if (row.org_name === "No Organization") return true; // Cannot edit users without organization

    const currentUserId = user?.id ? Number(user.id) : null;
    const isSelf = currentUserId !== null && row.user_id === currentUserId;

    const isCurrentUserKitsa =
      activeOrganization.org_uq_id === "kitsa" || Number(activeOrganization.id) === 1;
    const isManagingKitsaOrg =
      organizationData?.org_uq_id === "kitsa" || Number(organizationData?.id) === 1;

    // Kitsa context: Kitsa superadmin can manage anyone; Kitsa admin can manage non-Kitsa org users,
    // but cannot edit/delete Kitsa superadmins or other admins (except themselves).
    if (isCurrentUserKitsa) {
      if (activeOrganization.role === "superadmin") return false;
      if (activeOrganization.role === "admin") {
        if (isManagingKitsaOrg) {
          if (row.role === "superadmin") return true;
          if (row.role === "admin" && !isSelf) return true;
          return false;
        }

        return false;
      }

      return true;
    }

    // Non-Kitsa org context: superadmin can manage anyone in their org; admin cannot manage
    // superadmins or other admins (except themselves).
    if (activeOrganization.role === "superadmin") return false;
    if (activeOrganization.role === "admin") {
      if (row.role === "superadmin") return true;
      if (row.role === "admin" && !isSelf) return true;
      return false;
    }

    return true;
  };

  // Helper function to get available roles for a user
  const getAvailableRoles = (row: OrgUserData) => {
    if (!activeOrganization?.id) return [];

    const currentUserId = user?.id ? Number(user.id) : null;
    const isSelf = currentUserId !== null && row.user_id === currentUserId;

    const isCurrentUserKitsa =
      activeOrganization.org_uq_id === "kitsa" || Number(activeOrganization.id) === 1;
    const isManagingKitsaOrg =
      organizationData?.org_uq_id === "kitsa" || Number(organizationData?.id) === 1;

    console.log("Active Organization:", activeOrganization);

    if (isCurrentUserKitsa) {
      if (activeOrganization.role === "superadmin") {
        return USER_ROLE_TYPES;
      }
      if (activeOrganization.role === "admin") {
        if (isManagingKitsaOrg) {
          if (row.role === "superadmin") {
            return [];
          }
          if (row.role === "admin" && !isSelf) {
            return USER_ROLE_TYPES.filter((role) => role.value !== "superadmin" && role.value !== "admin");
          }
          return USER_ROLE_TYPES.filter((role) => role.value !== "superadmin");
        }

        return USER_ROLE_TYPES;
      }

      return [];
    }

    if (activeOrganization.role === "superadmin") return USER_ROLE_TYPES;

    if (activeOrganization.role === "admin") {
      if (row.role === "superadmin") return USER_ROLE_TYPES;
      if (row.role === "admin" && !isSelf) return USER_ROLE_TYPES.filter((role) => role.value !== "superadmin" && role.value !== "admin");
      return USER_ROLE_TYPES.filter((role) => role.value !== "superadmin");
    }

    return USER_ROLE_TYPES;
  };

  // Role Badge Component
  const RoleBadge = ({ role }: { role: string }) => {
    const getStyleByRole = (role: string) => {
      switch (role) {
        case "superadmin":
          return "bg-orange-100 text-orange-800";
        case "admin":
          return "bg-primary/10 text-kitsa-navy";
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

  const handleAddUser = async (formData: AddUserForm) => {
    try {
      if (!organizationData?.id) {
        throw new Error("Missing organization information");
      }

      const response = await addOrgUser({
        org_id: Number(organizationData.id),
        name: formData.name,
        email: formData.email,
        role: formData.role,
      });

      if (response.status === "success") {
        await fetchUsers(false);
        setIsAddModalOpen(false);

        setPageNotification({
          type: "success",
          text: response.message || "User added successfully!",
        });
      } else {
        throw new Error(response.message || "Failed to add user");
      }
    } catch (error: any) {
      throw new Error(error?.message || "Failed to add user to organization");
    }
  };

  const handleUpdateUser = async (
    formData: UpdateUserAPIForm,
    targetUserId?: number
  ) => {
    if (targetUserId) {
      try {
        await updateOrgUserProfile(targetUserId, formData);
        setPageNotification({
          type: "success",
          text: "User profile updated successfully!",
        });
        await fetchUsers(false);
      } catch (error) {
        throw error;
      }
    }
  };

  const handleDeleteUser = (orgUniqueId: string, targetUserId: string) => {
    const user = data.find((u) => u.user_id === parseInt(targetUserId));
    const userName = user ? user.name : "this user";
    const userEmail = user ? user.email : "";

    setUserToDelete({
      orgUniqueId,
      targetUserId,
      userName,
      userEmail,
    });
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    setDeleteLoading(true);
    try {
      if (!organizationData?.id) {
        throw new Error("Missing organization information");
      }

      const response = await deleteOrgUser(
        Number(organizationData.id),
        Number(userToDelete.targetUserId)
      );

      if (response.status === "success") {
        await fetchUsers(false);

        // Close modal and reset state
        setIsDeleteModalOpen(false);
        setUserToDelete(null);

        // Show success message on page
        setPageNotification({
          type: "success",
          text: response.message || "User deleted successfully!",
        });

        // Scroll to top to show the success message
        window.scrollTo({ top: 0, behavior: "smooth" });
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

  const handleSaveRole = async (targetUserId: string | number) => {
    if (!user?.id) return;
    try {
      const payload = {
        role: tempRole,
        org_id: Number(organizationData?.id),
        target_user_id: Number(targetUserId),
        user_id: parseInt(user.id), // Include current user's ID if needed
      };
      setIsEditingRole(true);
      await updateOrgUserRole(payload);
      setData((prevData) =>
        prevData.map((user) =>
          user.user_id === Number(targetUserId)
            ? { ...user, role: tempRole }
            : user
        )
      );

      setEditingRole(null);
      setTempRole("");
      setIsEditingRole(false);

      setPageNotification({
        type: "success",
        text: "User role updated successfully!",
      });
    } catch (err: any) {
      setPageNotification({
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
      sortable: true,
      renderCell: (row: OrgUserData) =>
        row.email ? (
          <a
            href={`mailto:${row.email}`}
            className="text-primary hover:text-kitsa-navy underline"
          >
            {row.email}
          </a>
        ) : (
          <span className="text-muted-foreground">No email</span>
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
                className="border border-border rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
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
                onClick={() => handleSaveRole(String(row.user_id))}
                className="text-green-600 hover:text-green-800 p-1 disabled:text-muted-foreground disabled:cursor-not-allowed"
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
                className="text-red-600 hover:text-red-800 p-1 disabled:text-muted-foreground disabled:cursor-not-allowed"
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
                className="text-muted-foreground hover:text-primary p-1 opacity-0 group-hover:opacity-100 transition-opacity"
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
                    className={disabled ? "text-muted-foreground" : "text-primary"}
                  />
                ),
                onClick: () => handleClickEditUserProfile(row.user_id),
                ariaLabel: "edit-user-profile",
                disabled,
              },
              {
                icon: (
                  <DeleteOutlined
                    className={disabled ? "text-muted-foreground" : "text-red-500"}
                  />
                ),
                onClick: () =>
                  handleDeleteUser(String(row.org_uq_id), String(row.user_id)),
                ariaLabel: "user-delete",
                disabled,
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
      if (!organizationData?.id) {
        setPageNotification({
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
          org_id: Number(organizationData?.id),
          page: pagination.page - 1, // Convert to 0-based indexing
          limit: pagination.pageSize,
        }
        : {
          org_id: Number(organizationData?.id),
          role: getFilterValue("role"),
          email: getFilterValue("email"),
          name: getFilterValue("name"),
          page: pagination.page - 1, // Convert to 0-based indexing
          limit: pagination.pageSize,
        };

      // Remove undefined values to clean up the payload but ensure org_id is always included
      const cleanPayload = Object.fromEntries(
        Object.entries(payload).filter(
          ([key, value]) =>
            key === "org_id" || (value !== undefined && value !== "")
        )
      );

      const responseData = await getOrgUsers(
        cleanPayload as GetOrgUsersData
      );

      const organizations = responseData?.data?.organizations || [];
      const matchedOrg =
        organizations.find(
          (org: any) => Number(org?.org_id) === Number(organizationData?.id)
        ) || organizations[0];

      const users = matchedOrg?.users || [];

      // Transform users to match OrgUserData interface
      const transformedUsers: OrgUserData[] = users.map((u: any) => ({
        user_id: u.user_id,
        name: u.name,
        email: u.email,
        role: u.role,
        is_email_verified: u.is_email_verified,
        org_name: matchedOrg?.name ?? organizationData?.name,
        org_id: matchedOrg?.org_id ?? organizationData?.id,
        org_uq_id: matchedOrg?.org_uq_id ?? organizationData?.org_uq_id,
      }));

      setData(transformedUsers);

      setPagination((p) => ({
        ...p,
        total:
          responseData?.data?.pagination?.total_items ||
          responseData?.data?.pagination?.total_count ||
          0,
      }));
    } catch (err: any) {
      console.error("Error fetching users:", err);
      setPageNotification({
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
  let tableButtons: any[] = [];
  if (
    activeOrganization &&
    ["admin", "superadmin"].includes(activeOrganization.role)
  ) {
    tableButtons = [
      {
        icon: <PlusOutlined />,
        onClick: handleClickAddUser,
        ariaLabel: "add-user",
        title: "Add User",
        variant: "primary" as const,
        disabled: !["admin", "superadmin"].includes(
          activeOrganization?.role || ""
        ),
      },
    ];
  }

  return (
    <div className="flex-1 min-h-0">
      <div>
        <div className="mb-4 sm:mb-6 flex-shrink-0">
          <h2 className="text-lg font-medium text-foreground">
            Organization Users
          </h2>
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
      </div>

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
        userEmail={userToDelete?.userEmail || ""}
        loading={deleteLoading}
      />
    </div>
  );
}
