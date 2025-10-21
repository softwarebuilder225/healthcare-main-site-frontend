"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { EnvironmentOutlined, DeleteOutlined, EyeOutlined, EditOutlined, PlusOutlined, LoadingOutlined, FileOutlined, CloseOutlined, UserOutlined, MailOutlined, PhoneOutlined, FilePdfOutlined, FileTextOutlined, MobileOutlined } from "@ant-design/icons";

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
import { getSiteSelectionActivities, deleteSiteSelectionActivity, updateSiteSelectionActivity, updateSiteSelectionSite } from "@/app/api/site-selection";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import { getSiteDetailTeamMembers } from "@/app/api/site/detail";


export default function SiteFeasibilityPage() {
  const router = useRouter();
  const params = useParams();
  const { uqId, siteId } = params;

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

  // Team members state
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [loadingTeamMembers, setLoadingTeamMembers] = useState(false);
  const [showTeamMemberModal, setShowTeamMemberModal] = useState(false);
  const [selectedTeamMember, setSelectedTeamMember] = useState<any>(null);

  useEffect(() => {
    if (!siteId) {
      router.push("/site-selection");
    } else {
      const siteData = localStorage.getItem(`site-feasibility-data-${siteId}`);
      setSiteFeasibilityData(siteData ? JSON.parse(siteData) : null);
    }
  }, [siteId, router]);

  // Helper function to get activity type label from options
  const getActivityTypeLabel = (activityType: string): string => {
    const option = activityTypeOptions.find(opt => opt.value === activityType);
    return option?.label || activityType;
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

  const ExpandedRow = ({ row, priorityOptions, siteId, onEdit }: {
    row: any;
    priorityOptions: Array<{ label: string; value: string }>;
    siteId: string;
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
                site_selection_site_id: parseInt(siteId as string),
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
                site_selection_site_id: parseInt(siteId as string),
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
        const label = getActivityTypeLabel(value);
        return <Chip label={label} status={value} />;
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
  ], [activityTypeOptions]);

  const breadcrumbLinks = [
    { title: "Site Selection", to: "/site-selection" },
    { title: `${siteFeasibilityData?.trialId}`, to: `/site-selection/${uqId}/dashboard` },
    {
      title: `Site Feasibility (${siteFeasibilityData?.kitsaId || "N/A"})`,
    },
  ];

  const subheadingComponent = (
    <div className="flex items-center text-sm text-secondary">
      <EnvironmentOutlined className="h-4 w-4 mr-1 flex-shrink-0" />
      <span className="truncate">
        {siteFeasibilityData?.address || "No Address"}
      </span>
    </div>
  );

  // Add this new component for the breadcrumb actions
  const breadcrumbActionsComponent = siteFeasibilityData ? (
    <div className="flex items-center gap-3 mt-2">
      <div className="flex items-center gap-2">
        <StatusCell
          availableStatus={siteFeasibilityData.availableStatus || []}
          row={{
            id: siteFeasibilityData.siteSelectionSiteId || parseInt(Array.isArray(siteId) ? siteId[0] : siteId),
            status: siteFeasibilityData.status || "shortlisted"
          }}
          valueKey="status"
          api={updateSiteSelectionSite}
          buildPayload={(row, status) => ({
            site_selection_id: parseInt(uqId as string),
            site_selection_site_id: row.id,
            status,
          })}
          className={"min-w-[120px]"}
          onSave={async (newStatus) => {
            // Update local storage with new status
            const updatedData = {
              ...siteFeasibilityData,
              status: newStatus
            };
            localStorage.setItem(`site-feasibility-data-${siteId}`, JSON.stringify(updatedData));
            setSiteFeasibilityData(updatedData);
          }}
        />
      </div>

      {/* Site Details Button */}
      <Button
        variant="quaternary"
        size="small"
        title="View Site Details"
        onClick={() => {
          window.open(
            `/s/${siteFeasibilityData.profileId}`,
            '_blank'
          );
        }}
        className="whitespace-nowrap shadow-none"
      />
    </div>
  ) : null;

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

  // Fetch team members when siteFeasibilityData is available
  useEffect(() => {
    if (siteFeasibilityData?.profileId) {
      fetchTeamMembers();
    }
  }, [siteFeasibilityData]);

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

  const fetchTeamMembers = async () => {
    if (!siteFeasibilityData?.profileId) {
      console.log("No profileId available for fetching team members");
      return;
    }

    setLoadingTeamMembers(true);
    try {
      const response = await getSiteDetailTeamMembers({
        profile_id: siteFeasibilityData.profileId,
      });

      setTeamMembers(response?.data?.members || []);
    } catch (err: any) {
      setTeamMembers([]);
    } finally {
      setLoadingTeamMembers(false);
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
        site_selection_site_id: parseInt(Array.isArray(siteId) ? siteId[0] : siteId),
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
        site_selection_site_id: parseInt(Array.isArray(siteId) ? siteId[0] : siteId),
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

  const handleViewTeamMember = (member: any) => {
    setSelectedTeamMember(member);
    setShowTeamMemberModal(true);
  };

  const handleCloseTeamMemberModal = () => {
    setShowTeamMemberModal(false);
    setSelectedTeamMember(null);
  };

  const tableButtons = [
    {
      onClick: handleAddActivity,
      ariaLabel: "add-activity",
      title: "Add Activity",
      variant: "secondary" as const,
    },
    // {
    //   onClick: () => { },
    //   ariaLabel: "evaluate-site",
    //   title: "Evaluate Site",
    //   variant: "primary" as const,
    // },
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
          actions={breadcrumbActionsComponent}
        />

        {/* Team Members Section */}
        {(loadingTeamMembers || teamMembers.length > 0) && (
          <div className="mb-6 mt-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-gray-900">Team Members</h2>
              {teamMembers.length > 0 && (
                <span className="text-xs text-gray-500">
                  {teamMembers.length} member{teamMembers.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>

            {loadingTeamMembers ? (
              <div className="flex items-center justify-center py-8 bg-gray-50 rounded-lg border border-gray-200">
                <LoadingOutlined className="text-xl text-blue-500 animate-spin" />
                <span className="ml-2 text-sm text-gray-600">Loading team members...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {teamMembers.map((member) => (
                  <div
                    key={member.id}
                    className="bg-white rounded-lg border border-gray-200 p-3 hover:shadow-lg hover:border-blue-300 hover:-translate-y-1 transition-all duration-300 cursor-pointer group"
                    onClick={() => handleViewTeamMember(member)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 text-sm truncate group-hover:text-blue-600 transition-colors">
                          {member.display_name || member.full_name || 'N/A'}
                        </h3>
                        {member.role && (
                          <div className="mt-1">
                            <Chip
                              label={member.role}
                              status="note"
                              className="!text-[10px] !px-1.5 !py-0.5 !h-auto !min-h-0"
                            />
                          </div>
                        )}
                        {member.job_title && (
                          <p className="text-[10px] text-gray-500 mt-1 truncate">{member.job_title}</p>
                        )}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewTeamMember(member);
                        }}
                        className="text-green-500 p-1 rounded transition-colors"
                        title="View details"
                      >
                        <EyeOutlined className="text-sm" />
                      </button>
                    </div>

                    <div className="space-y-2 text-xs">
                      {member.email && (
                        <div className="flex items-center gap-2 text-gray-600 group/item hover:text-blue-600 transition-colors">
                          <MailOutlined className="text-gray-400 flex-shrink-0 text-[10px] group-hover/item:text-blue-500" />
                          <a
                            href={`mailto:${member.email}`}
                            onClick={(e) => e.stopPropagation()}
                            className="truncate text-[10px]"
                            title={member.email}
                          >
                            {member.email}
                          </a>
                        </div>
                      )}

                      {member.phone && (
                        <div className="flex items-center gap-2 text-gray-600 group/item hover:text-green-600 transition-colors">
                          <PhoneOutlined className="text-gray-400 flex-shrink-0 text-[10px] group-hover/item:text-green-500" />
                          <a
                            href={`tel:${member.phone}`}
                            onClick={(e) => e.stopPropagation()}
                            className="text-[10px]"
                            title="Phone"
                          >
                            {member.phone}
                          </a>
                        </div>
                      )}

                      {member.mobile_phone && (
                        <div className="flex items-center gap-2 text-gray-600 group/item hover:text-purple-600 transition-colors">
                          <MobileOutlined className="text-gray-400 flex-shrink-0 text-[10px] group-hover/item:text-purple-500" />
                          <a
                            href={`tel:${member.mobile_phone}`}
                            onClick={(e) => e.stopPropagation()}
                            className="text-[10px]"
                            title="Mobile"
                          >
                            {member.mobile_phone}
                          </a>
                        </div>
                      )}

                      {member.cv_url && (
                        <div className="flex items-center gap-2 text-gray-600 group/item hover:text-red-600 transition-colors">
                          <FilePdfOutlined className="text-gray-400 flex-shrink-0 text-[10px] group-hover/item:text-red-500" />
                          <a
                            href={member.cv_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="truncate text-[10px]"
                            title={member.cv_url}
                          >
                            View CV
                          </a>
                        </div>
                      )}

                      {member.notes && (
                        <div className="mt-2 pt-2 border-t border-gray-100">
                          <p className="text-[10px] text-gray-500 line-clamp-2 italic" title={member.notes}>
                            <span className="font-bold">Notes: </span>{member.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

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
              siteId={Array.isArray(siteId) ? siteId[0] : siteId}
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
        siteId={Array.isArray(siteId) ? siteId[0] : siteId}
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

      {/* Team Member Details Modal */}
      <Modal
        isOpen={showTeamMemberModal}
        onClose={handleCloseTeamMemberModal}
        title="Team Member Details"
        size="xl"
        footer={
          <div className="flex justify-end gap-3">
            <Button
              variant="primary"
              title="Close"
              onClick={handleCloseTeamMemberModal}
              className="px-6 py-2"
            />
          </div>
        }
      >
        {selectedTeamMember && (
          <div className="px-6 py-4">
            {/* Header Section */}
            <div className="pb-6 border-b border-gray-200">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-2xl font-bold text-gray-900">
                      {selectedTeamMember.title && `${selectedTeamMember.title} `}
                      {selectedTeamMember.display_name || selectedTeamMember.full_name}
                    </h3>
                    {!selectedTeamMember.is_active && (
                      <Chip label="Inactive" status="error" />
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 items-center">
                    {selectedTeamMember.role && (
                      <Chip label={selectedTeamMember.role} status="primary" />
                    )}
                    {selectedTeamMember.job_title && (
                      <span className="text-gray-600 font-medium">{selectedTeamMember.job_title}</span>
                    )}
                  </div>

                  {selectedTeamMember.department && (
                    <p className="text-gray-500 mt-2 text-sm">
                      <span className="font-medium">Department:</span> {selectedTeamMember.department}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Contact Information Section */}
            <div className="mt-6 space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <MailOutlined className="text-blue-600" />
                Contact Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedTeamMember.email && (
                  <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <MailOutlined className="text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Email</p>
                        <a
                          href={`mailto:${selectedTeamMember.email}`}
                          className="text-blue-600 hover:text-blue-700 font-medium truncate block"
                        >
                          {selectedTeamMember.email}
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {selectedTeamMember.phone && (
                  <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <PhoneOutlined className="text-green-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Phone</p>
                        <a
                          href={`tel:${selectedTeamMember.phone}`}
                          className="text-green-600 hover:text-green-700 font-medium"
                        >
                          {selectedTeamMember.phone}
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {selectedTeamMember.mobile_phone && (
                  <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <MobileOutlined className="text-purple-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Mobile</p>
                        <a
                          href={`tel:${selectedTeamMember.mobile_phone}`}
                          className="text-purple-600 hover:text-purple-700 font-medium"
                        >
                          {selectedTeamMember.mobile_phone}
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Credentials Section */}
            {selectedTeamMember.credentials?.length > 0 && (
              <div className="mt-6 space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <FileTextOutlined className="text-blue-600" />
                  Credentials
                </h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex flex-wrap gap-2">
                    {selectedTeamMember.credentials.map((cred: string, index: number) => (
                      <Chip key={index} label={cred} status="success" />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Qualifications Section */}
            {Object.keys(selectedTeamMember.qualifications || {}).length > 0 && (
              <div className="mt-6 space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <FileTextOutlined className="text-blue-600" />
                  Qualifications
                </h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="space-y-3">
                    {Object.entries(selectedTeamMember.qualifications).map(([key, value]: [string, any], index) => (
                      <div key={index} className="bg-white rounded-lg p-3 border border-gray-200">
                        <p className="text-sm font-semibold text-gray-900 mb-2 capitalize">{key}</p>
                        {Array.isArray(value) ? (
                          <ul className="space-y-1">
                            {value.map((item: any, idx: number) => (
                              <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                                <span className="text-blue-500 mt-1">•</span>
                                <span>{String(item)}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-gray-700">{String(value)}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* CV / Resume Section */}
            {selectedTeamMember.cv_url && (
              <div className="mt-6 space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <FilePdfOutlined className="text-blue-600" />
                  CV / Resume
                </h4>
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                  <a
                    href={selectedTeamMember.cv_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-sm">
                        <FilePdfOutlined className="text-2xl text-red-500" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                          {selectedTeamMember.cv_filename || "Curriculum Vitae"}
                        </p>
                        <p className="text-xs text-gray-500">Click to view or download</p>
                      </div>
                    </div>
                    <EyeOutlined className="text-xl text-blue-600 group-hover:text-blue-700" />
                  </a>
                  {selectedTeamMember.cv_info?.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-blue-200">
                      <p className="text-xs text-gray-600 mb-2 font-medium">CV Information:</p>
                      <div className="space-y-1">
                        {selectedTeamMember.cv_info.map((info: any, index: number) => (
                          <p key={index} className="text-xs text-gray-700">• {String(info)}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tags Section */}
            {selectedTeamMember.tags?.length > 0 && (
              <div className="mt-6 space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <span className="text-blue-600">#</span>
                  Tags
                </h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex flex-wrap gap-2">
                    {selectedTeamMember.tags.map((tag: string, index: number) => (
                      <Chip key={index} label={`#${tag}`} status="tag" />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Notes Section */}
            {selectedTeamMember.notes && (
              <div className="mt-6 space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <FileTextOutlined className="text-yellow-600" />
                  Notes
                </h4>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed text-sm">
                    {selectedTeamMember.notes}
                  </p>
                </div>
              </div>
            )}

            {/* Social Profiles Section */}
            {Object.keys(selectedTeamMember.social_profiles || {}).length > 0 && (
              <div className="mt-6 space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <UserOutlined className="text-blue-600" />
                  Social Profiles
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Object.entries(selectedTeamMember.social_profiles).map(([platform, url]: [string, any], index) => (
                    <a
                      key={index}
                      href={String(url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200 group"
                    >
                      <span className="capitalize font-medium text-gray-900">{platform}</span>
                      <EyeOutlined className="text-blue-600 group-hover:text-blue-700" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* External References Section */}
            {Object.keys(selectedTeamMember.external_references || {}).length > 0 && (
              <div className="mt-6 space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <FileOutlined className="text-blue-600" />
                  External References
                </h4>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="space-y-2">
                    {Object.entries(selectedTeamMember.external_references).map(([key, value]: [string, any], index) => (
                      <div key={index} className="flex items-start justify-between py-2 border-b border-gray-200 last:border-0">
                        <span className="text-sm font-medium text-gray-700 capitalize">{key}:</span>
                        <span className="text-sm text-gray-600 text-right max-w-[60%]">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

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
              compact={true}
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
