"use client";
import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DeleteOutlined, PlusOutlined, EyeOutlined } from "@ant-design/icons";

import Table from "@/components/ui/table/Table";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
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
  deleteSiteRegisterRequest,
  filterSiteRegisterRequests,
  updatedSiteRegisterRequest,
} from "@/app/api/kitsa-admin/claim-request-site/register-site";
import ConfirmModal from "@/components/ui/ConfirmModal";

import {
  RegisterSiteRequest,
  CreateSiteForm,
} from "@/types/managed_sites/site_register";
import CreateSiteModal from "./NewRegisterSiteModal";
import { OrganizationInfo } from "@/types/org";
import RegisterSiteDetailsModal from "./RegisterSiteDetailsModal";

import { formatDate } from "@/utils";

export default function KitsaAdminRegisterSitePage() {
  const pathname = usePathname();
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

  const [isCreatingSite, setIsCreatingSite] = useState(false);
  const [tagOptions, setTagOptions] = useState<string[]>([]);
  const [availableStatus, setAvailableStatus] = useState<{ label: string; value: string }[]>([
    { label: "New Request", value: "new_request" },
    { label: "In Review", value: "in_review" },
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
  ]);

  const defaultFilters: FilterField[] = [
    {
      key: "site_name",
      label: "Site Name",
      chipLabel: "Site Name",
      type: "text" as const,
      value: "",
    },
    {
      key: "contact_email",
      label: "Contact Email",
      chipLabel: "Contact Email",
      type: "text" as const,
      value: "",
    },
    {
      key: "contact_name",
      label: "Contact Name",
      chipLabel: "Contact Name",
      type: "text" as const,
      value: "",
    },
    {
      key: "status",
      label: "Status",
      chipLabel: "Status",
      type: "select" as const,
      value: "",
      options: [
        { label: "New Request", value: "new_request" },
        { label: "In Review", value: "in_review" },
        { label: "Approved", value: "approved" },
        { label: "Rejected", value: "rejected" },
      ],
    },
    {
      key: "tags",
      label: "Tags",
      chipLabel: "Tags",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "notes",
      label: "Notes",
      chipLabel: "Notes",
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

  const tabs = [
    { name: "Claim site", href: "/kitsa-admin/claim-request-site/claim-site" },
    { name: "Register site", href: "/kitsa-admin/claim-request-site/register-site" },
  ];

  const [data, setData] = useState<any[]>([]);
  const columns = [
    {
      label: "Created At",
      accessor: "created_at",
      sortable: true,
      renderCell: (row: Object, value: string) => formatDate(value),
      width: "120px",
    },
    {
      label: "Name",
      accessor: "site_name",
      sortable: true,
    },
    {
      label: "Contact Name",
      accessor: "contact_name",
      sortable: true,
      width: "180px",
    },
    {
      label: "Contact Email",
      accessor: "contact_email",
      sortable: true,
      width: "200px",
    },
    {
      label: "Contact Phone",
      accessor: "contact_phone",
      sortable: true,
      hidden: true,
    },
    {
      label: "Role",
      accessor: "role",
      sortable: true,
      hidden: true,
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
          className="min-w-[140px]"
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
          tagOptions={tagOptions} // string[]
          onSave={(updatedTags: string[]) => {
            setTagOptions((prev) => {
              const merged = new Set<string>([...(prev || []), ...(updatedTags || [])]);
              const next = Array.from<string>(merged);
              // sync Tags filter dropdown options too
              setFilters((prevFilters) =>
                prevFilters.map((f) =>
                  f.key === "tags"
                    ? { ...f, options: next.map((t) => ({ label: t, value: t })) }
                    : f
                )
              );
              return next;
            });
            onEdit(updatedTags);
          }}
          value={row.tags}
        />
      ),
      width: "180px",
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
      width: "180px",
    },
    {
      label: "Actions",
      accessor: "action",
      renderCell: (row: RegisterSiteRequest) => (
        <ActionCell
          buttons={[
            {
              icon: <EyeOutlined className="text-green-500" />,
              onClick: () => {
                setSelectedRequest(row);
                setShowDetailsModal(true);
              },
              ariaLabel: "request-details",
              title: "Review the request",
            },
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
    fetchOrganizations();
    fetchFilterOptions();
  }, []);

  const fetchFilterOptions = async () => {
    try {
      const resp = await websiteGeneralFilterValues({ module: "site_requests" });
      const registerSite = resp?.register_site || resp?.data?.register_site || {};
      const statusList: string[] = registerSite?.status_options || [];
      const tagsList: string[] = registerSite?.tag_options || [];

      // Status options for filters and StatusCell
      const statusOptionsForFilters =
        statusList.map((s) => ({
          value: s,
          label:
            s === "new_request"
              ? "New Request"
              : s === "in_review"
                ? "In Review"
                : s === "approved"
                  ? "Approved"
                  : s === "rejected"
                    ? "Rejected"
                    : s,
        })) || [];

      setAvailableStatus(statusOptionsForFilters);

      setTagOptions((prev) => {
        const merged = new Set<string>([...(prev || []), ...(tagsList || [])]);
        const next = Array.from<string>(merged);
        setFilters((prevFilters) =>
          prevFilters.map((f) =>
            f.key === "tags"
              ? { ...f, options: next.map((t) => ({ label: t, value: t })) }
              : f
          )
        );
        return next;
      });
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch filter options");
    }
  };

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
            site_name: undefined,
            contact_email: undefined,
            contact_name: undefined,
            status: undefined,
            tags: undefined,
            notes: undefined,
          }
          : {
            site_name: filters.find((f) => f.key === "site_name")?.value || undefined,
            contact_email: filters.find((f) => f.key === "contact_email")?.value || undefined,
            contact_name: filters.find((f) => f.key === "contact_name")?.value || undefined,
            status: filters.find((f) => f.key === "status")?.value || undefined,
            tags:
              (filters.find((f) => f.key === "tags")?.value as any[])
                ?.map((t: any) => (typeof t === "string" ? t : t.value)) || undefined,
            notes: filters.find((f) => f.key === "notes")?.value || undefined,
          };

        const responseData = await filterSiteRegisterRequests({
          page: pagination.page - 1,
          limit: pagination.pageSize,
          ...payload,
          sort_by: "created_at",
          sort_dir: "desc",
        });

        const items = responseData?.items || [];
        setData(items);
        setPagination((p) => ({
          ...p,
          total: responseData?.pagination?.total_items || 0,
        }));

        // Derive tag options from table data and sync Tags filter dropdown
        const tagsFromData = Array.from(
          new Set(
            (items || [])
              .flatMap((it: any) => (Array.isArray(it?.tags) ? it.tags : []))
              .filter((t: any) => typeof t === "string" && t.trim().length > 0)
          )
        ) as string[];

        setTagOptions((prev) => {
          const merged = new Set<string>([...(prev || []), ...tagsFromData]);
          const next = Array.from<string>(merged);
          setFilters((prevFilters) =>
            prevFilters.map((f) =>
              f.key === "tags"
                ? { ...f, options: next.map((t) => ({ label: t, value: t })) }
                : f
            )
          );
          return next;
        });
      } catch (err: any) {
        console.log(err?.message || "Failed to fetch site registration requests");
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
    await fetchFilterOptions();           // repopulate status/tags options after reset
    await fetchSiteRegisterRequests(true);
    setLoading(false);
  };

  const handleCreateSite = async (data: CreateSiteForm) => {
    setIsCreatingSite(true);
    try {
      const responseData = await createSite(data);
      if (responseData) {
        setShowNewModal(false);
        await fetchSiteRegisterRequests(false);
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to create site register request");
    } finally {
      setIsCreatingSite(false);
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
    <>
      <PageHeader
        label="Site Onboarding"
        title="Register Site"
        actions={
          <Button
            title="New Site"
            size="sm"
            startIcon={<PlusOutlined />}
            onClick={() => setShowNewModal(true)}
            className="gap-1.5 rounded-full bg-gradient-to-r from-[hsl(210_65%_57%)] to-[hsl(160_35%_52%)] px-5 text-xs text-white shadow-sm hover:opacity-95"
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
        <Table
          id={"register-site-table"}
          columns={columns}
          data={data}
          loading={loading}
          filters={filters}
          pagination={pagination}
          searchPlaceholder="Search..."
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
        />
      </MainCard>
      <CreateSiteModal
        isOpen={showNewModal}
        onClose={() => {
          setShowNewModal(false);
        }}
        loading={isCreatingSite}
        onSave={handleCreateSite}
      />
      {selectedRequest && (
        <>
          <ConfirmModal
            isOpen={showDeleteModal}
            onClose={() => setShowDeleteModal(false)}
            onConfirm={handleDeleteSiteRegisterRequest}
            title="Delete Site Registration Request"
            description={<>Are you sure you want to delete the site registration request for <strong>{selectedRequest.site_name}</strong>? This action cannot be undone.</>}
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
    </>
  );
}
