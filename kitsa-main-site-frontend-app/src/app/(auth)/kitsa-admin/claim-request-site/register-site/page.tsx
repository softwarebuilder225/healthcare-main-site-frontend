"use client";
import React, { useCallback, useEffect, useState } from "react";
import {
  DeleteOutlined,
  PlusOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import { FilterField } from "@/types";
import { websiteGeneralFilterValues } from "@/app/api/common";
import {
  approveSiteRegisterRequest,
  rejectSiteRegisterRequest,
  createSite,
  createSiteRegisterRequest,
  deleteSiteRegisterRequest,
  filterSiteRegisterRequests,
  updatedSiteRegisterRequest,
} from "@/app/api/kitsa-admin/claim-request-site/register-site";
import ConfirmModal from "@/components/SharedComponent/modals/ConfirmModal";

import {
  RegisterSiteRequest,
  RegisterSiteRequestForm,
} from "@/types/managed_sites/site_register";
import NewSiteRegistrationModal from "./NewRegisterSiteModal";
import { OrganizationInfo } from "@/types/org";
import RegisterSiteDetailsModal from "./RegisterSiteDetailsModal";

export default function KitsaAdminRegisterSitePage() {
  const FILTERS_STORAGE_KEY = "register-site-table-filters";
  const [showNewModal, setShowNewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedRequest, setSelectedRequest] =
    useState<RegisterSiteRequest | null>(null);
  const [organizations, setOrganizations] = useState<OrganizationInfo[]>([]);

  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });

  const defaultFilters: FilterField[] = [
    {
      key: "status",
      label: "Status",
      chipLabel: "Status",
      type: "text" as const,
      value: "",
      options: [
        { label: "New Request", value: "new_request" },
        { label: "In Review", value: "in_review" },
        { label: "Approved", value: "approved" },
        { label: "Rejected", value: "rejected" },
      ],
    },
    {
      key: "search_query",
      label: "Keyword",
      chipLabel: "keyword",
      type: "text" as const,
      value: "",
    },
  ];

  const availableStatus = [
    {
      label: "New Request",
      value: "new_request",
    },
    {
      label: "In Review",
      value: "in_review",
    },
    {
      label: "Approved",
      value: "approved",
    },
    {
      label: "Rejected",
      value: "rejected",
    },
  ];

  const [filters, setFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          console.error(
            "Failed to parse stored filters, using default filters"
          );
          return defaultFilters;
        }
      }
    }
    return defaultFilters;
  });

  const tableButtons = [
    {
      icon: <PlusOutlined />,
      onClick: () => setShowNewModal(true),
      ariaLabel: "add-pipeline",
      title: "Add New",
      variant: "primary" as const,
    },
  ];

  const [data, setData] = useState<any[]>([]);
  const columns = [
    {
      label: "Name",
      accessor: "site_name",
      sortable: true,
    },
    {
      label: "Contact Name",
      accessor: "contact_name",
      sortable: true,
    },
    {
      label: "Contact Email",
      accessor: "contact_email",
      sortable: true,
    },
    {
      label: "Contact Phone",
      accessor: "contact_phone",
      sortable: true,
    },
    {
      label: "Role",
      accessor: "role",
      sortable: true,
    },
    {
      label: "Address",
      accessor: "site_address",
      sortable: true,
      hidden: true,
    },
    {
      label: "City",
      accessor: "site_city",
      sortable: true,
      hidden: true,
    },
    {
      label: "State",
      accessor: "site_state",
      sortable: true,
      hidden: true,
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: any) => (
        <StatusCell
          row={row}
          api={updatedSiteRegisterRequest}
          buildPayload={(row, status) => ({
            request_id: row.id,
            status,
          })}
          availableStatus={availableStatus}
        />
      ),
      sortable: true,
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <TagCell
          row={row}
          api={updatedSiteRegisterRequest}
          buildPayload={(row: any, tags: any) => ({
            request_id: row.id,
            tags: tags,
          })}
          tagOptions={[]}
          onSave={onEdit}
          volunteerListNames={row.tags}
        />
      ),
      width: "300px",
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <NoteCell
          row={row}
          value={value}
          api={updatedSiteRegisterRequest}
          buildPayload={(row, notes) => ({
            request_id: row.id,
            notes: notes,
          })}
        />
      ),
      sortable: true,
      width: "300px",
    },
    {
      label: "Actions",
      accessor: "action",
      renderCell: (row: RegisterSiteRequest) => (
        <ActionCell
          buttons={[
            // Approve button - only show if status is not already approved
            {
              icon: <InfoCircleOutlined className="text-green-500" />,
              onClick: () => {
                setSelectedRequest(row);
                setShowDetailsModal(true);
              },
              ariaLabel: "request-details",
              title: "Review the request",
            },

            // Delete button
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => {
                setSelectedRequest(row);
                setShowDeleteModal(true);
              },
              ariaLabel: "delete-request",
              title: "Delete the request",
            },
          ]}
        />
      ),
    },
  ];

  const fetchOrganizations = async () => {
    try {
      const { organizations } = await websiteGeneralFilterValues({
        module: "user_management",
      });
      setOrganizations(organizations || []);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch organizations");
    }
  };

  useEffect(() => {
    // Fetch organizations for autocomplete filter

    fetchOrganizations();
  }, []);

  // Handle pagination changes
  useEffect(() => {
    fetchSiteRegisterRequests(false);
  }, [pagination.page, pagination.pageSize]);

  const fetchSiteRegisterRequests = useCallback(
    async (isReset: boolean) => {
      setLoading(true);
      try {
        const payload = isReset
          ? {
              status: [],
              search_query: [],
            }
          : {
              status:
                filters
                  .filter((f) => f.key === "status")
                  .map(({ value }) => value)[0] || "",
              search_query:
                filters
                  .filter((f) => f.key === "search_query")
                  .map((f) => f.value)[0] || "",
            };

        const responseData = await filterSiteRegisterRequests({
          page: pagination.page - 1,
          limit: pagination.pageSize,
          ...payload,
        });

        setData(responseData?.items || []);
        setPagination((p) => ({
          ...p,
          total: responseData?.pagination?.total_items || 0,
        }));
      } catch (err: any) {
        console.log(err?.message || "Failed to fetch claim sites");
      } finally {
        setLoading(false);
      }
    },
    [filters, pagination.page, pagination.pageSize]
  );

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    await fetchSiteRegisterRequests(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchSiteRegisterRequests(true);
    setLoading(false);
  };

  const handleCreateSiteRegisterRequest = async (
    data: RegisterSiteRequestForm
  ) => {
    setLoading(true);
    try {
      const responseData = await createSiteRegisterRequest(data);
      if (responseData) {
        setShowNewModal(false);
        await fetchSiteRegisterRequests(false);
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to create site register request");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSiteRegisterRequest = async () => {
    if (!selectedRequest) return;

    setLoading(true);
    try {
      await deleteSiteRegisterRequest(selectedRequest.id);
      setSelectedRequest(null);
      await fetchSiteRegisterRequests(false);
    } catch (err: any) {
      console.error(err?.message || "Failed to delete site register request");
    } finally {
      setLoading(false);
    }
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

  const handleCreateSite = async (requestId: number) => {
    setLoading(true);
    try {
      await createSite(requestId);
      await fetchSiteRegisterRequests(false);
    } catch (err: any) {
      console.error(err?.message || "Failed to create site from request");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleApproveSiteRegisterRequest = async (
    requestId: number,
    organizationId: number | null,
    siteId: number
  ) => {
    if (organizationId === null) {
      console.error("Organization ID is required for approval");
      return;
    }
    setLoading(true);
    try {
      await approveSiteRegisterRequest(requestId, organizationId, siteId);
      setSelectedRequest(null);
      await fetchSiteRegisterRequests(false);
      setShowDetailsModal(false);
    } catch (err: any) {
      console.error(err?.message || "Failed to approve site register request");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleRejectSiteRegisterRequest = async (
    requestId: number,
    rejectionReason: string
  ) => {
    if (!rejectionReason.trim()) {
      console.error("Rejection reason is required");
      return;
    }
    setLoading(true);
    try {
      await rejectSiteRegisterRequest(requestId, rejectionReason);
      setSelectedRequest(null);
      await fetchSiteRegisterRequests(false);
      setShowDetailsModal(false);
    } catch (err: any) {
      console.error(err?.message || "Failed to reject site register request");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 min-h-0">
      <MainCard
        className="relative w-full h-full flex flex-col p-4 sm:p-6 lg:p-[20px]"
        border={true}
      >
        <div className="flex-1 min-h-0">
          <Table
            id={"register-site-table"}
            columns={columns}
            data={data}
            loading={loading}
            filters={filters}
            buttons={tableButtons}
            pagination={pagination}
            searchPlaceholder="Search..."
            onFilterChange={handleFilterChange}
            onApplyFilters={handleApplyFilters}
            onResetFilters={handleResetFilters}
            onRemoveFilter={handleRemoveFilter}
          />
        </div>
      </MainCard>
      <NewSiteRegistrationModal
        isOpen={showNewModal}
        onClose={() => {
          setShowNewModal(false);
        }}
        loading={loading}
        onSave={handleCreateSiteRegisterRequest}
      />
      {selectedRequest && (
        <>
          <ConfirmModal
            isOpen={showDeleteModal}
            onClose={() => setShowDeleteModal(false)}
            onConfirm={handleDeleteSiteRegisterRequest}
            title="Delete Site Registration Request"
            description={`Are you sure you want to delete the site registration request for ${selectedRequest.site_name}? This action cannot be undone.`}
            confirmText="Delete"
            loading={loading}
          />
          <RegisterSiteDetailsModal
            isOpen={showDetailsModal}
            onClose={() => setShowDetailsModal(false)}
            request={selectedRequest}
            onCreateSite={handleCreateSite}
            onApprove={handleApproveSiteRegisterRequest}
            onReject={handleRejectSiteRegisterRequest}
            loading={loading}
            organizations={organizations}
            viewOnly={
              selectedRequest.status === "approved" ||
              selectedRequest.status === "rejected"
            }
          />
        </>
      )}
    </div>
  );
}
