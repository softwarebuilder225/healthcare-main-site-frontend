"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import {
  filterProtocolSections,
  myProtocolsDetail,
  updateProtocolSection,
  deleteProtocolSection,
} from "@/app/api/my-protocols";
import { convertSingleOptions } from "@/utils";
import { ProtocolDetails, ProtocolSection } from "@/types/protocol-agent";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { AutocompleteOption } from "@/types/pipelines";
import StatusCell from "@/components/ui/table/cell/StatusCell";

export default function ProtocolFeasibilityPage() {
  const router = useRouter();
  const params = useParams();
  const protocolId = params.protocolId as string;

  const FILTERS_STORAGE_KEY = "protocol-feasibility-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "section_name",
      label: "Section Name",
      chipLabel: "Section Name",
      type: "text" as const,
      value: "",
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
      label: "Search Notes",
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

  const [protocolDetails, setProtocolDetails] =
    useState<ProtocolDetails | null>(null);
  const [sections, setSections] = useState<ProtocolSection[]>([]);
  const [selectedSection, setSelectedSection] =
    useState<ProtocolSection | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Add statistics state
  const [statistics, setStatistics] = useState({
    totalSites: 0,
    inProgress: 0,
    qualified: 0,
    disqualified: 0,
  });

  const [statusOptions, setStatusOptions] = useState<AutocompleteOption[]>([]);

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

  const columns = [
    {
      label: "Site Name",
      accessor: "name",
      sortable: true,
      renderCell: (row: any) => row.name || "",
    },
    {
      label: "Site Detail",
      accessor: "detail",
      renderCell: (row: any) => {
        const sectionDetail = row.site_detail;

        return (
          <Button
            variant="tertiary"
            title={row.title}
            onClick={() => {
              localStorage.setItem(
                "site-detail-info",
                sectionDetail
              );
              router.push(
                `/site-selection/${protocolId}/section/${row.id}/analysis`
              );
            }}
          />
        );
      },
      sortable: true,
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: ProtocolSection) => {
        return (
          <StatusCell availableStatus={statusOptions} row={row} readonly />
        );
      },
      sortable: true,
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (
        row: ProtocolSection,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <TagCell
          row={row}
          api={updateProtocolSection}
          buildPayload={(row: ProtocolSection, tags: any) => ({
            protocol_id: row.protocol_id,
            section_id: row.id,
            tags: tags,
          })}
          tagOptions={[]}
          onSave={onEdit}
          value={row.tags || []}
        />
      ),
      width: "300px",
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (
        row: ProtocolSection,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <NoteCell
          row={row}
          value={value}
          api={updateProtocolSection}
          buildPayload={(row: ProtocolSection, notes) => ({
            protocol_id: row.protocol_id,
            section_id: row.id,
            notes,
          })}
        />
      ),
      sortable: true,
      width: "500px",
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: any) => {
        return (
          <Button
            variant="primary"
            title="Feasibility"
            size="small"
            onClick={() => {
              router.push(
                `/site-selection/${protocolId}/section/${row.id}/feasibility`
              );
            }}
          />
        );
      },
    },
  ];

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchProtocolSponsorTrialDetail(),
          fetchFilterValues(),
          fetchSectionDashboard(false),
        ]);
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
      await fetchSectionDashboard(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchProtocolSponsorTrialDetail = async () => {
    try {
      const responseData = await myProtocolsDetail({
        protocol_id: protocolId,
      });
      setProtocolDetails(responseData);
    } catch (err: any) {
      showErrorToast(
        err?.message || "Failed to fetch protocol sponsor trial detail"
      );
    }
  };

  const fetchFilterValues = async () => {
    try {
      const { tags = [], status = [] } =
        await agenticPlatformGeneralFilterValues({
          module: "sections_dashboard",
          protocol_id: parseInt(protocolId),
        });

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "tags":
              return {
                ...f,
                options: convertSingleOptions(tags),
              };
            default:
              return f;
          }
        })
      );
      setStatusOptions(status);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchSectionDashboard = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
          scenario_name: "",
          tags: [],
          notes: "",
        }
        : {
          scenario_name:
            filters
              .filter((f) => f.key === "scenario_name")
              .map((f) => f.value)[0] || "",
          tags:
            filters
              .filter((f) => f.key === "tags")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || [],
          notes:
            filters.filter((f) => f.key === "notes").map((f) => f.value)[0] ||
            "",
        };

      const responseData = await filterProtocolSections({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        protocol_id: protocolId,
        ...payload,
      });

      setSections(responseData?.sections || []);
      setPagination((p) => ({
        ...p,
        total: responseData.pagination.total_items,
      }));

      // Calculate statistics from the sections data
      const sectionsData = responseData?.sections || [];
      const stats = {
        totalSites: sectionsData.length,
        inProgress: sectionsData.filter((section: ProtocolSection) => 
          section.status?.toLowerCase() === 'in progress' || 
          section.status?.toLowerCase() === 'in_progress'
        ).length,
        qualified: sectionsData.filter((section: ProtocolSection) => 
          section.status?.toLowerCase() === 'qualified'
        ).length,
        disqualified: sectionsData.filter((section: ProtocolSection) => 
          section.status?.toLowerCase() === 'disqualified'
        ).length,
      };
      setStatistics(stats);

    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch my protocols");
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    await fetchSectionDashboard(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchSectionDashboard(true);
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

  const handleDeleteSection = async () => {
    if (!selectedSection) return;

    setIsDeleting(true);
    deleteProtocolSection(parseInt(protocolId), selectedSection.id)
      .then(
        ({
          deleted_section_id: sectionId,
          deleted_section_title: sectionTitle,
        }) => {
          setSections((prev) =>
            prev.filter((section: ProtocolSection) => section.id !== sectionId)
          );
          showSuccessToast(`Successfully deleted the ${sectionTitle} section.`);
        }
      )
      .catch((error) => {
        showErrorToast(error?.message || "Failed to delete section.");
      })
      .finally(() => {
        setIsDeleting(false);
        setShowDeleteModal(false);
      });
  };

  const [actionLoading, setActionLoading] = useState(false);
  const [selectedRows, setSelectedRows] = useState<Record<number, boolean>>({});
  const [loadingActionId, setLoadingActionId] = useState<string | null>(null);

  const handleDeleteSite = () => {
    const selectedSiteIds = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedSiteIds.length === 0) return;
  };

  const menuItems = [
    {
      id: "add-site",
      label: "Add Site",
      buttonType: "primary" as const,
      onClick: () => router.push(`/site-selection/${protocolId}/section/new`),
      disabled: Object.keys(selectedRows).length < 2,
    },
    {
      id: "edit-trial",
      label: "Edit Trial",
      buttonType: "primary" as const,
      onClick: () => router.push(`/site-selection/${protocolId}`),
      disabled: Object.keys(selectedRows).length !== 1,
    },
    {
      id: "delete-site",
      label: "Delete Site",
      buttonType: "primary" as const,
      onClick: handleDeleteSite,
      disabled: Object.keys(selectedRows).length < 1,
    },
  ];

  const tableButtons = [
    {
      onClick: () => { },
      ariaLabel: "site-agent",
      title: "Site Agent",
      variant: "secondary" as const,
    },
    {
      type: "ActionButton",
      title: "Actions",
      menuItems: menuItems,
      defaultSelected: "edit-site",
      isLoading: actionLoading,
      loadingButtonId: loadingActionId,
    },
  ];

  const handleRowSelectionChange = (
    newSelectedRows: Record<number, boolean>
  ) => {
    const cleanedSelectedRows = Object.fromEntries(
      Object.entries(newSelectedRows).filter(([_, value]) => value === true)
    );
    setSelectedRows(cleanedSelectedRows);
  };

  const breadcrumbLinks = [
    { title: "Site Selection", to: "/site-selection" },
    {
      title: "Dashboard",
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs
          links={breadcrumbLinks}
          heading={
            !protocolDetails
              ? undefined
              : protocolDetails.trial_title
                ? `${protocolDetails.trial_id}: ${protocolDetails.trial_title}`
                : protocolDetails.trial_id
          }
        />

        {/* Trial Header Section with Statistics */}
        <div className="grid grid-cols-12 gap-4 mb-6">
          {/* Statistics Cards */}
          <div className="col-span-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {statistics.totalSites}
                </div>
                <div className="text-sm text-blue-600 font-medium">
                  Total Sites
                </div>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {statistics.inProgress}
                </div>
                <div className="text-sm text-yellow-600 font-medium">
                  In Progress
                </div>
              </div>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-green-600">
                  {statistics.qualified}
                </div>
                <div className="text-sm text-green-600 font-medium">
                  Qualified
                </div>
              </div>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-red-600">
                  {statistics.disqualified}
                </div>
                <div className="text-sm text-red-600 font-medium">
                  Disqualified
                </div>
              </div>
            </div>
          </div>
        </div>

        <Table
          id={"site-selection-dashboard-table"}
          columns={columns}
          data={sections}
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
          selectableRows={true}
          selectedRows={selectedRows}
          onRowSelectionChange={handleRowSelectionChange}
          isColumnVisibilityEnabled={false}
        />
      </MainCard>
      {selectedSection && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Confirm to delete"
          description={`Are you sure to delete the ${selectedSection.title} section?`}
          loading={isDeleting}
          onConfirm={handleDeleteSection}
        />
      )}
    </div>
  );
}
