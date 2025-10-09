"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { EnvironmentOutlined, DeleteOutlined, EyeOutlined, EditOutlined, PlusOutlined, LoadingOutlined, FileOutlined, CloseOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Chip from "@/components/ui/Chip";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import DocumentViewer from "@/components/ui/DocumentViewer";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import ActivityModal from "./ActivityModal";
import { getSiteSelectionActivities, deleteSiteSelectionActivity, updateSiteSelectionActivity } from "@/app/api/site-selection";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";


export default function SiteFeasibilityPage() {
  const router = useRouter();
  const params = useParams();
  const { uqId: siteSelectionId, siteId } = params;
  const siteSelectionSiteId = siteSelectionId as string;

  const FILTERS_STORAGE_KEY = `site-feasibility-activities-${siteId}-filters`;

  const defaultFilters: FilterField[] = [
    {
      key: "activity_type",
      label: "Activity Type",
      chipLabel: "Type",
      type: "select" as const,
      value: "",
      options: [],
    },
    {
      key: "priority",
      label: "Priority",
      chipLabel: "Priority",
      type: "select" as const,
      value: "",
      options: [],
    },
  ];

  const [filters, setFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          const parsedFilters = JSON.parse(stored);
          return parsedFilters.map((filter: FilterField) => {
            if (filter.type === "select" && Array.isArray(filter.value)) {
              return { ...filter, value: "" };
            }
            if ((filter.type === "checkbox" || filter.type === "autocomplete") && typeof filter.value === "string") {
              return { ...filter, value: [] };
            }
            return filter;
          });
        } catch { }
      }
    }
    return defaultFilters;
  });

  const [activities, setActivities] = useState<any[]>([]);
  const [siteFeasibilityData, setSiteFeasibilityData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize, page: 1 })),
  });
  const [search, setSearch] = useState("");

  // Modal States - Unified
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [activityModalMode, setActivityModalMode] = useState<"add" | "edit" | "detail">("add");
  const [selectedActivity, setSelectedActivity] = useState<any>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [activityToDelete, setActivityToDelete] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Document viewer state
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<any>(null);

  // Filter options from API
  const [activityTypeOptions, setActivityTypeOptions] = useState<Array<{ label: string; value: string }>>([]);
  const [priorityOptions, setPriorityOptions] = useState<Array<{ label: string; value: string }>>([]);

  useEffect(() => {
    if (!siteId) {
      router.push("/site-selection");
    } else {
      const siteData = localStorage.getItem(`site-feasibility-data-${siteId}`);
      setSiteFeasibilityData(siteData ? JSON.parse(siteData) : null);
    }
  }, [siteId, router]);

  // Map activity types to chip status for consistent styling
  const getActivityTypeStatus = (type: string): string => {
    const statusMap: Record<string, string> = {
      note: "in_progress",
      document_upload: "success",
      status_update: "pending",
      meeting_scheduled: "in_process",
      task_assigned: "in_process",
      follow_up_request: "pending",
    };
    return statusMap[type] || "tag";
  };

  const handleDocumentClick = (doc: any) => {
    console.log('📄 [SiteFeasibility] Document clicked:', doc);
    setSelectedDocument(doc);
    setShowDocumentViewer(true);
  };

  const handleCloseDocumentViewer = () => {
    setShowDocumentViewer(false);
    setSelectedDocument(null);
  };

  const ExpandedRow = ({ row, priorityOptions, siteSelectionSiteId, onEdit }: {
    row: any;
    priorityOptions: Array<{ label: string; value: string }>;
    siteSelectionSiteId: string;
    onEdit: (val: any) => void;
  }) => {
    return (
      <div className="flex flex-col px-16 py-5 gap-4">
        <div className="flex flex-row gap-8 w-full">
          {/* Priority */}
          <div className="flex flex-col gap-2">
            <h3 className="text-body-sm font-semibold text-secondary-900">
              Priority
            </h3>
            <StatusCell
              availableStatus={priorityOptions}
              row={row}
              valueKey="priority"
              api={updateSiteSelectionActivity}
              buildPayload={(row, priority) => ({
                site_selection_site_id: parseInt(siteSelectionSiteId),
                activity_id: row.id,
                priority,
              })}
              className={"min-w-[120px]"}
            />
          </div>

          {/* Notes */}
          <div className="flex flex-col gap-2 w-[400px]">
            <h3 className="text-body-sm font-semibold text-secondary-900">
              Notes
            </h3>
            <NoteCell
              row={row}
              value={row.notes || ""}
              api={updateSiteSelectionActivity}
              buildPayload={(row: any, notes) => ({
                site_selection_site_id: parseInt(siteSelectionSiteId),
                activity_id: row.id,
                notes,
              })}
              onSave={onEdit}
            />
          </div>
        </div>
      </div>
    );
  };

  const columns = useMemo(() => [
    {
      label: "Date",
      accessor: "created_at",
      sortable: true,
      width: "12%",
      renderCell: (row: any, value: any) => {
        const date = new Date(value);
        return (
          <span className="text-sm font-semibold text-gray-700">
            {date.toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </span>
        );
      },
    },
    {
      label: "Activity Type",
      accessor: "activity_type",
      sortable: true,
      width: "15%",
      renderCell: (row: any, value: any) => {
        const typeLabels: Record<string, string> = {
          note: "Note",
          document_upload: "Document",
          status_update: "Status Update",
          meeting_scheduled: "Meeting",
          task_assigned: "Task",
          follow_up_request: "Follow-up",
        };

        const label = typeLabels[value] || value;
        const status = getActivityTypeStatus(value);

        return <Chip label={label} status={status} />;
      },
    },
    {
      label: "Activity Detail",
      accessor: "activity_detail",
      sortable: true,
      width: "53%",
      renderCell: (row: any, value: any) => {
        const documents = row.documents || [];
        const truncated = value && value.length > 100 ? `${value.substring(0, 100)}...` : value;

        return (
          <div className="flex flex-col gap-2">
            <span className="text-sm text-gray-900" title={value}>
              {truncated}
            </span>
            {documents.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {documents.map((doc: any, index: number) => (
                  <button
                    key={doc.document_id || index}
                    onClick={() => handleDocumentClick(doc)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md text-xs font-medium transition-colors"
                    title={doc.file_name}
                  >
                    <FileOutlined className="text-xs" />
                    <span className="max-w-[150px] truncate">{doc.file_name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      },
    },
    {
      label: "Action",
      accessor: "action",
      width: "10%",
      renderCell: (row: any) => {
        return (
          <ActionCell
            buttons={[
              {
                icon: <EditOutlined className="text-blue-500" />,
                onClick: () => handleEditActivity(row),
                ariaLabel: "activity-edit",
              },
              {
                icon: <DeleteOutlined className="text-red-500" />,
                onClick: () => handleDeleteIconClick(row),
                ariaLabel: "activity-delete",
              },
            ]}
          />
        );
      },
    },
  ], []);

  const breadcrumbLinks = [
    { title: "Site Selection", to: "/site-selection" },
    { title: `${siteFeasibilityData?.trialId}`, to: `/site-selection/${siteSelectionSiteId}/dashboard` },
    {
      title: `Site Feasibility (${siteFeasibilityData?.kitsaId || "N/A"})`,
    },
  ];

  const subheadingComponent = (
    <div className="flex items-center text-sm text-secondary">
      <EnvironmentOutlined className="h-4 w-4 mr-1 flex-shrink-0" />
      <span className="truncate">
        {siteFeasibilityData ? siteFeasibilityData.address : "No Address"}
      </span>
    </div>
  );

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchFilterValues(),
          fetchActivities(),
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

  // Handle filter, search, and pagination changes
  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      setLoading(true);
      await fetchActivities();
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize, search]);

  const fetchFilterValues = async () => {
    try {
      const { activity_type = [], priority = [] } =
        await agenticPlatformGeneralFilterValues({
          module: "site_feasibility_dashboard",
        });

      setActivityTypeOptions(activity_type);
      setPriorityOptions(priority);

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "activity_type":
              return {
                ...f,
                options: activity_type,
              };
            case "priority":
              return {
                ...f,
                options: priority,
              };
            default:
              return f;
          }
        })
      );
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchActivities = async (isReset: boolean = false) => {
    try {
      const activityTypeValue = filters.find((f) => f.key === "activity_type")?.value || "";
      const priorityValue = filters.find((f) => f.key === "priority")?.value || "";

      const cleanActivityType = typeof activityTypeValue === "string" ? activityTypeValue : "";
      const cleanPriority = typeof priorityValue === "string" ? priorityValue : "";

      const payload = isReset
        ? {
          activity_type: "",
          priority: "",
          search: "",
        }
        : {
          activity_type: cleanActivityType,
          priority: cleanPriority,
          search: search || "",
        };

      const response = await getSiteSelectionActivities({
        site_selection_site_id: parseInt(siteSelectionSiteId),
        page: pagination.page - 1,
        page_size: pagination.pageSize,
        ...payload,
      });

      const siteActivities = response?.site_activities || [];
      const paginationData = response?.pagination || {};

      setActivities(siteActivities);
      setPagination((p) => ({
        ...p,
        total: paginationData.total_items || 0,
      }));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to load activities");
      setActivities([]);
    }
  };

  const handleEditActivity = (activity: any) => {
    setSelectedActivity(activity);
    setActivityModalMode("edit");
    setShowActivityModal(true);
  };

  const handleAddActivity = () => {
    setSelectedActivity(null);
    setActivityModalMode("add");
    setShowActivityModal(true);
  };

  const handleDeleteIconClick = (activity: any) => {
    setActivityToDelete(activity);
    setShowDeleteModal(true);
  };

  const confirmDeleteActivity = async () => {
    if (!activityToDelete) return;

    setIsDeleting(true);
    try {
      await deleteSiteSelectionActivity({
        site_selection_site_id: parseInt(siteSelectionSiteId),
        activity_id: activityToDelete.id,
      });

      await fetchActivities();
      showSuccessToast(`Successfully deleted activity.`);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to delete activity.");
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
      setActivityToDelete(null);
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
    setLoading(true);
    await fetchActivities(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    const resetFilters = defaultFilters.map((defaultFilter) => ({
      ...defaultFilter,
      options: filters.find((f) => f.key === defaultFilter.key)?.options || defaultFilter.options || [],
    }));

    setFilters(resetFilters);
    setSearch("");
    setPagination((p) => ({ ...p, page: 1 }));

    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(resetFilters));
    }

    setLoading(true);
    await fetchActivities(true);
    setLoading(false);
  };

  const handleRemoveFilter = async (key: string) => {
    const newFilters = filters.map((f) =>
      f.key === key
        ? {
          ...f,
          value:
            f.type === "checkbox" || f.type === "autocomplete"
              ? []
              : "",
        }
        : f
    );
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleActivityUpdated = async () => {
    await Promise.all([
      fetchActivities(),
      fetchFilterValues(),
    ]);

    if (activityModalMode === "add") {
      showSuccessToast("Activity added successfully");
    } else if (activityModalMode === "edit") {
      showSuccessToast("Activity updated successfully");
    }
  };

  const handleCloseActivityModal = () => {
    setShowActivityModal(false);
    setSelectedActivity(null);
  };

  const handleRowEdit = async (updatedRow: any) => {
    await fetchActivities();
  };

  const tableButtons = [
    {
      onClick: handleAddActivity,
      ariaLabel: "add-activity",
      title: "Add Activity",
      variant: "secondary" as const,
    },
    {
      onClick: () => { },
      ariaLabel: "evaluate-site",
      title: "Evaluate Site",
      variant: "primary" as const,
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
          heading={siteFeasibilityData ? siteFeasibilityData.name : "Site Feasibility"}
          subheading={subheadingComponent}
        />

        <div className="mb-4">
        </div>

        <Table
          id={"site-feasibility-activities-table"}
          columns={columns}
          data={activities}
          loading={loading}
          searchValue={search}
          onSearch={setSearch}
          pagination={pagination}
          filters={filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
          buttons={tableButtons}
          searchPlaceholder="Search activities..."
          expandableRows={true}
          renderExpandedRow={(row) => (
            <ExpandedRow
              row={row}
              priorityOptions={priorityOptions}
              siteSelectionSiteId={siteSelectionSiteId}
              onEdit={handleRowEdit}
            />
          )}
        />
      </MainCard>

      {/* Unified Activity Modal */}
      <ActivityModal
        isOpen={showActivityModal}
        onClose={handleCloseActivityModal}
        onActivityUpdated={handleActivityUpdated}
        siteSelectionSiteId={siteSelectionSiteId}
        activityTypeOptions={activityTypeOptions}
        priorityOptions={priorityOptions}
        mode={activityModalMode}
        activity={selectedActivity}
      />

      {/* Delete Activity Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setActivityToDelete(null);
        }}
        title="Confirm Activity Deletion"
        description={
          activityToDelete ? (
            <>
              Are you sure you want to delete this activity? This action cannot
              be undone.
            </>
          ) : (
            "Are you sure you want to delete this activity? This action cannot be undone."
          )
        }
        confirmLoadingStartIcon={<LoadingOutlined className="animate-spin" />}
        loading={isDeleting}
        onConfirm={confirmDeleteActivity}
        confirmText="Delete Activity"
        cancelText="Cancel"
      />

      {/* Document Viewer Modal */}
      <Modal
        isOpen={showDocumentViewer}
        onClose={handleCloseDocumentViewer}
        title="Document Viewer"
        size="xl"
        footer={
          <div className="flex justify-end">
            <Button
              variant="primary"
              title="Close"
              onClick={handleCloseDocumentViewer}
              className="px-6 py-2"
            />
          </div>
        }
      >
        <div className="px-6 py-6">
          {selectedDocument && (
            <DocumentViewer
              src={selectedDocument.file_path}
              fileName={selectedDocument.file_name}
              className="w-full"
              showPreview={true}
              onDownload={() => {
                console.log(`📄 [SiteFeasibility] Document downloaded: ${selectedDocument.file_name}`);
              }}
            />
          )}
        </div>
      </Modal>
    </div>
  );
}
