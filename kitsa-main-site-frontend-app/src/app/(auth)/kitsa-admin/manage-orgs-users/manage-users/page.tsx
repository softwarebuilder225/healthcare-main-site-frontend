// Updated UserManagementPage.tsx - Complete with inline message handling and edit permissions
"use client";
import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DeleteOutlined,
  EditOutlined,
  CheckOutlined,
  CloseOutlined,
  LoadingOutlined,
  PlusOutlined,
} from "@ant-design/icons";

import Table from "@/components/ui/table/Table";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { useAuth } from "@/components/contexts/AuthContext";
import AddUserModal from "./AddUserModal";
import EditUserModal from "./EditUserModal";
import { DeleteOrgUserModal } from "./DeleteOrgUserModal";
import { DeleteUserModal } from "./DeleteUserModal";
import { FilterField } from "@/types";
import {
  AdminAddUserForm,
  AdminUpdateUserForm,
  OrgUserData,
} from "@/types/org";
import {
  getOrgUsers,
  addOrgUser,
  deleteOrgUser,
  updateOrgUserRole,
  updateOrgUserProfile,
  deleteUser,
} from "@/app/api/kitsa-admin/users";
import { websiteGeneralFilterValues } from "@/app/api/common";
import { SelectOption } from "@/types/sites/site-finder";
import { USER_ROLE_TYPES } from "@/constants";
import { showSuccessToast } from "@/components/ui/Toast";

export default function UserManagementPage() {
  const pathname = usePathname();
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
      key: "org_id",
      label: "Organization",
      chipLabel: "Organization",
      type: "select" as const,
      value: "",
      options: [],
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
  const [isRemoveOrgUserModalOpen, setIsRemoveOrgUserModalOpen] =
    useState(false);
  const [userToDeleteFromOrg, setUserToDeleteFromOrg] = useState<{
    orgId: number;
    targetUserId: number;
    userName: string;
    userEmail: string;
  } | null>(null);
  const [deleteOrgUserLoading, setDeleteOrgUserLoading] = useState(false);

  const [isRemoveUserModalOpen, setIsRemoveUserModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<{
    targetUserId: number;
    userName: string;
    userEmail: string;
  } | null>(null);
  const [deleteUserLoading, setDeleteUserLoading] = useState(false);

  // State for managing role editing
  const [editingRole, setEditingRole] = useState<{
    targetUserId: number;
    currentRole: string;
    org_uq_id: string;
  } | null>(null);
  const [isEditingRole, setIsEditingRole] = useState(false);
  const [tempRole, setTempRole] = useState<string>("");

  const [data, setData] = useState<OrgUserData[]>([]);
  const [filteredData, setFilteredData] = useState<OrgUserData[]>([]);
  const [allOrgs, setAllOrgs] = useState<SelectOption[]>([]);

  const [selectedRows, setSelectedRows] = useState<Record<number, boolean>>({});

  const isEditDeleteDisabled = (row: OrgUserData) => {
    if (!activeOrganization?.id) return true;
    if (row.org_name === "No Organization") return true; // Cannot edit users without organization

    if ((row.org_name || "").toLowerCase() === "kitsa") {
      if (row.role === "superadmin") return true;
      if (row.role === "admin") return activeOrganization.role !== "superadmin"; // Only allow editing if the current user is not an admin or superadmin
      return !["admin", "superadmin"].includes(activeOrganization.role);
    } else {
      return !["admin", "superadmin"].includes(activeOrganization.role);
    }
  };

  // const isRoleAndRemoveDisabled = (row: OrgUserData) => {
  //   if (!activeOrganization?.id) return true;
  //   if (row.org_uq_id === "no_org_uq_id") return true;
  //   if (user?.id && row.user_id === Number(user?.id)) return true; // Cannot edit/delete self

  //   if (row.org_uq_id === "kitsa") {
  //     if (row.role === "superadmin") return true;
  //     if (row.role === "admin") return activeOrganization.role !== "superadmin";
  //     return !["admin", "superadmin"].includes(activeOrganization.role);
  //   } else {
  //     return !["admin", "superadmin"].includes(activeOrganization.role);
  //   }
  // };

  // Helper function to get available roles for a user
  const getAvailableRoles = (row: OrgUserData) => {
    if (!activeOrganization?.id) return [];
    if (row.org_name === "No Organization") return []; // No roles available for users without organization

    if (row.org_uq_id === "kitsa") {
      if (["admin", "superadmin"].includes(activeOrganization.role)) {
        return USER_ROLE_TYPES.filter((role) => role.value !== "superadmin");
      } else {
        return [];
      }
    } else {
      return USER_ROLE_TYPES;
    }
  };

  useEffect(() => {
    setSelectedRows({});
  }, [filteredData]);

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

  const handleAddUser = async (formData: AdminAddUserForm) => {
    try {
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

  const handleRemoveUserOrg = (orgId: number, targetUserId: number) => {
    const user = data.find((u) => u.user_id === targetUserId);
    const userName = user ? user.name : "this user";
    const userEmail = user ? user.email : "";

    setUserToDeleteFromOrg({
      orgId,
      targetUserId,
      userName,
      userEmail,
    });
    setIsRemoveOrgUserModalOpen(true);
  };

  const handleConfirmDeleteOrgUser = async () => {
    if (!userToDeleteFromOrg) return;

    setDeleteOrgUserLoading(true);
    try {
      const response = await deleteOrgUser(
        userToDeleteFromOrg.orgId,
        userToDeleteFromOrg.targetUserId
      );

      if (response.status === "success") {
        if (user?.id && Number(user.id) === userToDeleteFromOrg.targetUserId) {
          await fetchUserOrgData(user.id.toString());
          location.reload(); // Reload to update user data in context
        } else {
          // Update the data state
          await fetchUsers(false);

          // Close modal and clear state
          setIsRemoveOrgUserModalOpen(false);
          setUserToDeleteFromOrg(null);

          // Show success message on the main page
          setPageMessage({
            type: "success",
            text: response.message || "User deleted successfully!",
          });

          // Scroll to top to show the success message
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } else {
        // If response status is not success, throw error to be caught below
        throw new Error(response.message || "Failed to delete user");
      }
    } catch (err: any) {
      // Re-throw the error so the modal can catch it and display the error message
      throw new Error(err.message || "Failed to delete user");
    } finally {
      setDeleteOrgUserLoading(false);
    }
  };

  const handleCloseDeleteOrgUserModal = () => {
    setIsRemoveOrgUserModalOpen(false);
    setUserToDeleteFromOrg(null);
  };

  const handleRemoveUser = (targetUserId: number) => {
    const selectedUserIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedUserIds.length === 0) return;

    const user = filteredData[Number(selectedUserIds[0])];

    const userName = user ? user.name : "this user";
    const userEmail = user ? user.email : "";

    setUserToDelete({
      targetUserId: user.user_id,
      userName,
      userEmail,
    });
    setIsRemoveUserModalOpen(true);
  };

  const handleConfirmDeleteUser = async () => {
    if (!userToDelete) return;

    setDeleteUserLoading(true);
    try {
      const response = await deleteUser(userToDelete.targetUserId);
      if (response?.status === "success") {
        setData((prevData) =>
          prevData.filter((user) => user.user_id !== userToDelete.targetUserId)
        );
        setFilteredData((prevData) =>
          prevData.filter((user) => user.user_id !== userToDelete.targetUserId)
        );
        showSuccessToast(
          response?.message ||
          "User has been completely removed from the system"
        );
        handleCloseDeleteUserModal();
        setSelectedRows({});
      }
    } catch (err: any) {
      throw new Error(err.message || "Failed to delete user");
    } finally {
      setDeleteUserLoading(false);
    }
  };

  const handleCloseDeleteUserModal = () => {
    setIsRemoveUserModalOpen(false);
    setUserToDelete(null);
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
    targetUserId: number,
    orgId: number,
    orgUqId: string
  ) => {
    if (!user) return;

    try {
      const payload = {
        role: tempRole,
        org_id: orgId,
        target_user_id: Number(targetUserId),
        user_id: user.id, // Include current user's ID if needed
      };
      setIsEditingRole(true);
      await updateOrgUserRole(payload);
      setData((prevData) =>
        prevData.map((user) =>
          user.user_id === Number(targetUserId) && user.org_uq_id === orgUqId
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
                onClick={() =>
                  handleSaveRole(
                    Number(row.user_id),
                    Number(row.org_id),
                    String(row.org_uq_id)
                  )
                }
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
      label: "Organization",
      accessor: "org_name",
      sortable: true,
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
        const showDeleteButton = row.org_name !== "No Organization";

        const buttons = [
          {
            icon: (
              <EditOutlined
                className={disabled ? "text-muted-foreground" : "text-primary"}
              />
            ),
            onClick: () => handleClickEditUserProfile(row.user_id),
            ariaLabel: "edit-user-profile",
            disabled: isEditDeleteDisabled(row),
          },
        ];

        // Only add delete button if organization name is not "No Organization"
        if (showDeleteButton) {
          buttons.push({
            icon: (
              <DeleteOutlined
                className={disabled ? "text-muted-foreground" : "text-red-500"}
              />
            ),
            onClick: () =>
              handleRemoveUserOrg(Number(row.org_id), Number(row.user_id)),
            ariaLabel: "remove-user-from-org",
            disabled: isEditDeleteDisabled(row),
          });
        }

        return <ActionCell buttons={buttons} />;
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
    fetchOrganizations();
  }, []);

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

  const fetchOrganizations = async () => {
    try {
      const response = await websiteGeneralFilterValues({
        module: "all_org_list",
      });

      const orgsData = response?.organizations || [];
      const orgOptions: SelectOption[] = orgsData.map((org: any) => ({
        value: org.org_id,
        label: org.name,
      }));

      setAllOrgs(orgOptions);

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "org_id":
              return {
                ...f,
                options: orgOptions,
              };
            default:
              return f;
          }
        })
      );
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch organizations.");
    }
  };

  // Function to flatten organization data into user array
  const flattenUserData = (organizations: any[]) => {
    const users: OrgUserData[] = [];

    organizations.forEach((org) => {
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
            org_uq_id: org.org_uq_id,
          });
        });
      }
    });

    return users;
  };

  const fetchUsers = async (isReset: boolean) => {
    setLoading(true);
    try {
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
          role: undefined,
          email: undefined,
          name: undefined,
          org_id: undefined,
        }
        : {
          role: getFilterValue("role"),
          email: getFilterValue("email"),
          name: getFilterValue("name"),
          org_id: getFilterValue("org_id"),
        };

      const cleanPayload = Object.fromEntries(
        Object.entries(payload).filter(
          ([_, value]) => value !== undefined && value !== ""
        )
      );

      const responseData = await getOrgUsers({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...cleanPayload,
        kitsa_admin: true,
      });

      const flattenedUsers = flattenUserData(
        responseData.data.organizations || []
      );
      setData(flattenedUsers);

      setPagination((p) => ({
        ...p,
        total: responseData.data.pagination.total_items,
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
    setFilters(
      defaultFilters.map((f) => ({
        ...f,
        options: f.key === "org_id" ? allOrgs : f.options,
      }))
    );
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

  const handleRowSelectionChange = (
    newSelectedRows: Record<number, boolean>
  ) => {
    setSelectedRows(newSelectedRows);
  };

  const isDeleteButtonEnabled = () => {
    const selectedUserIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedUserIds.length === 0) return false; // No selection

    // Check if any selected user belongs to an organization (not "No Organization")
    const hasUserWithOrg = selectedUserIds.some((userId) => {
      const user = filteredData[Number(userId)];
      return user && user.org_name !== "No Organization";
    });

    // Only enable if ALL selected users have "No Organization"
    return !hasUserWithOrg;
  };

  const isAddUserDisabled =
    !["admin", "superadmin"].includes(activeOrganization.role) ||
    !activeOrganization?.id;

  const tableButtons = [
    {
      icon: <DeleteOutlined />,
      onClick: () => handleRemoveUser(0),
      ariaLabel: "delete-user",
      title: "Delete User",
      variant: "ghost" as const,
      disabled: !isDeleteButtonEnabled(),
    },
  ];

  const tabs = [
    { name: "Organization Management", href: "/kitsa-admin/manage-orgs-users/manage-orgs" },
    { name: "Users Management", href: "/kitsa-admin/manage-orgs-users/manage-users" },
  ];

  return (
    <>
      <PageHeader
        label="Organizations & Users"
        title="User Management"
        actions={
          <Button
            title="New User"
            size="sm"
            startIcon={<PlusOutlined />}
            onClick={handleClickAddUser}
            disabled={isAddUserDisabled}
            className="gap-1.5 rounded-full bg-gradient-to-r from-[hsl(210_65%_57%)] to-[hsl(160_35%_52%)] px-5 text-xs text-white shadow-sm hover:opacity-95 disabled:opacity-50"
          />
        }
      />
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <div className="border-b border-border/70 mb-2 md:mb-4">
          <div className="flex min-w-0 items-end justify-center gap-8 overflow-x-auto">
            {tabs.map((tab) => (
              <Link key={tab.name} href={tab.href}>
                <span
                  className={`relative inline-flex h-10 shrink-0 items-center px-1 text-sm transition-colors cursor-pointer ${pathname?.startsWith(tab.href)
                    ? "border-b-2 border-primary font-bold text-primary"
                    : "font-semibold text-muted-foreground hover:text-foreground"
                    }`}
                >
                  {tab.name}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Page-level message banner */}
        {pageMessage && (
          <InlineMessage
            type={pageMessage.type}
            message={pageMessage.text}
            onClose={() => setPageMessage(null)}
          />
        )}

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
            selectableRows={true}
            isMultipleSelectable={false}
            selectedRows={selectedRows}
            onRowSelectionChange={handleRowSelectionChange}
            onFilteredDataChange={setFilteredData}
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

      {/* Delete Organization User Modal */}
      <DeleteOrgUserModal
        isOpen={isRemoveOrgUserModalOpen}
        onClose={handleCloseDeleteOrgUserModal}
        onConfirm={handleConfirmDeleteOrgUser}
        userName={userToDeleteFromOrg?.userName || ""}
        userEmail={userToDeleteFromOrg?.userEmail || ""}
        loading={deleteOrgUserLoading}
      />

      {/* Delete User Modal */}
      <DeleteUserModal
        isOpen={isRemoveUserModalOpen}
        onClose={handleCloseDeleteUserModal}
        onConfirm={handleConfirmDeleteUser}
        userName={userToDelete?.userName || ""}
        userEmail={userToDelete?.userEmail || ""}
        loading={deleteUserLoading}
      />
    </>
  );
}
