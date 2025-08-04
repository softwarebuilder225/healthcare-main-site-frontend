"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import Button from "@/components/ui/Button";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

import { FilterField } from "@/types";
import { OrganizationInfo } from "@/types/org";
import {
  claimSitesDashboard,
  claimSitesDelete,
  claimSitesUpdate,
} from "@/app/api/kitsa-admin/claim-request-site/claim-site";
import { addOrg, getFilterValues } from "@/app/api/kitsa-admin/org";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { EyeOutlined } from "@ant-design/icons";
import RequestDetailsModal from "../modal/RequestDetailsModal";

export default function KitsaAdminClaimSitePage() {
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

  const [availableStatus, setAvailableStatus] = useState<any[]>([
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
  ]);
  const [allOrgs, setAllOrgs] = useState<any[]>([]);
  const [data, setData] = useState<any[]>([]);
  const columns = [
    {
      label: "Site ID",
      accessor: "site_info.site_id",
      sortable: true,
      renderCell: (row: any) => <>{row?.site_info?.site_id || ""}</>,
    },
    {
      label: "Site Name",
      accessor: "site_info.locations[0].name",
      sortable: true,
      renderCell: (row: any) => <>{row?.site_info?.locations[0]?.name || ""}</>,
    },
    {
      label: "Contact Name",
      accessor: "name",
      sortable: true,
    },
    {
      label: "Contact Email",
      accessor: "contact_email",
      sortable: true,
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
          tagOptions={[]}
          onSave={onEdit}
          volunteerListNames={row.tags}
        />
      ),
      width: "300px",
    },
    // {
    //   label: "Notes",
    //   accessor: "notes",
    //   editable: true,
    //   renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
    //     <NoteCell
    //       row={row}
    //       value={value}
    //       api={claimSitesUpdate}
    //       buildPayload={(row, notes) => ({
    //         claim_site_id: row.id,
    //         notes: notes,
    //       })}
    //     />
    //   ),
    //   sortable: true,
    //   width: "300px",
    // },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: any) => {
        return (
          <ActionCell
            buttons={[
              {
                icon: <EyeOutlined className="text-blue-500" />,
                onClick: () => {
                  setSelectedClaimData(row);
                  setShowRequestDetailModal(true);
                },
                ariaLabel: "Request Details",
                title: "Request Details",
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

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchClaimSites(false), fetchOrgData()]);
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
      await fetchClaimSites(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchClaimSites = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
            status: [],
            tags: [],
          }
        : {
            name:
              filters.filter((f) => f.key === "name").map((f) => f.value)[0] ||
              "",
          };

      const responseData = await claimSitesDashboard({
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
      const response = await getFilterValues(apiParams);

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

  return (
    <div className="flex-1 min-h-0">
      <MainCard
        className="relative w-full h-full flex flex-col p-4 sm:p-6 lg:p-[20px]"
        border={true}
      >
        <div className="flex-1 min-h-0">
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
        </div>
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
    </div>
  );
}
