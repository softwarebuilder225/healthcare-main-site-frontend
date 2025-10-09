"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { EnvironmentOutlined, DeleteOutlined, EyeOutlined, EditOutlined, PlusOutlined, LoadingOutlined, FileOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Chip from "@/components/ui/Chip";
import StatusCell from "@/components/ui/table/cell/StatusCell";
// import TagCell from "@/components/ui/table/cell/TagCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import ActivityModal from "./ActivityModal";
import { getSiteSelectionActivities, deleteSiteSelectionActivity, updateSiteSelectionActivity } from "@/app/api/site-selection";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
// import { convertSingleOptions } from "@/utils";


export default function SiteFeasibilityPage() {
  const router = useRouter();
  const params = useParams();
  const { uqId: siteSelectionId, siteId } = params;
  const siteSelectionSiteId = siteSelectionId as string; // This is the correct site_selection_site_id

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
    // {
    //   key: "tags",
    //   label: "Tags",
    //   chipLabel: "Tags",
    //   type: "autocomplete" as const,
    //   value: [],
    //   options: [],
    // },
  ];

  const [filters, setFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          const parsedFilters = JSON.parse(stored);
          // Normalize the values based on filter type
          return parsedFilters.map((filter: FilterField) => {
            if (filter.type === "select" && Array.isArray(filter.value)) {
              // If select type has array value, convert to empty string
              return { ...filter, value: "" };
            }
            if ((filter.type === "checkbox" || filter.type === "autocomplete") && typeof filter.value === "string") {
              // If array type has string value, convert to empty array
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

  // Add this new state for document viewer modal
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<any>(null);

  // Filter options from API
  const [activityTypeOptions, setActivityTypeOptions] = useState<Array<{ label: string; value: string }>>([]);
  const [priorityOptions, setPriorityOptions] = useState<Array<{ label: string; value: string }>>([]);
  // const [tagOptions, setTagOptions] = useState<Array<{ label: string; value: string }>>([]);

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

  const ExpandedRow = ({ row, priorityOptions, tagOptions, siteSelectionSiteId, onEdit }: {
    row: any;
    priorityOptions: Array<{ label: string; value: string }>;
    tagOptions: Array<{ label: string; value: string }>;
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

          {/* Tags */}
          {/* <div className="flex flex-col gap-2 w-[250px]">
            <h3 className="text-body-sm font-semibold text-secondary-900">
              Tags
            </h3>
            <TagCell
              row={row}
              api={updateSiteSelectionActivity}
              buildPayload={(row: any, tags: any) => ({
                site_selection_site_id: parseInt(siteSelectionSiteId),
                activity_id: row.id,
                tags: tags,
              })}
              tagOptions={tagOptions.map(option => option.value) || []}
              onSave={onEdit}
              value={row.tags || []}
            />
          </div> */}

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
              <div className="flex flex-col gap-1">
                {documents.map((doc: any, index: number) => (
                  <button
                    key={doc.document_id || index}
                    onClick={(e) => handleDocumentClick(doc, e)}
                    className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 hover:underline truncate text-left"
                    title={doc.file_name}
                  >
                    <FileOutlined className="flex-shrink-0" />
                    <span className="truncate">{doc.file_name}</span>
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
              // {
              //   icon: <EyeOutlined className="text-green-500" />,
              //   onClick: () => handleViewActivity(row),
              //   ariaLabel: "activity-view",
              // },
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
  ], [activityTypeOptions, priorityOptions, siteFeasibilityData, siteSelectionSiteId]);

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
        // Fetch filter values FIRST, then activities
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
      const { tags = [], activity_type = [], priority = [] } =
        await agenticPlatformGeneralFilterValues({
          module: "site_feasibility_dashboard",
        });

      // Store options for modal BEFORE updating filters
      setActivityTypeOptions(activity_type);
      setPriorityOptions(priority);
      // setTagOptions(convertSingleOptions(tags));

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            // case "tags":
            //   return {
            //     ...f,
            //     options: convertSingleOptions(tags),
            //   };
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
      // const tagsValue = filters.find((f) => f.key === "tags")?.value || [];

      // Ensure values are the correct type
      const cleanActivityType = typeof activityTypeValue === "string" ? activityTypeValue : "";
      const cleanPriority = typeof priorityValue === "string" ? priorityValue : "";
      // const cleanTags = Array.isArray(tagsValue) ? tagsValue : [];

      const payload = isReset
        ? {
          activity_type: "",
          priority: "",
          // tags: [],
          search: "",
        }
        : {
          activity_type: cleanActivityType,
          priority: cleanPriority,
          // tags: cleanTags.map((v: any) => v.value),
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

  const handleViewActivity = (activity: any) => {
    setSelectedActivity(activity);
    setActivityModalMode("detail");
    setShowActivityModal(true);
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

      // Refresh the data after deletion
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

  // Add this handler function
  const handleDocumentClick = (doc: any, e: React.MouseEvent) => {
    e.preventDefault();
    setSelectedDocument(doc);
    setShowDocumentViewer(true);
  };

  // Add this DocumentViewer Modal component before the return statement
  const DocumentViewer = ({ isOpen, onClose, document }: { isOpen: boolean; onClose: () => void; document: any }) => {
    const [documentSrc, setDocumentSrc] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>('');

    useEffect(() => {
      if (!isOpen || !document) return;

      const loadDocument = async () => {
        setLoading(true);
        setError('');

        try {
          if (document.file_path.includes('cloudfront.net') && document.file_path.includes('/authenticated/')) {
            const proxyUrl = `/api/image-proxy?url=${encodeURIComponent(document.file_path)}`;
            const response = await fetch(proxyUrl, { credentials: 'include' });

            if (!response.ok) {
              throw new Error(`Failed to load document: ${response.status}`);
            }

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            setDocumentSrc(url);
          } else {
            setDocumentSrc(document.file_path);
          }
        } catch (err: any) {
          console.error('Failed to load document:', err);
          setError(err.message || 'Failed to load document');
        } finally {
          setLoading(false);
        }
      };

      loadDocument();

      return () => {
        if (documentSrc.startsWith('blob:')) {
          URL.revokeObjectURL(documentSrc);
        }
      };
    }, [isOpen, document]);

    if (!isOpen) return null;

    const isImage = document?.file_name?.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i);
    const isPdf = document?.file_name?.match(/\.pdf$/i);
    const isOfficeDoc = document?.file_name?.match(/\.(doc|docx|xls|xlsx|ppt|pptx)$/i);

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" onClick={onClose}>
        <div className="bg-white rounded-lg max-w-6xl max-h-[90vh] w-full mx-4 flex flex-col" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="text-lg font-semibold">{document?.file_name}</h3>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <span className="text-2xl">&times;</span>
            </button>
          </div>
          
          <div className="flex-1 overflow-auto p-4">
            {loading && (
              <div className="flex items-center justify-center h-64">
                <LoadingOutlined className="text-4xl animate-spin" />
              </div>
            )}
            
            {error && (
              <div className="flex items-center justify-center h-64 text-red-500">
                {error}
              </div>
            )}
            
            {!loading && !error && documentSrc && (
              <>
                {isImage && (
                  <img src={documentSrc} alt={document.file_name} className="max-w-full h-auto mx-auto" />
                )}
                {isPdf && (
                  <iframe src={documentSrc} className="w-full h-[70vh]" title={document.file_name} />
                )}
                {isOfficeDoc && (
                  <iframe 
                    src={`https://docs.google.com/gview?url=${encodeURIComponent(documentSrc)}&embedded=true`}
                    className="w-full h-[70vh]" 
                    title={document.file_name}
                  />
                )}
                {!isImage && !isPdf && !isOfficeDoc && (
                  <div className="text-center">
                    <p className="mb-4">Preview not available for this file type.</p>
                    <a
                      href={documentSrc}
                      download={document.file_name}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      <FileOutlined />
                      Download File
                    </a>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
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
    // Refresh activities and filter values after adding/updating
    await Promise.all([
      fetchActivities(),
      fetchFilterValues(), // Refresh to get new tags if created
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
              tagOptions={[]}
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
        // tagOptions={tagOptions}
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

      {/* Add DocumentViewer Modal */}
      <DocumentViewer
        isOpen={showDocumentViewer}
        onClose={() => {
          setShowDocumentViewer(false);
          setSelectedDocument(null);
        }}
        document={selectedDocument}
      />
    </div>
  );
}
