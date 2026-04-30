"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import Table from "@/components/ui/table/Table";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

import { FilterField } from "@/types";
import { OrganizationInfo } from "@/types/org";
import {
  claimSitesDashboard,
  claimSitesDelete,
  claimSitesUpdate,
} from "@/app/api/kitsa-admin/claim-request-site/claim-site";
import { addOrg } from "@/app/api/kitsa-admin/org";
import { websiteGeneralFilterValues } from "@/app/api/common";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import { EyeOutlined, DeleteOutlined } from "@ant-design/icons";
import ConfirmModal from "@/components/ui/ConfirmModal";
import RequestDetailsModal from "../modal/RequestDetailsModal";

import { formatDate } from "@/utils";

export default function KitsaAdminClaimSitePage() {
  const pathname = usePathname();
  const FILTERS_STORAGE_KEY = "claim-site-table-filters";

  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  const defaultFilters: FilterField[] = [
    {
      key: "name",
      label: "Name",
      chipLabel: "Name",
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
        } catch { }
      }
    }
    return defaultFilters;
  });

  // StatusCell expects { value: string; label: string }[]
  const [availableStatus, setAvailableStatus] = useState<{ value: string; label: string }[]>([
    { value: "new_request", label: "New Request" },
    { value: "in_review", label: "In Review" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
  ]);
  // Change to string[] so TagCell receives the expected type
  const [tagOptions, setTagOptions] = useState<string[]>([]);
  const [allOrgs, setAllOrgs] = useState<any[]>([]);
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
      label: "Site ID",
      accessor: "site_info.site_id",
      sortable: true,
      hidden: true,
      renderCell: (row: any) => <>{row?.site_info?.site_id || ""}</>,
    },
    {
      label: "Site Name",
      accessor: "site_info.locations[0].name",
      sortable: true,
      renderCell: (row: any) => <>{row?.site_info?.locations[0]?.name || ""}</>,
    },
    {
      label: "Name",
      accessor: "name",
      sortable: true,
    },
    {
      label: "Contact Email",
      accessor: "contact_email",
      sortable: true,
      hidden: true,
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: any) => (
        <StatusCell
          row={row}
          api={claimSitesUpdate}
          buildPayload={(row, status) => ({
            claim_site_id: row.id,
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
          api={claimSitesUpdate}
          buildPayload={(row: any, tags: any) => ({
            claim_site_id: row.id,
            tags: tags,
          })}
          tagOptions={tagOptions} // string[]
          // Update local tagOptions when user adds new tags
          onSave={(updatedTags: string[]) => {
            setTagOptions((prev) => {
              const merged = new Set([...(prev || []), ...(updatedTags || [])]);
              const next = Array.from(merged);
              // sync the Tags filter dropdown with the latest tagOptions
              setFilters((prevFilters) =>
                prevFilters.map((f) =>
                  f.key === "tags"
                    ? {
                      ...f,
                      options: next.map((t) => ({ label: t, value: t })),
                    }
                    : f
                )
              );
              return next;
            });
            // propagate inline edit result if needed
            onEdit(updatedTags);
          }}
          value={row.tags}
        />
      ),
      width: "200px",
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <NoteCell
          row={row}
          value={value}
          api={claimSitesUpdate}
          buildPayload={(row, notes) => ({
            claim_site_id: row.id,
            notes: notes,
          })}
        />
      ),
      sortable: true,
      width: "180px",
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: any) => {
        return (
          <ActionCell
            buttons={[
              {
                icon: <EyeOutlined className="text-green-500" />,
                onClick: () => {
                  setSelectedClaimData(row);
                  setShowRequestDetailModal(true);
                },
                ariaLabel: "Request Details",
                title: "Request Details",
              },
              {
                icon: <DeleteOutlined className="text-red-500" />,
                onClick: () => {
                  setSelectedClaimData(row);
                  setShowDeleteModal(true);
                },
                ariaLabel: "delete-claim",
                title: "Delete the claim",
              },
            ]}
          />
        );
      },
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

  const [showRequestDetailModal, setShowRequestDetailModal] = useState(false);
  const [selectedClaimData, setSelectedClaimData] = useState<any>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchClaimSites(false), fetchOrgData(), fetchFilterOptions()]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
      }
    };

    initializeData();
  }, []);

  // Fetch available options for Status and Tags from backend
  const fetchFilterOptions = async () => {
    try {
      const apiParams = { module: "site_requests" };
      const response = await websiteGeneralFilterValues(apiParams);

      const claimSite = response?.claim_site || response?.data?.claim_site || {};
      const statusList: string[] = claimSite?.status_options || [];
      const tagsList: string[] = claimSite?.tag_options || [];

      const statusOptionsForFilters =
        statusList.map((s) => ({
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
          value: s,
        })) || [];

      const tagsDropdown =
        tagsList.map((t) => ({
          label: t,
          value: t,
        })) || [];

      // Update the StatusCell options
      setAvailableStatus(statusOptionsForFilters);

      // Keep TagCell options as string[]; merge backend-provided tags
      setTagOptions((prev) => {
        const merged = new Set([...(prev || []), ...(tagsList || [])]);
        const next = Array.from(merged);
        // sync Tags filter dropdown options too
        setFilters((prevFilters) =>
          prevFilters.map((f) =>
            f.key === "tags"
              ? {
                ...f,
                options: next.map((t) => ({ label: t, value: t })),
              }
              : f
          )
        );
        return next;
      });

      // Update filters options for Status
      setFilters((prev) =>
        prev.map((f) => {
          if (f.key === "status") {
            return { ...f, type: "select", options: statusOptionsForFilters };
          }
          return f;
        })
      );
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch filter options.");
    }
  };

  // Handle pagination changes
  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      setLoading(true);
      await fetchClaimSites(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchClaimSites = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
          name: undefined,
          status: undefined,
          tags: undefined,
          notes: undefined,
        }
        : {
          name: filters.find((f) => f.key === "name")?.value || undefined,
          status: filters.find((f) => f.key === "status")?.value || undefined,
          tags:
            (filters.find((f) => f.key === "tags")?.value as any[])
              ?.map((t: any) => (typeof t === "string" ? t : t.value)) || undefined,
          notes: filters.find((f) => f.key === "notes")?.value || undefined,
        };

      const responseData = await claimSitesDashboard({
        page: pagination.page,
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

      // Derive tag options from current data and merge into tagOptions
      const tagsFromData = Array.from(
        new Set(
          (items || [])
            .flatMap((it: any) => (Array.isArray(it?.tags) ? it.tags : []))
            .filter((t: any) => typeof t === "string" && t.trim().length > 0)
        )
      ) as string[];

      if (tagsFromData.length > 0) {
        setTagOptions((prev) => {
          const merged = new Set<string>([...(prev || []), ...tagsFromData]);
          const next = Array.from<string>(merged);
          // sync the Tags filter dropdown with the latest tagOptions
          setFilters((prevFilters) =>
            prevFilters.map((f) =>
              f.key === "tags"
                ? {
                  ...f,
                  options: next.map((t) => ({ label: t, value: t })),
                }
                : f
            )
          );
          return next;
        });
      }
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch claim sites");
    }
  };

  const fetchOrgData = async () => {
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

      // Set the organizations data from the correct response path
      const orgsData: OrganizationInfo[] = response?.organizations || [];
      setAllOrgs(orgsData);
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch organizations.");
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    console.log("newFilters", newFilters);
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    await fetchClaimSites(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    // Re-fetch filter options to repopulate Status & Tags dropdowns
    await fetchFilterOptions();
    await fetchClaimSites(true);
    setLoading(false);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
            ...f,
            value:
              f.type === "checkbox" || f.type === "autocomplete"
                ? []
                : "",
          }
          : f
      )
    );
  };

  const handleAddOrg = async (org: any) => {
    try {
      const response = await addOrg(org);
      showSuccessToast("Organization added successfully!");
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to add organization");
    }
  };

  const handleApproveClaim = async (orgUqId: string) => {
    try {
      // Here you would call the API to approve the claim request
      // For now, just showing a success message
      showSuccessToast(
        `Claim request approved and assigned to organization: ${orgUqId}`
      );

      // You might want to refresh the data or update the specific row
      // await fetchClaimSites(false);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to approve claim request");
      throw err; // Re-throw to let the modal handle the error
    }
  };

  const handleApprove = async (data: {
    org_uq_id: string;
    site_id: number;
    admin_contact: string;
  }) => {
    try {
      // TODO: Implement the actual API call to approve the claim
      console.log("Approving claim with data:", data);

      // Example API call structure:
      // const response = await approveClaim({
      //   claim_id: selectedClaimData?.id,
      //   org_uq_id: data.org_uq_id,
      //   site_id: data.site_id,
      //   admin_contact: data.admin_contact,
      // });

      showSuccessToast("Claim approved successfully!");

      // Refresh the data to reflect the changes
      await fetchClaimSites(false);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to approve claim");
      throw err;
    }
  };

  const handleDeleteClaim = async () => {
    if (!selectedClaimData) return;
    setLoading(true);
    try {
      // Pass the expected object payload
      await claimSitesDelete({ claim_site_id: String(selectedClaimData.id) });
      setSelectedClaimData(null);
      await fetchClaimSites(false);
      setShowDeleteModal(false);
      showSuccessToast("Claim request deleted successfully");
    } catch (err: any) {
      console.error(err?.message || "Failed to delete claim request");
      showErrorToast(err?.message || "Failed to delete claim request");
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { name: "Claim site", href: "/kitsa-admin/claim-request-site/claim-site" },
    { name: "Register site", href: "/kitsa-admin/claim-request-site/register-site" },
  ];

  return (
    <>
      <PageHeader label="Site Onboarding" title="Claim Site" />
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <div className="border-b border-border/70 mb-2 md:mb-4">
          <div className="flex min-w-0 items-end justify-center gap-8 overflow-x-auto">
            {tabs.map((tab) => (
              <Link key={tab.name} href={tab.href}>
                <span
                  className={`relative inline-flex h-10 shrink-0 items-center px-1 text-sm transition-colors cursor-pointer ${
                    pathname?.startsWith(tab.href)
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
          id={"claim-site-table"}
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

      {/* Request Details Modal */}
      <RequestDetailsModal
        isOpen={showRequestDetailModal}
        onClose={() => {
          setShowRequestDetailModal(false);
          setSelectedClaimData(null);
        }}
        claimData={selectedClaimData}
        allOrgs={allOrgs}
        onApprove={handleApprove}
      />

      {/* Delete Confirmation Modal */}
      {selectedClaimData && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleDeleteClaim}
          title="Delete Claim Request"
          description={
            <span>
              Are you sure you want to delete the claim request for site{" "}
              <strong>
                {selectedClaimData?.site_info?.locations?.[0]?.name ||
                  selectedClaimData?.site_info?.site_id ||
                  "this site"}
              </strong>
              ? This action cannot be undone.
            </span>
          }
          confirmText={loading ? "Deleting.." : "Delete"}
          loading={loading}
        />
      )}
    </>
  );
}
