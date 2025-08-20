"use client";
import React, { useEffect, useState, useRef } from "react";
import { EditOutlined, PlusOutlined, DeleteOutlined } from "@ant-design/icons";

import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { InlineMessage } from "@/components/ui/InlineMessage";
import OrganizationModal from "./AddEditOrgModal";
import { DeleteConfirmModal } from "./DeleteOrgModal";
import { FilterField } from "@/types";
import {
  OrganizationData,
  OrganizationFormData,
  OrganizationInfo,
} from "@/types/org";
import {
  getOrgs,
  addOrg,
  updateOrg,
  deleteOrg,
} from "@/app/api/kitsa-admin/org";
import { websiteGeneralFilterValues } from "@/app/api/common";
import { convertSingleOptions } from "@/utils";

export default function OrganizationManagementPage() {
  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  const FILTERS_STORAGE_KEY = "organization-management-table-filters";
  const defaultFilters: FilterField[] = [
    {
      key: "org_type",
      label: "Organization Type",
      chipLabel: "Type",
      type: "select" as const,
      value: "",
      options: [],
    },
    {
      key: "name",
      label: "Organization Name",
      chipLabel: "Name",
      type: "text" as const,
      value: "",
    },
    {
      key: "website",
      label: "Website",
      chipLabel: "Website",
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

  // Modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedOrganization, setSelectedOrganization] =
    useState<OrganizationData | null>(null);
  const [organizationToDelete, setOrganizationToDelete] = useState<{
    id: string | number;
    name: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Message state
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  // Clear messages when user interacts with components
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  const handleEditOrganization = (orgId: number) => {
    clearMessage(); // Clear any existing messages
    const organization = data.find((org) => org.id === orgId);
    if (organization) {
      setSelectedOrganization(organization);
      setIsEditModalOpen(true);
    }
  };

  const handleAddOrganization = () => {
    clearMessage(); // Clear any existing messages
    setIsAddModalOpen(true);
  };

  const handleSaveOrganization = async (formData: OrganizationFormData) => {
    try {
      clearMessage(); // Clear any existing messages

      if (!selectedOrganization?.org_uq_id) {
        const response = await addOrg(formData);
        console.log("Organization added successfully", response);
        setMessage("Organization added successfully!");
        setMessageType("success");
      } else {
        await updateOrg(selectedOrganization.org_uq_id, formData);
        setMessage("Organization updated successfully!");
        setMessageType("success");
      }

      // Refresh the data
      await fetchOrganizationData(false);

      // Clear success message after 3 seconds
      setTimeout(() => {
        clearMessage();
      }, 3000);
    } catch (error) {
      console.error("Save organization error:", error);

      let errorMessage = "Failed to save organization. Please try again.";

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes("network")) {
          errorMessage =
            "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes("validation")) {
          errorMessage =
            "Please check your organization information and try again.";
        } else if (error.message.toLowerCase().includes("duplicate")) {
          errorMessage = "An organization with this name already exists.";
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType("error");
      throw error;
    }
  };

  const handleDeleteOrganization = (
    orgId: string | number,
    orgName: string
  ) => {
    clearMessage(); // Clear any existing messages
    setOrganizationToDelete({ id: orgId, name: orgName });
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!organizationToDelete) return;

    try {
      setIsDeleting(true);
      clearMessage();

      await deleteOrg(String(organizationToDelete.id));

      setMessage(
        `Organization "${organizationToDelete.name}" deleted successfully.`
      );
      setMessageType("success");

      // After successful API call, refresh the data
      await fetchOrganizationData(false);

      // Close the modal and reset state
      setIsDeleteModalOpen(false);
      setOrganizationToDelete(null);

      // Clear success message after 3 seconds
      setTimeout(() => {
        clearMessage();
      }, 3000);
    } catch (err: any) {
      console.error("Delete organization error:", err);

      let errorMessage =
        err.message ||
        `Failed to delete organization "${organizationToDelete.name}". Please try again.`;

      setMessage(errorMessage);
      setMessageType("error");

      // Close the modal on error too
      setIsDeleteModalOpen(false);
      setOrganizationToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const isDeletingDisabled = (row: OrganizationData) => {
    // Disable delete button for kitsa organization type
    if (row.org_type === "kitsa") return true;
    // Disable delete button if the user is not an admin or superadmin of the active organization
    if (
      !activeOrganization?.id ||
      !["admin", "superadmin"].includes(activeOrganization.role)
    )
      return true;
    // Disable delete button if the organization is the active one
    if (row.org_uq_id === activeOrganization.org_uq_id) return true;
    return false;
  };

  const [data, setData] = useState<OrganizationData[]>([]);
  const [allOrgs, setAllOrgs] = useState<any[]>([]);

  // Helper function to determine if editing should be disabled for an org
  const isEditingDisabled = (row: OrganizationData) => {
    if (!activeOrganization?.id) return true;
    return !["admin", "superadmin"].includes(activeOrganization.role);
  };

  // Updated columns to match the organization data structure
  const columns = [
    {
      label: "Organization Name",
      accessor: "name",
      sortable: true,
    },
    {
      label: "Type",
      accessor: "org_type",
      sortable: true,
      renderCell: (row: OrganizationData) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            row.org_type === "kitsa"
              ? "bg-orange-100 text-orange-800"
              : "bg-blue-100 text-blue-800"
          }`}
        >
          {row.org_type}
        </span>
      ),
    },
    {
      label: "Organization ID",
      accessor: "org_uq_id",
      sortable: true,
    },
    {
      label: "Website",
      accessor: "website",
      sortable: true,
      renderCell: (row: OrganizationData) =>
        row.website ? (
          <a
            href={
              row.website.startsWith("http")
                ? row.website
                : `https://${row.website}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 underline"
          >
            {row.website}
          </a>
        ) : (
          <span className="text-gray-400">No website</span>
        ),
    },
    {
      label: "Contact Email",
      accessor: "contact_email",
      sortable: false,
      renderCell: (row: OrganizationData) =>
        row.contact?.email ? (
          <a
            href={`mailto:${row.contact.email}`}
            className="text-blue-600 hover:text-blue-800 underline"
          >
            {row.contact.email}
          </a>
        ) : (
          <span className="text-gray-400">No email</span>
        ),
    },
    {
      label: "Contact Phone",
      accessor: "contact_phone",
      sortable: false,
      renderCell: (row: OrganizationData) =>
        row.contact?.phone ? (
          <span>{row.contact.phone}</span>
        ) : (
          <span className="text-gray-400">No phone</span>
        ),
    },
    {
      label: "Location",
      accessor: "address",
      sortable: false,
      renderCell: (row: OrganizationData) => {
        const { address1, address2, city, state, country, postal_code } =
          row.address || {};
        const location = [address1, address2, city, state, country, postal_code]
          .filter(Boolean)
          .join(", ");
        return location || <span className="text-gray-400">No location</span>;
      },
    },
    {
      label: "Description",
      accessor: "description",
      sortable: false,
      renderCell: (row: OrganizationData) =>
        row.description ? (
          <span className="text-sm" title={row.description}>
            {row.description.length > 50
              ? `${row.description.substring(0, 50)}...`
              : row.description}
          </span>
        ) : (
          <span className="text-gray-400">No description</span>
        ),
    },
    {
      label: "Actions",
      accessor: "action",
      renderCell: (row: OrganizationData) => (
        <ActionCell
          buttons={[
            {
              icon: <EditOutlined className="text-blue-500" />,
              onClick: () => handleEditOrganization(row.id),
              ariaLabel: "edit-organization",
              disabled: isEditingDisabled(row),
            },
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => handleDeleteOrganization(row.org_uq_id, row.name),
              ariaLabel: "delete-organization",
              disabled: isDeletingDisabled(row),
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
    const shouldFetch =
      isInitialLoadRef.current ||
      currentPage !== prevPage ||
      currentPageSize !== prevPageSize;

    if (shouldFetch) {
      fetchOrganizationData(false);

      // Update the ref with current values
      prevPaginationRef.current = {
        page: currentPage,
        pageSize: currentPageSize,
      };

      // Mark initial load as complete
      if (isInitialLoadRef.current) {
        isInitialLoadRef.current = false;
      }
    }
  }, [pagination.page, pagination.pageSize, filters]);

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchOrganizationData(false), fetchAllOrgs()]);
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
      await fetchOrganizationData(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchAllOrgs = async () => {
    try {
      // Ensure all required parameters are valid
      if (!activeOrganization?.org_uq_id) {
        throw new Error("Active organization ID is required");
      }

      const apiParams = {
        kitsa_admin: ["admin", "superadmin"].includes(activeOrganization.role),
        module: "user_management",
      };
      const response = await websiteGeneralFilterValues(apiParams);

      const uniqueOrgTypes = Array.from(
        new Set((response?.organizations || []).map((org: any) => org.org_type))
      );

      const orgTypeOptions = uniqueOrgTypes.map((orgType: any) => ({
        label: orgType.charAt(0).toUpperCase() + orgType.slice(1), // Capitalize first letter
        value: orgType,
      }));

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "org_type":
              return {
                ...f,
                options: orgTypeOptions,
              };
            default:
              return f;
          }
        })
      );
      setAllOrgs(orgTypeOptions);
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch organizations.");
    }
  };

  const fetchOrganizationData = async (isReset: boolean) => {
    setLoading(true);
    clearMessage(); // Clear any existing messages when fetching data

    try {
      // Helper function to extract filter values properly
      const getFilterValue = (key: string, defaultValue: any = "") => {
        const filter = filters.find((f) => f.key === key);
        if (!filter) return defaultValue;

        // Handle select filters - return the selected value
        if (filter.type === "select") {
          return filter.value || defaultValue;
        }

        // Handle text filters - return string value
        return filter.value || defaultValue;
      };

      const payload = isReset
        ? {
            org_type: undefined,
            name: undefined,
            website: undefined,
          }
        : {
            org_type: getFilterValue("org_type", undefined),
            name: getFilterValue("name", undefined),
            website: getFilterValue("website", undefined),
          };

      // Remove undefined values from payload
      const cleanPayload = Object.fromEntries(
        Object.entries(payload).filter(
          ([_, value]) => value !== undefined && value !== ""
        )
      );

      // Ensure all required parameters are valid
      const apiParams = {
        page: Math.max(0, pagination.page - 1 || 0),
        limit: Math.max(1, pagination.pageSize || 25),
        kitsa_admin: true,
        module: "organization_management",
        ...cleanPayload,
      };

      const responseData = await getOrgs(apiParams);

      // Set the organizations data from the correct response path
      const orgsData: OrganizationData[] =
        responseData?.data?.organizations || [];
      setData(orgsData);

      // Update pagination
      setPagination((p) => ({
        ...p,
        total: responseData?.data?.pagination?.total_items || orgsData.length,
      }));
    } catch (err: any) {
      console.error("Error fetching organizations:", err);

      let errorMessage =
        err.message || "Failed to load organizations. Please try again.";

      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    clearMessage(); // Clear messages when filters change
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    clearMessage(); // Clear messages when applying filters
    // Reset to page 1 when applying filters
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchOrganizationData(false);
  };

  const handleResetFilters = async () => {
    clearMessage(); // Clear messages when resetting filters
    setFilters(
      defaultFilters.map((f) => ({
        ...f,
        options: f.key === "org_type" ? allOrgs : f.options,
      }))
    );
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    // Reset to page 1 when resetting filters
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchOrganizationData(true);
  };

  const handleRemoveFilter = (key: string) => {
    clearMessage(); // Clear messages when removing filters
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

  // Handle search changes
  const handleSearch = (searchValue: string) => {
    clearMessage(); // Clear messages when searching
    setSearch(searchValue);
  };

  // Define the Add buttons for the table
  const tableButtons = [
    {
      icon: <PlusOutlined />,
      onClick: handleAddOrganization,
      ariaLabel: "add-organization",
      title: "Add New",
      variant: "primary" as const,
      disabled:
        !["admin", "superadmin"].includes(activeOrganization.role) ||
        !activeOrganization?.id,
    },
  ];

  return (
    <div className="flex-1 min-h-0">
      {" "}
      {/* min-h-0 prevents flex overflow */}
      <div className="mb-4 sm:mb-6 flex-shrink-0">
        <h2 className="text-lg font-medium text-gray-800">
          Organization Management
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Browse and manage organizations in the system.
        </p>
      </div>
      {/* Display message */}
      {message && messageType && (
        <InlineMessage
          type={messageType}
          message={message}
          onClose={clearMessage}
        />
      )}
      <div className="flex-1 min-h-0">
        <Table
          id={"organization-management-table"}
          columns={columns}
          data={data}
          loading={loading}
          searchValue={search}
          onSearch={handleSearch}
          pagination={pagination}
          filters={filters}
          buttons={tableButtons}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
          searchPlaceholder="Search organizations..."
        />
      </div>
      {/* Edit Modal */}
      <OrganizationModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        organization={selectedOrganization}
        onSave={handleSaveOrganization}
      />
      {/* Add Modal */}
      <OrganizationModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        organization={null}
        onSave={handleSaveOrganization}
        mode="add"
      />
      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setOrganizationToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        organizationName={organizationToDelete?.name || ""}
        loading={isDeleting}
      />
    </div>
  );
}
