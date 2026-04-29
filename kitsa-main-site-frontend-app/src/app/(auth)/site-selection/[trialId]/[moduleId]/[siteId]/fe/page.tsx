"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  EnvironmentOutlined,
  DeleteOutlined,
  EyeOutlined,
  EditOutlined,
  LoadingOutlined,
  FileOutlined,
  CloseOutlined,
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  MobileOutlined,
  PlusOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageHeader from "@/components/ui/PageHeader";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Chip from "@/components/ui/Chip";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import DocumentViewer from "@/components/ui/DocumentViewer";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import ActivityModal from "./ActivityModal";
import TeamMemberlModal from "./TeamMemberModal";
import {
  getSiteSelectionActivities,
  deleteSiteSelectionActivity,
  updateSiteSelectionActivity,
  updateSiteSelectionSite,
  listSiteSelectionSiteTeamMembers,
  deleteSiteSelectionSiteTeamMember,
} from "@/app/api/site-selection";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import { getSiteTeamMembers } from "@/app/api/profiles/sites/team_members";
import { getTrialDetail } from "@/app/api/my-trials/apb";
import type { MyTrial } from "@/types/my-trials";

export default function SiteFeasibilityPage() {
  const router = useRouter();
  const params = useParams();
  const { trialId, moduleId, siteId } = params;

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
    {
      key: "activity_detail",
      label: "Activity Detail",
      chipLabel: "Detail",
      type: "text" as const,
      value: "",
      placeholder: "Search activity details...",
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
            if (
              (filter.type === "checkbox" || filter.type === "autocomplete") &&
              typeof filter.value === "string"
            ) {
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
  const [trialDetails, setTrialDetails] = useState<(MyTrial & { id?: number }) | null>(null);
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
  const [activityModalMode, setActivityModalMode] = useState<
    "add" | "edit" | "detail"
  >("add");
  const [selectedActivity, setSelectedActivity] = useState<any>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [activityToDelete, setActivityToDelete] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Document viewer state
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<any>(null);

  // Filter options from API
  const [activityTypeOptions, setActivityTypeOptions] = useState<
    Array<{ label: string; value: string }>
  >([]);
  const [priorityOptions, setPriorityOptions] = useState<
    Array<{ label: string; value: string }>
  >([]);

  // contacts state
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [loadingTeamMembers, setLoadingTeamMembers] = useState(false);
  const [showTeamMemberModal, setShowTeamMemberModal] = useState(false);
  const [selectedTeamMember, setSelectedTeamMember] = useState<any>(null);
  const [teamMemberModalMode, setTeamMemberModalMode] = useState<
    "add" | "edit" | "detail"
  >("detail");

  // Private contacts state
  const [mySiteTeamMembers, setMySiteTeamMembers] = useState<any[]>([]);
  const [loadingMySiteTeamMembers, setLoadingMySiteTeamMembers] =
    useState(false);
  const [showDeletePrivateMemberModal, setShowDeletePrivateMemberModal] =
    useState(false);
  const [privateMemberToDelete, setPrivateMemberToDelete] = useState<any>(null);
  const [isDeletingPrivateMember, setIsDeletingPrivateMember] = useState(false);

  // Unified list for display (adds a flag to differentiate private/public)
  const combinedTeamMembers = useMemo(
    () => [
      ...(teamMembers || []).map((m: any) => ({ ...m, __private: false })),
      ...(mySiteTeamMembers || []).map((m: any) => ({ ...m, __private: true })),
    ],
    [teamMembers, mySiteTeamMembers]
  );

  // Single loading flag for entire section
  const isTeamMembersLoading = loadingTeamMembers || loadingMySiteTeamMembers;

  useEffect(() => {
    if (!siteId) {
      router.push("/site-selection");
    } else {
      const siteData = localStorage.getItem(`site-feasibility-data-${siteId}`);
      setSiteFeasibilityData(siteData ? JSON.parse(siteData) : null);
    }
    if (trialId) {
      getTrialDetail(parseInt(trialId as string))
        .then((data: any) => setTrialDetails(data))
        .catch(() => { });
    }
  }, [siteId, trialId, router]);

  const handleDocumentClick = (doc: any) => {
    setSelectedDocument(doc);
    setShowDocumentViewer(true);
  };

  const handleCloseDocumentViewer = () => {
    setShowDocumentViewer(false);
    setSelectedDocument(null);
  };

  const columns = useMemo(
    () => [
      {
        label: "Created Date",
        accessor: "created_at",
        sortable: true,
        width: "12%",
        renderCell: (row: any, value: any) => {
          const date = new Date(value);
          return (
            <span className="text-sm font-semibold text-foreground">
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
        width: "20%",
        renderCell: (row: any, value: any) => {
          // Use the value as-is without formatting
          return <Chip label={value} status={value} />;
        },
      },
      {
        label: "Activity Detail",
        accessor: "activity_detail",
        sortable: true,
        width: "53%",
        renderCell: (row: any, value: any) => {
          const documents = row.documents || [];
          const activityDate = row.activity_info?.date;

          return (
            <div className="flex flex-col gap-2">
              {activityDate && (
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium text-muted-foreground">
                    Activity Date:
                  </span>
                  <Chip
                    label={new Date(activityDate).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                    status="primary"
                    className="!text-[10px] !px-2 !py-0.5 !h-auto !min-h-0"
                  />
                </div>
              )}
              <div className="text-sm text-foreground whitespace-pre-wrap break-words">
                {value}
              </div>
              {documents.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {documents.map((doc: any, index: number) => (
                    <button
                      key={doc.document_id || index}
                      onClick={() => handleDocumentClick(doc)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-primary/5 hover:bg-primary/10 text-primary rounded-md text-xs font-medium transition-colors"
                      title={doc.file_name}
                    >
                      <FileOutlined className="text-xs" />
                      <span className="max-w-[150px] truncate">
                        {doc.file_name}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        },
      },
      {
        label: "Priority",
        accessor: "priority",
        sortable: true,
        width: "15%",
        renderCell: (row: any, value: any) => {
          return (
            <StatusCell
              availableStatus={priorityOptions}
              row={row}
              valueKey="priority"
              api={updateSiteSelectionActivity}
              buildPayload={(row, priority) => ({
                site_selection_site_id: parseInt(siteId as string),
                activity_id: row.id,
                trial_id: parseInt(trialId as string),
                module_id: parseInt(moduleId as string),
                priority,
              })}
              className={"min-w-[120px]"}
            />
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
                  icon: <EditOutlined className="text-primary" />,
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
    ],
    [activities, activityTypeOptions]
  );

  const breadcrumbLinks = [
    { title: "Site Selection", to: "/site-selection" },
    {
      title: `${trialDetails?.trial_id || trialDetails?.trial_display_id || trialId || "..."}`,
      to: `/site-selection/${trialId}/${moduleId}/dashboard`,
    },
    {
      title: `Site Feasibility ${siteFeasibilityData?.kitsaId && `(${siteFeasibilityData.kitsaId})`}`,
    },
  ];

  const subheadingComponent = (
    <div className="flex items-center text-sm text-muted-foreground">
      <EnvironmentOutlined className="h-4 w-4 mr-1 flex-shrink-0" />
      <span
        className="truncate"
        title={siteFeasibilityData?.address || ""}
      >
        {siteFeasibilityData?.address || ""}
      </span>
    </div>
  );

  const breadcrumbActionsComponent = siteFeasibilityData ? (
    <div className="flex items-center gap-3 mt-2">
      <div className="flex items-center gap-2">
        <StatusCell
          availableStatus={siteFeasibilityData.availableStatus || []}
          row={{
            id:
              siteFeasibilityData.siteSelectionSiteId ||
              parseInt(Array.isArray(siteId) ? siteId[0] : siteId),
            status: siteFeasibilityData.status || "shortlisted",
          }}
          valueKey="status"
          api={updateSiteSelectionSite}
          buildPayload={(row, status) => ({
            site_selection_id: parseInt(moduleId as string),
            site_selection_site_id: row.id,
            trial_id: parseInt(trialId as string),
            status,
          })}
          className={"min-w-[120px]"}
          onSave={async (newStatus) => {
            // Update local storage with new status
            const updatedData = {
              ...siteFeasibilityData,
              status: newStatus,
            };
            localStorage.setItem(
              `site-feasibility-data-${siteId}`,
              JSON.stringify(updatedData)
            );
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
          window.open(`/s/${siteFeasibilityData.profileId}`, "_blank");
        }}
        className="whitespace-nowrap shadow-md"
      />
    </div>
  ) : null;

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchFilterValues(), fetchActivities(), fetchMySiteTeamMembers()]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
      }
    };

    initializeData();
  }, []);

  // Fetch public contacts when siteFeasibilityData is available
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

      // Use activity_type values as-is without any formatting
      const activityTypeOptions = activity_type.map((type: string) => ({
        value: type,
        label: type,
      }));

      setActivityTypeOptions(activityTypeOptions);
      setPriorityOptions(priority);

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "activity_type":
              return {
                ...f,
                options: activityTypeOptions,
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
      console.error(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchTeamMembers = async () => {
    if (!siteFeasibilityData?.profileId) {
      console.log("No profileId available for fetching contacts");
      return;
    }

    setLoadingTeamMembers(true);
    try {
      const response = await getSiteTeamMembers({
        profile_id: siteFeasibilityData.profileId,
      });

      setTeamMembers(response?.data?.members || []);
    } catch (err: any) {
      setTeamMembers([]);
    } finally {
      setLoadingTeamMembers(false);
    }
  };

  const fetchMySiteTeamMembers = async () => {
    setLoadingMySiteTeamMembers(true);
    try {
      const resp = await listSiteSelectionSiteTeamMembers({
        site_selection_site_id: parseInt(Array.isArray(siteId) ? siteId[0] : siteId as string),
        trial_id: parseInt(Array.isArray(trialId) ? trialId[0] : trialId as string),
        module_id: parseInt(Array.isArray(moduleId) ? moduleId[0] : moduleId as string),
        page: 0,
        page_size: 100,
        sort_by: "created_at",
        sort_dir: "desc",
      });
      setMySiteTeamMembers(resp?.team_members || []);
    } catch (e: any) {
      setMySiteTeamMembers([]);
    } finally {
      setLoadingMySiteTeamMembers(false);
    }
  };

  const fetchActivities = async (isReset: boolean = false) => {
    try {
      const activityTypeValue =
        filters.find((f) => f.key === "activity_type")?.value || "";
      const priorityValue =
        filters.find((f) => f.key === "priority")?.value || "";
      const activityDetailValue =
        filters.find((f) => f.key === "activity_detail")?.value || "";

      const cleanActivityType =
        typeof activityTypeValue === "string" ? activityTypeValue : "";
      const cleanPriority =
        typeof priorityValue === "string" ? priorityValue : "";
      const cleanActivityDetail =
        typeof activityDetailValue === "string" ? activityDetailValue : "";

      const payload = isReset
        ? {
          activity_type: "",
          priority: "",
          activity_detail: "",
          search: "",
        }
        : {
          activity_type: cleanActivityType,
          priority: cleanPriority,
          activity_detail: cleanActivityDetail,
          search: search || "",
        };

      const response = await getSiteSelectionActivities({
        site_selection_site_id: parseInt(
          Array.isArray(siteId) ? siteId[0] : siteId
        ),
        trial_id: parseInt(trialId as string),
        module_id: parseInt(moduleId as string),
        page: pagination.page - 1,
        page_size: pagination.pageSize,
        activity_type: payload.activity_type ? [payload.activity_type].filter(Boolean) : undefined,
        priority: payload.priority ? [payload.priority].filter(Boolean) : undefined,
        activity_detail: payload.activity_detail || payload.search || undefined,
      });

      const siteActivities = response?.site_activities || [];
      const paginationData = response?.pagination || {};

      setActivities(siteActivities);
      setPagination((p) => ({
        ...p,
        total: paginationData.total_items || 0,
      }));
    } catch (err: any) {
      console.error(err?.message || "Failed to load activities");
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

  const handleAddMySiteTeamMember = () => {
    setSelectedTeamMember(null);
    setTeamMemberModalMode("add");
    setShowTeamMemberModal(true);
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
        site_selection_site_id: parseInt(
          Array.isArray(siteId) ? siteId[0] : siteId
        ),
        activity_id: activityToDelete.id,
        trial_id: parseInt(Array.isArray(trialId) ? trialId[0] : trialId as string),
        module_id: parseInt(Array.isArray(moduleId) ? moduleId[0] : moduleId as string),
      });

      await fetchActivities();
      showSuccessToast(`Successfully deleted activity.`);
    } catch (error: any) {
      console.error(error?.message || "Failed to delete activity.");
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
      setActivityToDelete(null);
    }
  };

  const handleDeletePrivateTeamMemberClick = (member: any) => {
    setPrivateMemberToDelete(member);
    setShowDeletePrivateMemberModal(true);
  };

  const confirmDeletePrivateTeamMember = async () => {
    if (!privateMemberToDelete) return;
    setIsDeletingPrivateMember(true);
    try {
      await deleteSiteSelectionSiteTeamMember({
        team_member_id: Number(privateMemberToDelete.id),
        trial_id: parseInt(Array.isArray(trialId) ? trialId[0] : trialId as string),
        module_id: parseInt(Array.isArray(moduleId) ? moduleId[0] : moduleId as string),
      });
      await fetchMySiteTeamMembers();
      showSuccessToast("Contact deleted.");
    } catch (err: any) {
      console.error(err?.message || "Failed to delete contact.");
    } finally {
      setIsDeletingPrivateMember(false);
      setShowDeletePrivateMemberModal(false);
      setPrivateMemberToDelete(null);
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
      options:
        filters.find((f) => f.key === defaultFilter.key)?.options ||
        defaultFilter.options ||
        [],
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
          value: f.type === "checkbox" || f.type === "autocomplete" ? [] : "",
        }
        : f
    );
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleActivityUpdated = async () => {
    const wasAdd = activityModalMode === "add";
    const wasEdit = activityModalMode === "edit";

    setLoading(true);
    try {
      await Promise.all([fetchActivities(), fetchFilterValues()]);
    } finally {
      setLoading(false);
    }

    if (wasAdd) {
      showSuccessToast("Activity added successfully");
    } else if (wasEdit) {
      showSuccessToast("Activity updated successfully");
    }
  };

  const handleCloseActivityModal = () => {
    setShowActivityModal(false);
    setSelectedActivity(null);
  };

  const handleViewTeamMember = (member: any) => {
    setSelectedTeamMember(member);
    setTeamMemberModalMode("detail");
    setShowTeamMemberModal(true);
  };

  const handleCloseTeamMemberModal = () => {
    setShowTeamMemberModal(false);
    setSelectedTeamMember(null);
  };

  const handleViewPrivateTeamMember = (member: any) => {
    setSelectedTeamMember(member);
    setTeamMemberModalMode("detail");
    setShowTeamMemberModal(true);
  };

  const handleEditPrivateTeamMember = (member: any) => {
    setSelectedTeamMember(member);
    setTeamMemberModalMode("edit");
    setShowTeamMemberModal(true);
  };

  const tableButtons: any[] = [];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader
        label="Site Selection"
        title={siteFeasibilityData ? siteFeasibilityData.name : "Site Feasibility"}
        meta={
          <div className="flex flex-wrap items-center gap-3 mt-1">
            {subheadingComponent}
            {siteFeasibilityData && (
              <>
                <span className="text-border">·</span>
                <StatusCell
                  availableStatus={siteFeasibilityData.availableStatus || []}
                  row={{
                    id:
                      siteFeasibilityData.siteSelectionSiteId ||
                      parseInt(Array.isArray(siteId) ? siteId[0] : siteId),
                    status: siteFeasibilityData.status || "shortlisted",
                  }}
                  valueKey="status"
                  api={updateSiteSelectionSite}
                  buildPayload={(row, status) => ({
                    site_selection_id: parseInt(moduleId as string),
                    site_selection_site_id: row.id,
                    trial_id: parseInt(trialId as string),
                    status,
                  })}
                  className="min-w-[120px]"
                  onSave={async (newStatus) => {
                    const updatedData = { ...siteFeasibilityData, status: newStatus };
                    localStorage.setItem(`site-feasibility-data-${siteId}`, JSON.stringify(updatedData));
                    setSiteFeasibilityData(updatedData);
                  }}
                />
                <span className="text-border">·</span>
                <Button
                  variant="outline"
                  size="sm"
                  title="View Site Details"
                  className="h-7 px-3 text-xs shadow-none"
                  onClick={() => window.open(`/s/${siteFeasibilityData.profileId}`, "_blank")}
                />
              </>
            )}
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              startIcon={<PlusOutlined />}
              title="Add Contact"
              onClick={handleAddMySiteTeamMember}
            />
            <Button
              variant="gradient"
              size="sm"
              startIcon={<PlusOutlined />}
              title="Add Activity"
              onClick={handleAddActivity}
            />
          </div>
        }
      />
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={false}
      >

        {/* Contacts (Public + Private in one grid) */}
        {(isTeamMembersLoading || combinedTeamMembers.length > 0) && (
          <div className="mb-6 mt-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-foreground">
                Contacts
              </h2>
              {!isTeamMembersLoading && combinedTeamMembers.length > 0 && (
                <span className="text-xs text-muted-foreground">
                  {combinedTeamMembers.length} contact
                  {combinedTeamMembers.length !== 1 ? "s" : ""}
                </span>
              )}
            </div>

            {isTeamMembersLoading ? (
              <div className="flex items-center justify-center py-8 bg-background rounded-lg border border-border">
                <LoadingOutlined className="text-xl text-primary animate-spin" />
                <span className="ml-2 text-sm text-muted-foreground">
                  Loading contacts...
                </span>
              </div>
            ) : combinedTeamMembers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                {combinedTeamMembers.map((member: any) => (
                  <div
                    key={member.id}
                    className="bg-card rounded-lg border border-border p-3 hover:shadow-lg hover:border-primary/30 hover:-translate-y-1 transition-all duration-300 cursor-pointer group"
                    onClick={() =>
                      member.__private
                        ? handleViewPrivateTeamMember(member)
                        : handleViewTeamMember(member)
                    }
                  >
                    <div
                      className={`flex items-start justify-between ${member.__private ? "mb-1" : "mb-3"
                        }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3
                            className="font-semibold text-foreground text-sm truncate group-hover:text-primary transition-colors"
                            title={member.display_name || member.full_name}
                          >
                            {member.display_name || member.full_name}
                          </h3>
                          {member.__private && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-muted text-foreground font-semibold uppercase">
                              Private
                            </span>
                          )}
                        </div>
                        {(member.role || member.job_title) && (
                          <div
                            className={`flex items-center gap-2 min-w-0 ${member.__private ? "mt-0" : "mt-1"
                              }`}
                          >
                            {member.role && (
                              <span title={member.role}>
                                <Chip
                                  label={member.role}
                                  status="note"
                                  className="!text-[10px] !px-1.5 !py-0.5 !h-auto !min-h-0"
                                />
                              </span>
                            )}
                            {member.job_title && (
                              <span
                                className="text-[10px] text-muted-foreground font-semibold truncate"
                                title={member.job_title}
                              >
                                {member.job_title}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      {member.__private ? (
                        <div className="flex flex-col gap-0.5 ml-0.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewPrivateTeamMember(member);
                            }}
                            className="text-green-500 p-0.5 rounded hover:bg-green-50 leading-none"
                            title="View details"
                          >
                            <EyeOutlined className="text-[11px]" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditPrivateTeamMember(member);
                            }}
                            className="text-primary p-0.5 rounded hover:bg-primary/5 leading-none"
                            title="Edit"
                          >
                            <EditOutlined className="text-[11px]" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeletePrivateTeamMemberClick(member);
                            }}
                            className="text-red-500 p-0.5 rounded hover:bg-red-50 leading-none"
                            title="Delete"
                          >
                            <DeleteOutlined className="text-[11px]" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewTeamMember(member);
                          }}
                          className="text-green-500 p-0.5 rounded transition-colors leading-none"
                          title="View details"
                        >
                          <EyeOutlined className="text-[11px]" />
                        </button>
                      )}
                    </div>

                    <div className="space-y-2 text-xs">
                      {member.email && (
                        <div className="flex items-center gap-2 text-muted-foreground group/item hover:text-primary transition-colors">
                          <MailOutlined className="text-muted-foreground flex-shrink-0 text-[10px] group-hover/item:text-primary" />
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

                      {(member.phone || member.mobile_phone) && (
                        <div className="flex items-center gap-4 text-muted-foreground">
                          {member.phone && (
                            <div className="flex items-center gap-2 group/item hover:text-green-600 transition-colors">
                              <PhoneOutlined className="text-muted-foreground flex-shrink-0 text-[10px] group-hover/item:text-green-500" />
                              <a
                                href={`tel:${member.phone}`}
                                onClick={(e) => e.stopPropagation()}
                                className="text-[10px] whitespace-nowrap"
                                title={member.phone}
                              >
                                {member.phone}
                              </a>
                            </div>
                          )}
                          {member.mobile_phone && (
                            <div className="flex items-center gap-2 group/item hover:text-purple-600 transition-colors">
                              <MobileOutlined className="text-muted-foreground flex-shrink-0 text-[10px] group-hover/item:text-purple-500" />
                              <a
                                href={`tel:${member.mobile_phone}`}
                                onClick={(e) => e.stopPropagation()}
                                className="text-[10px] whitespace-nowrap"
                                title={member.mobile_phone}
                              >
                                {member.mobile_phone}
                              </a>
                            </div>
                          )}
                        </div>
                      )}

                      {member.notes && (
                        <div className="mt-2 pt-2 border-t border-border">
                          <p
                            className="text-[10px] text-muted-foreground line-clamp-2 italic"
                            title={member.notes}
                          >
                            <span className="font-bold">Notes: </span>
                            {member.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 rounded-lg border border-dashed border-border text-center text-sm text-muted-foreground">
                No contacts found.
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
          expandableRows={false}
        />
      </MainCard>

      {/* Unified Activity Modal */}
      <ActivityModal
        isOpen={showActivityModal}
        onClose={handleCloseActivityModal}
        onActivityUpdated={handleActivityUpdated}
        siteId={Array.isArray(siteId) ? siteId[0] : siteId}
        trialId={Array.isArray(trialId) ? trialId[0] : trialId as string}
        moduleId={Array.isArray(moduleId) ? moduleId[0] : moduleId as string}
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

      {/* Contact Modal (Add / Edit / Detail) */}
      <TeamMemberlModal
        isOpen={showTeamMemberModal}
        onClose={handleCloseTeamMemberModal}
        teamMember={selectedTeamMember}
        mode={teamMemberModalMode}
        siteSelectionSiteId={Array.isArray(siteId) ? siteId[0] : siteId as string}
        trialId={Array.isArray(trialId) ? trialId[0] : trialId as string}
        moduleId={Array.isArray(moduleId) ? moduleId[0] : moduleId as string}
        onSaved={async () => {
          await fetchMySiteTeamMembers();
        }}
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
              compact={true}
              onDownload={() => {
                console.log(
                  `📄 [SiteFeasibility] Document downloaded: ${selectedDocument.file_name}`
                );
              }}
            />
          )}
        </div>
      </Modal>

      {/* Delete Private Contact Modal */}
      <ConfirmModal
        isOpen={showDeletePrivateMemberModal}
        onClose={() => {
          setShowDeletePrivateMemberModal(false);
          setPrivateMemberToDelete(null);
        }}
        title="Confirm Deletion"
        description={
          privateMemberToDelete ? (
            <>
              Are you sure you want to delete{" "}
              <strong>
                {privateMemberToDelete.display_name ||
                  privateMemberToDelete.full_name ||
                  "this member"}
              </strong>
              ? This action cannot be undone.
            </>
          ) : (
            "Are you sure you want to delete this contact? This action cannot be undone."
          )
        }
        confirmLoadingStartIcon={<LoadingOutlined className="animate-spin" />}
        loading={isDeletingPrivateMember}
        onConfirm={confirmDeletePrivateTeamMember}
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  );
}
