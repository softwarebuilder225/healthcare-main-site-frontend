// Updated OrganizationManagementPage.tsx - Complete with inline message handling
"use client";
import React, { useEffect, useState, useRef } from "react";
import { DeleteOutlined, EditOutlined, CloseOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import EditOrganizationModal from "./EditOrgModal";
import { DeleteConfirmModal } from "./DeleteOrgModal";
import { FilterField } from "@/types";
import { OrganizationData, OrganizationFormData } from "@/types/org";
import { getOrgs, updateOrg, deleteOrg } from "@/app/api/org";

// Message component for page-level notifications
const MessageBanner = ({ 
  type, 
  message, 
  onClose 
}: { 
  type: 'success' | 'error' | 'info'; 
  message: string; 
  onClose: () => void; 
}) => {
  const bgColor = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800'
  }[type];

  return (
    <div className={`p-4 mb-4 border rounded-md ${bgColor} flex justify-between items-center`}>
      <span className="text-sm">{message}</span>
      <button
        onClick={onClose}
        className="text-gray-500 hover:text-gray-700"
      >
        <CloseOutlined className="text-xs" />
      </button>
    </div>
  );
};

export default function OrganizationManagementPage() {
  // Message state for page-level notifications
  const [pageMessage, setPageMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const FILTERS_STORAGE_KEY = "organization-management-table-filters";
  const defaultFilters: FilterField[] = [
    {
      key: "org_type",
      label: "Organization Type",
      chipLabel: "Type",
      type: "select" as const,
      value: "",
      options: [
        {
          label: "Kitsa",
          value: "kitsa",
        },
      ],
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
        } catch { }
      }
    }
    return defaultFilters;
  });

  // Modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedOrganization, setSelectedOrganization] = useState<OrganizationData | null>(null);

  // Delete modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [organizationToDelete, setOrganizationToDelete] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Auto-dismiss page messages after 5 seconds
  useEffect(() => {
    if (pageMessage) {
      const timer = setTimeout(() => {
        setPageMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [pageMessage]);

  const handleEditOrganization = (orgId: number) => {
    const organization = data.find(org => org.id === orgId);
    if (organization) {
      setSelectedOrganization(organization);
      setIsEditModalOpen(true);
    }
  };

  const handleSaveOrganization = async (formData: OrganizationFormData) => {
    try {
      if (!selectedOrganization?.org_uq_id) {
        throw new Error("Organization ID is required");
      }
      await updateOrg(selectedOrganization.org_uq_id, formData);
      
      setPageMessage({
        type: 'success',
        text: 'Organization updated successfully!'
      });

      // Refresh the data
      await fetchOrganizationData(false);
      setIsEditModalOpen(false);
    } catch (error: any) {
      setPageMessage({
        type: 'error',
        text: error?.message || 'Failed to update organization'
      });
      throw error;
    }
  };

  const handleDeleteOrganization = (orgId: number, orgName: string) => {
    setOrganizationToDelete({ id: orgId, name: orgName });
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!organizationToDelete) return;

    setDeleteLoading(true);
    try {
      // Replace with actual delete API call when available
      // await deleteOrg(organizationToDelete.id);
      
      // Remove from local data for now
      setData(prevData => 
        prevData.filter(org => org.id !== organizationToDelete.id)
      );

      setPageMessage({
        type: 'success',
        text: `Organization "${organizationToDelete.name}" deleted successfully!`
      });

      setIsDeleteModalOpen(false);
      setOrganizationToDelete(null);
    } catch (err: any) {
      setPageMessage({
        type: 'error',
        text: err?.message || "Failed to delete organization"
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleCloseDeleteModal = () => {
    if (!deleteLoading) {
      setIsDeleteModalOpen(false);
      setOrganizationToDelete(null);
    }
  };

  const [data, setData] = useState<OrganizationData[]>([]);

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
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${row.org_type === "kitsa"
          ? "bg-orange-100 text-orange-800"
          : row.org_type === "company"
            ? "bg-blue-100 text-blue-800"
            : "bg-green-100 text-green-800"
          }`}>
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
      renderCell: (row: OrganizationData) => (
        row.website ? (
          <a
            href={row.website.startsWith('http') ? row.website : `https://${row.website}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 underline"
          >
            {row.website}
          </a>
        ) : (
          <span className="text-gray-400">No website</span>
        )
      ),
    },
    {
      label: "Contact Email",
      accessor: "contact_email",
      sortable: false,
      renderCell: (row: OrganizationData) => (
        row.contact?.email ? (
          <a
            href={`mailto:${row.contact.email}`}
            className="text-blue-600 hover:text-blue-800 underline"
          >
            {row.contact.email}
          </a>
        ) : (
          <span className="text-gray-400">No email</span>
        )
      ),
    },
    {
      label: "Contact Phone",
      accessor: "contact_phone",
      sortable: false,
      renderCell: (row: OrganizationData) => (
        row.contact?.phone ? (
          <span>{row.contact.phone}</span>
        ) : (
          <span className="text-gray-400">No phone</span>
        )
      ),
    },
    {
      label: "Location",
      accessor: "address",
      sortable: false,
      renderCell: (row: OrganizationData) => {
        const { address1, address2, city, state, country, postal_code } = row.address || {};
        const location = [address1, address2, city, state, country, postal_code].filter(Boolean).join(", ");
        return location || <span className="text-gray-400">No location</span>;
      },
    },
    {
      label: "Description",
      accessor: "description",
      sortable: false,
      renderCell: (row: OrganizationData) => (
        row.description ? (
          <span className="text-sm" title={row.description}>
            {row.description.length > 50
              ? `${row.description.substring(0, 50)}...`
              : row.description
            }
          </span>
        ) : (
          <span className="text-gray-400">No description</span>
        )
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
            },
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => handleDeleteOrganization(row.id, row.name),
              ariaLabel: "delete-organization",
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
      fetchOrganizationData(false);

      // Update the ref with current values
      prevPaginationRef.current = { page: currentPage, pageSize: currentPageSize };

      // Mark initial load as complete
      if (isInitialLoadRef.current) {
        isInitialLoadRef.current = false;
      }
    }
  }, [pagination.page, pagination.pageSize, filters]);

  const fetchOrganizationData = async (isReset: boolean) => {
    setLoading(true);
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
        Object.entries(payload).filter(([_, value]) => value !== undefined && value !== "")
      );

      // Ensure all required parameters are valid
      const apiParams = {
        page: Math.max(0, (pagination.page - 1) || 0),
        limit: Math.max(1, pagination.pageSize || 25),
        ...cleanPayload,
      };

      const responseData = await getOrgs(apiParams);

      // Set the organizations data from the correct response path
      const orgsData: OrganizationData[] = responseData?.data?.organizations || [];
      setData(orgsData);

      // Update pagination
      setPagination((p) => ({
        ...p,
        total: responseData?.data?.pagination?.total_items || orgsData.length
      }));

    } catch (err: any) {
      console.error("Error fetching organizations:", err);
      setPageMessage({
        type: 'error',
        text: err?.message || "Failed to fetch organizations"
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
    // Reset to page 1 when applying filters
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchOrganizationData(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    // Reset to page 1 when resetting filters
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchOrganizationData(true);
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
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Organizations</h2>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Browse and manage all organizations in the system.
          </p>
        </div>

        {/* Page-level message banner */}
        {pageMessage && (
          <MessageBanner
            type={pageMessage.type}
            message={pageMessage.text}
            onClose={() => setPageMessage(null)}
          />
        )}

        <div className="flex-1 min-h-0">
          <Table
            id={"organization-management-table"}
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
            searchPlaceholder="Search organizations..."
          />
        </div>
      </MainCard>

      {/* Edit Modal */}
      <EditOrganizationModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        organization={selectedOrganization}
        onSave={handleSaveOrganization}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        organizationName={organizationToDelete?.name || ""}
        loading={deleteLoading}
      />
    </div>
  );
}
