"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  DeleteOutlined,
  LoadingOutlined,
  FileTextOutlined,
  SendOutlined,
  PlusOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import ChipItems from "@/components/ui/ChipItems";
import Table from "@/components/ui/table/Table";
import SiteDetailCell from "@/components/ui/table/cell/SiteDetailCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import {
  agenticPlatformGeneralFilterValues,
  websiteGeneralFilterValues,
} from "@/app/api/common";
import {
  getSiteSelectionSites,
  updateSiteSelectionSite,
  addSiteSelectionActivity,
  deleteSiteFromSiteSelection,
  getSiteSelectionStatistics,
  listFeasibilityFormOrg,
  addFeasibilityFormSent,
  type FeasibilityFormOrgListItem,
} from "@/app/api/site-selection";
import { updateOrganizationAppAccess } from "@/app/api/organization";
import { getTrialDetail } from "@/app/api/my-trials/apb";
import { convertSingleOptions } from "@/utils";
import type { MyTrial } from "@/types/my-trials";
import ConfirmModal from "@/components/ui/ConfirmModal";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import AddNewSiteModal from "./AddNewSiteModal";
import { SiteSelectionSiteRecord } from "@/types/site-selection";
import Select from "@/components/ui/Select";

export default function SiteSelectionDashboardPage({
  params,
}: {
  params: { trialId: string; moduleId: string };
}) {
  const router = useRouter();
  const trialId = Number(params.trialId);
  const moduleId = Number(params.moduleId);

  const [trialDetails, setTrialDetails] = useState<
    (MyTrial & { id?: number }) | null
  >(null);

  const FILTERS_STORAGE_KEY = "site-selection-dashboard-table-filters";

  const userData = localStorage.getItem("user-data");

  const isKitsaAdmin = useMemo(() => {
    if (!userData) return false;
    try {
      return JSON.parse(userData).kitsa_admin;
    } catch (error) {
      console.error("Error parsing user data:", error);
      return false;
    }
  }, [userData]);

  const fetchTrialDetail = async () => {
    try {
      const responseData = await getTrialDetail(trialId);
      setTrialDetails(responseData);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch trial detail");
    }
  };

  // Load Site Feasibility app config on page load and log it
  const [siteFeasibilityApp, setSiteFeasibilityApp] = useState<any | null>(
    null
  );
  const loggedSifeConfigRef = useRef(false);

  const fetchSiteFeasibilityApp = async () => {
    try {
      const data = await websiteGeneralFilterValues({
        module: "all_app_list",
        text_filter: "Site Feasibility",
      });

      const apps = data?.apps || [];
      const sife = (apps || []).find(
        (a: any) => String(a?.app_uq_name_id || "").toLowerCase() === "sife"
      );

      setSiteFeasibilityApp(sife || null);

      if (!loggedSifeConfigRef.current) {
        loggedSifeConfigRef.current = true;
      }
    } catch (error) {
      console.error("Failed to load Site Feasibility app config", error);
    }
  };

  const defaultFilters: FilterField[] = [
    {
      key: "facility_name",
      label: "Facility Name",
      chipLabel: "Facility Name",
      type: "text" as const,
      value: "",
    },
    {
      key: "status",
      label: "Status",
      chipLabel: "Status",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "recruit_status",
      label: "Recruitment Status",
      chipLabel: "Recruitment Status",
      type: "select" as const,
      value: "",
      options: [],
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
    {
      key: "city",
      label: "City",
      chipLabel: "City",
      type: "text" as const,
      value: "",
    },
    {
      key: "state",
      label: "State",
      chipLabel: "State",
      type: "text" as const,
      value: "",
    },
    {
      key: "country",
      label: "Country",
      chipLabel: "Country",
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

  const [sites, setSites] = useState<SiteSelectionSiteRecord[]>([]);

  // Statistics
  const [statistics, setStatistics] = useState({
    totalSites: 0,
    inProgress: 0,
    qualified: 0,
    disqualified: 0,
  });

  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [selectedRows, setSelectedRows] = useState<
    Record<number | string, boolean>
  >({});
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize, page: 1 })),
  });
  const [search, setSearch] = useState("");

  // Send Feasibility Form modal state
  const [showSendFeasibilityModal, setShowSendFeasibilityModal] =
    useState(false);
  const [isSendingFeasibilityForm, setIsSendingFeasibilityForm] =
    useState(false);
  const [selectedFeasibilityForm, setSelectedFeasibilityForm] = useState<{
    label: string;
    value: string;
  } | null>(null);

  // Add New Site Modal State
  const [showAddSiteModal, setShowAddSiteModal] = useState(false);

  const columns = [
    {
      label: "Sites",
      accessor: "site.name",
      renderCell: (
        row: SiteSelectionSiteRecord,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <SiteDetailCell
          name={row.site.name}
          profile_id={row.site.profile_id}
          city={row.site.location.city}
          state={row.site.location.state}
          zip={row.site.location.zip}
          onViewDetails={() => {
            window.open(`/s/${row.site.profile_id || row.site.id}`, "_blank");
          }}
        />
      ),
      sortable: true,
      width: "34%",
      searchable_columns: [
        "site.name",
        "site.profile_id",
        "site.location.city",
        "site.location.state",
        "site.location.zip",
      ],
    },
    {
      label: "Organization Association",
      accessor: "site.organizations",
      sortable: false,
      width: "14%",
      renderCell: (row: any) => {
        const orgs = row?.site?.organizations || [];

        if (!Array.isArray(orgs) || orgs.length === 0) {
          return <span className="text-xs text-muted-foreground"></span>;
        }

        return (
          <div onClick={(e) => e.stopPropagation()} data-no-expand>
            <ChipItems
              size="small"
              chipColor="tag"
              items={orgs.map(
                (o: any) =>
                  o?.org_name || o?.org_uq_id || String(o?.org_id || "")
              )}
              onChipClick={(_, index) => {
                const profileId = orgs?.[index]?.profile_id;
                if (!profileId) return;
                window.open(`/o/${profileId}`, "_blank");
              }}
            />
          </div>
        );
      },
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => {
        // Wrap status update API to refresh statistics after a successful update
        const updateStatusAndRefresh = async (payload: any) => {
          const res = await updateSiteSelectionSite(payload);
          await refreshStatistics();
          return res;
        };
        return (
          <StatusCell
            availableStatus={
              filters
                .filter((f) => f.key === "status")
                .map((f) => f.options)[0] || []
            }
            row={row}
            api={updateStatusAndRefresh}
            buildPayload={(row, status) => ({
              site_selection_id: moduleId,
              site_selection_site_id: row.id,
              trial_id: trialId,
              status,
            })}
            className="min-w-[130px]"
          />
        );
      },
      sortable: true,
      width: "12%",
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <TagCell
          row={row}
          api={updateSiteSelectionSite}
          buildPayload={(row: any, tags: any) => ({
            site_selection_id: moduleId,
            site_selection_site_id: row.id,
            trial_id: trialId,
            tags: tags,
          })}
          tagOptions={
            filters
              .find((f) => f.key === "tags")
              ?.options?.map((option) => option.value) || []
          }
          onSave={(newTags) => {
            onEdit(newTags);
            // Merge any newly created tags into the filter options
            setFilters((prev) =>
              prev.map((f) => {
                if (f.key !== "tags") return f;
                const existing = new Set(
                  f.options?.map((o: any) => o.value) || []
                );
                const merged = [...(f.options || [])];
                newTags.forEach((tag) => {
                  if (!existing.has(tag)) {
                    merged.push({ value: tag, label: tag });
                  }
                });
                return { ...f, options: merged };
              })
            );
          }}
          value={row.tags || []}
        />
      ),
      width: "11%",
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <NoteCell
          row={row}
          value={value}
          api={updateSiteSelectionSite}
          buildPayload={(row: any, notes) => ({
            site_selection_id: moduleId,
            site_selection_site_id: row.id,
            trial_id: trialId,
            notes,
          })}
          onSave={onEdit}
        />
      ),
      sortable: true,
      width: "17%",
    },
    {
      label: "Action",
      accessor: "action",
      width: "12%",
      renderCell: (row: any) => {
        const siteName = row.site?.name || "";
        const kitsaId = row.site?.kitsa_id || "N/A";
        const profileId = row.site?.profile_id || row.site?.id;
        const siteId = row.site_id;
        const status = row.status || "shorlisted";
        const availableStatus =
          filters.filter((f) => f.key === "status").map((f) => f.options)[0] ||
          [];

        const siteAddr = [
          row.site?.location?.city,
          row.site?.location?.state,
          row.site?.location?.zip,
        ]
          .filter(Boolean)
          .join(", ");
        const siteData = {
          name: siteName,
          trialId: trialId || "N/A",
          kitsaId: kitsaId,
          profileId: profileId,
          siteId: siteId,
          address: siteAddr,
          status: status,
          availableStatus: availableStatus,
        };
        return (
          <div className="flex gap-2 items-center">
            <Button
              variant="outline"
              title={"Feasibility"}
              size="sm"
              className="h-7 px-3 text-xs shadow-none text-foreground hover:bg-secondary whitespace-nowrap"
              onClick={() => {
                // Temporarily store section name in localStorage for use in feasibility page
                localStorage.setItem(
                  `site-feasibility-data-${row.id}`,
                  JSON.stringify(siteData)
                );
                router.push(
                  `/site-selection/${trialId}/${moduleId}/${row.id}/fe`
                );
              }}
            />
            <div className="group relative">
              <DeleteOutlined
                className="text-red-500 hover:text-red-700 cursor-pointer text-lg p-1 hover:bg-red-50 rounded transition-colors"
                onClick={() => handleDeleteIconClick(row)}
              />
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-background bg-foreground rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                Delete Site
              </div>
            </div>
          </div>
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
          fetchTrialDetail(),
          fetchSiteSelectionSites(),
          fetchFilterValues(),
          fetchSiteFeasibilityApp(),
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
      await fetchSiteSelectionSites();
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  useEffect(() => {
    setSelectedRows({});
  }, [pagination.page, pagination.pageSize]);

  const handleRowSelectionChange = (
    newSelectedRows: Record<number | string, boolean>
  ) => {
    const cleanedSelectedRows = Object.fromEntries(
      Object.entries(newSelectedRows).filter(([_, value]) => value === true)
    );
    setSelectedRows(cleanedSelectedRows);
  };

  const selectedSiteSelectionSiteIds = useMemo(() => {
    return Object.keys(selectedRows)
      .map((k) => Number(k))
      .filter((n) => Number.isFinite(n));
  }, [selectedRows]);

  const [feasibilityForms, setFeasibilityForms] = useState<
    FeasibilityFormOrgListItem[]
  >([]);
  const [isLoadingFeasibilityForms, setIsLoadingFeasibilityForms] =
    useState(false);

  useEffect(() => {
    const site_selection_id = moduleId;
    if (!Number.isFinite(site_selection_id)) return;

    let cancelled = false;

    const fetchFeasibilityForms = async () => {
      setIsLoadingFeasibilityForms(true);
      try {
        const resp = await listFeasibilityFormOrg({
          trial_id: trialId,
          module_id: moduleId,
          status: ["active"],
          limit: 1000,
          page: 0,
          sort_by: "updated_at",
          sort_dir: "desc",
        });

        if (cancelled) return;
        setFeasibilityForms(
          (resp?.forms || []) as FeasibilityFormOrgListItem[]
        );
      } catch (err: any) {
        console.error(err?.message || "Failed to load feasibility forms");
        if (cancelled) return;
        setFeasibilityForms([]);
      } finally {
        if (cancelled) return;
        setIsLoadingFeasibilityForms(false);
      }
    };

    fetchFeasibilityForms();
    return () => {
      cancelled = true;
    };
  }, [moduleId]);

  const feasibilityFormOptions = useMemo(() => {
    return feasibilityForms
      .filter((f) => String(f.status || "").toLowerCase() === "active")
      .map((f) => ({
        label: f.title,
        value: f.form_uq_id,
      }));
  }, [feasibilityForms]);

  const handleOpenSendFeasibilityModal = () => {
    setShowSendFeasibilityModal(true);
  };

  const handleCloseSendFeasibilityModal = () => {
    if (isSendingFeasibilityForm) return;
    setShowSendFeasibilityModal(false);
    setSelectedFeasibilityForm(null);
  };

  const handleConfirmSendFeasibilityForm = async () => {
    if (!selectedFeasibilityForm) {
      showErrorToast("Please select a feasibility form to send.");
      return;
    }
    if (selectedSiteSelectionSiteIds.length < 1) {
      showErrorToast("Please select 1 or more sites.");
      return;
    }

    setIsSendingFeasibilityForm(true);
    try {
      await Promise.all(
        selectedSiteSelectionSiteIds.map((site_selection_site_id) =>
          addSiteSelectionActivity({
            trial_id: trialId,
            module_id: moduleId,
            site_selection_site_id,
            activity_type: "send_feasibility_form",
            activity_detail: `Send feasibility form: ${selectedFeasibilityForm.label}`,
            activity_info: {
              feasibility_form_id: selectedFeasibilityForm.value,
              feasibility_form_name: selectedFeasibilityForm.label,
              site_selection_id: moduleId,
            },
            priority: "medium",
          })
        )
      );

      // Send feasibility form to the recipient organizations associated with selected sites
      const selectedRowsData = sites.filter((row) =>
        selectedSiteSelectionSiteIds.includes(Number(row.id))
      );

      const responseOrgIds = Array.from(
        new Set(
          selectedRowsData
            .flatMap((row: any) => row?.site?.organizations || [])
            .map((org: any) => Number(org?.org_id))
            .filter((n: number) => Number.isFinite(n) && n > 0)
        )
      );

      if (responseOrgIds.length < 1) {
        showErrorToast(
          "No recipient organizations found for the selected sites."
        );
        return;
      }

      const sendPayload: any = {
        trial_id: trialId,
        module_id: moduleId,
        form_uq_id: selectedFeasibilityForm.value,
        response_org_ids: responseOrgIds,
      };

      const site_selection_id = moduleId;
      if (Number.isFinite(site_selection_id) && site_selection_id > 0) {
        sendPayload.site_selection_id = site_selection_id;
      }

      await addFeasibilityFormSent(sendPayload);

      // Update org app access based on response_org_ids + siteFeasibilityApp config
      try {
        const appId = Number(siteFeasibilityApp?.id);

        if (Number.isFinite(appId) && appId > 0) {
          await updateOrganizationAppAccess({
            target_org_ids: responseOrgIds, // <-- list of org ids in one request
            target_app: {
              app_id: appId,
              additional_config: siteFeasibilityApp?.app_config || {},
            },
          });
        } else {
          console.warn(
            "Unable to resolve Site Feasibility app id; skipping org app access update"
          );
        }
      } catch (error) {
        console.error(
          "Failed to update organization app access for feasibility recipients",
          error
        );
      }

      handleCloseSendFeasibilityModal();
    } catch (error: any) {
      console.error(error);
      showErrorToast(error?.message || "Failed to send feasibility form.");
    } finally {
      setIsSendingFeasibilityForm(false);
    }
  };

  // Store feasibility data for all sites when sites data changes
  useEffect(() => {
    if (sites.length > 0) {
      sites.forEach((row) => {
        const siteName = row.site?.name || "";
        const kitsaId = row.site?.kitsa_id || "N/A";
        const profileId = row.site?.profile_id || row.site?.id;
        const siteId = row.site_id;
        const status = row.status || "shortlisted";
        const availableStatus =
          filters.filter((f) => f.key === "status").map((f) => f.options)[0] ||
          [];

        const siteAddr = [
          row.site?.location?.city,
          row.site?.location?.state,
          row.site?.location?.zip,
        ]
          .filter(Boolean)
          .join(", ");

        const siteData = {
          name: siteName,
          trialId: trialId || "N/A",
          kitsaId: kitsaId,
          profileId: profileId,
          siteId: siteId,
          address: siteAddr,
          status: status,
          availableStatus: availableStatus,
        };

        localStorage.setItem(
          `site-feasibility-data-${row.id}`,
          JSON.stringify(siteData)
        );
      });
    }
  }, [sites, filters]);

  const buildFilterParams = (
    filtersToUse: FilterField[],
    isReset: boolean = false
  ) => {
    const params: any = {
      site_selection_id: moduleId,
      trial_id: trialId,
      page: pagination.page - 1, // Backend expects 0-based pagination
      limit: pagination.pageSize,
      sort_by: "updated_at",
      sort_dir: "desc",
    };

    // If resetting, don't include filter values
    if (isReset) {
      return params;
    }

    filtersToUse.forEach((filter) => {
      if (filter.value) {
        if (filter.key === "recruit_status") {
          // Single-string param — backend expects Optional[str]
          const val = typeof filter.value === "object" && "value" in filter.value
            ? filter.value.value
            : filter.value;
          if (val) params[filter.key] = val;
        } else if (Array.isArray(filter.value) && filter.value.length > 0) {
          // Handle array values (like multi-select filters)
          const values = filter.value.map((v: any) => v.value || v);
          params[filter.key] = values;
        } else if (typeof filter.value === "string" && filter.value.trim()) {
          // Handle string values (like text inputs)
          params[filter.key] = filter.value.trim();
        } else if (
          filter.value &&
          typeof filter.value === "object" &&
          "value" in filter.value
        ) {
          // Handle single select values (like status dropdown)
          // Convert single value to array for consistency with backend expectations
          params[filter.key] = [filter.value.value];
        }
      }
    });

    return params;
  };

  const fetchSiteSelectionSitesWithFilters = async (
    filtersToUse: FilterField[],
    isReset: boolean = false
  ) => {
    try {
      const responseData = await getSiteSelectionSites(
        buildFilterParams(filtersToUse, isReset)
      );

      setSites(responseData?.sites || []);
      setPagination((p) => ({
        ...p,
        total: responseData?.pagination?.total_items || 0,
      }));

      // Use API-provided global statistics (not per-page computed values)
      const apiStats = responseData?.statistics;

      if (apiStats) {
        setStatistics({
          totalSites: apiStats.total_sites ?? 0,
          inProgress: apiStats.inprogress_sites ?? 0,
          qualified: apiStats.qualified_sites ?? 0,
          disqualified: apiStats.disqualified_sites ?? 0,
        });
      } else {
        // Fallback: compute from current page if backend doesn't provide statistics
        const sitesData = responseData?.sites || [];
        const stats = sitesData.reduce(
          (acc: any, site: any) => {
            acc.totalSites++;
            switch (site.status) {
              case "in_progress":
                acc.inProgress++;
                break;
              case "qualified":
                acc.qualified++;
                break;
              case "disqualified":
                acc.disqualified++;
                break;
            }
            return acc;
          },
          {
            totalSites: 0,
            inProgress: 0,
            qualified: 0,
            disqualified: 0,
          }
        );

        setStatistics(stats);
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to load site selection sites");
    }
  };

  const fetchSiteSelectionSites = async (isReset: boolean = false) => {
    await fetchSiteSelectionSitesWithFilters(filters, isReset);
  };

  const refreshStatistics = async () => {
    try {
      const stats = await getSiteSelectionStatistics(moduleId);
      setStatistics({
        totalSites: stats.total_sites ?? 0,
        inProgress: stats.inprogress_sites ?? 0,
        qualified: stats.qualified_sites ?? 0,
        disqualified: stats.disqualified_sites ?? 0,
      });
    } catch (err: any) {
      console.error(
        err?.message || "Failed to refresh site selection statistics"
      );
    }
  };

  const fetchFilterValues = async () => {
    try {
      const {
        tags = [],
        sponsors = [],
        conditions = [],
        status = [],
        recruitment_statuses = [],
      } = await agenticPlatformGeneralFilterValues({
        module: "site_selection_dashboard",
      });

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "status":
              return {
                ...f,
                options: status,
              };
            case "tags":
              return {
                ...f,
                options: convertSingleOptions(tags),
              };
            case "recruit_status":
              return {
                ...f,
                options: recruitment_statuses,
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

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setPagination((p) => ({ ...p, page: 1 })); // Reset to first page
    setLoading(true);
    await fetchSiteSelectionSites();
    setLoading(false);
  };

  const handleResetFilters = async () => {
    // Reset filters to default values while preserving options from API
    const resetFilters = defaultFilters.map((defaultFilter) => {
      const currentFilter = filters.find((f) => f.key === defaultFilter.key);
      return {
        ...defaultFilter,
        // Preserve the options that were fetched from API
        options: currentFilter?.options || defaultFilter.options || [],
      };
    });

    setFilters(resetFilters);
    setSearch("");
    setPagination((p) => ({ ...p, page: 1 })); // Reset to first page

    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(resetFilters));
    }

    setLoading(true);
    await fetchSiteSelectionSites(true); // Pass isReset = true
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

    // Pass the new filters directly to avoid stale state
    setPagination((p) => ({ ...p, page: 1 })); // Reset to first page
    // setLoading(true);
    // await fetchSiteSelectionSitesWithFilters(newFilters, false);
    // setLoading(false);
  };

  // Add Site Modal Functions
  const openAddSiteModal = () => {
    setShowAddSiteModal(true);
  };

  const closeAddSiteModal = () => {
    setShowAddSiteModal(false);
  };

  const handleSiteAdded = async () => {
    // Refresh the data after successful site addition
    await fetchSiteSelectionSites();
  };

  const feasibilityMenuItems = [
    {
      id: "send-feasibility-form",
      label: "Send Feasibility Form",
      buttonType: "primary" as const,
      customIcon: <SendOutlined />,
      onClick: handleOpenSendFeasibilityModal,
      disabled: selectedSiteSelectionSiteIds.length < 1,
    },
  ];

  const tableButtons = [
    ...(isKitsaAdmin
      ? [
        {
          type: "ActionButton",
          title: "Send Feasibility Form",
          menuItems: feasibilityMenuItems,
          defaultSelected: "send-feasibility-form",
        },
      ]
      : []),
  ];

  const breadcrumbLinks = [
    { title: "Site Selection", to: "/site-selection" },
    {
      title:
        trialDetails?.trial_id ||
        trialDetails?.trial_display_id ||
        `${trialId}` ||
        "...",
    },
  ];

  // Add state for single site deletion
  const [showDeleteSingleModal, setShowDeleteSingleModal] = useState(false);
  const [siteToDelete, setSiteToDelete] = useState<any>(null);
  const [isDeletingSingle, setIsDeletingSingle] = useState(false);

  // Add function to handle delete icon click
  const handleDeleteIconClick = (site: any) => {
    setSiteToDelete(site);
    setShowDeleteSingleModal(true);
  };

  // Add function to confirm single site deletion
  const confirmDeleteSingleSite = async () => {
    if (!siteToDelete) return;

    setIsDeletingSingle(true);
    try {
      await deleteSiteFromSiteSelection({
        site_selection_id: moduleId,
        trial_id: trialId,
        site_selection_site_ids: [siteToDelete.id],
      });

      // Refresh the data after deletion
      await fetchSiteSelectionSites();

      showSuccessToast(
        `Successfully deleted site "${siteToDelete.site?.name || "Unknown Site"
        }".`
      );
    } catch (error: any) {
      console.error(error?.message || "Failed to delete site.");
    } finally {
      setIsDeletingSingle(false);
      setShowDeleteSingleModal(false);
      setSiteToDelete(null);
    }
  };

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader
        label="Site Selection"
        title={trialDetails?.trial_title || trialDetails?.trial_display_id || "..."}
        actions={
          <div className="flex items-center gap-2">
            {isKitsaAdmin && (
              <Button
                variant="outline"
                size="sm"
                startIcon={<FileTextOutlined />}
                title="Feasibility Form"
                onClick={() =>
                  router.push(`/site-selection/${trialId}/${moduleId}/site-feasibility-forms`)
                }
              />
            )}
            <Button
              variant="gradient"
              size="sm"
              startIcon={<PlusOutlined />}
              title="Add Site"
              onClick={() => openAddSiteModal()}
            />
          </div>
        }
      />

      {/* Statistics Cards */}
      <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <div className="group flex min-h-12 items-center justify-between gap-3 rounded-lg border border-foreground/15 bg-card px-3 py-2 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:bg-primary/[0.025] hover:shadow-md">
          <div className="min-w-0"><p className="text-xs font-semibold leading-snug text-foreground transition-colors group-hover:text-foreground">Total Sites</p></div>
          <p className="shrink-0 rounded-md bg-muted/45 px-2 py-1 text-lg font-semibold leading-none tabular-nums text-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">{statistics.totalSites}</p>
        </div>
        <div className="group flex min-h-12 items-center justify-between gap-3 rounded-lg border border-foreground/15 bg-card px-3 py-2 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:bg-primary/[0.025] hover:shadow-md">
          <div className="min-w-0"><p className="text-xs font-semibold leading-snug text-foreground transition-colors group-hover:text-foreground">In Progress</p></div>
          <p className="shrink-0 rounded-md bg-muted/45 px-2 py-1 text-lg font-semibold leading-none tabular-nums text-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">{statistics.inProgress}</p>
        </div>
        <div className="group flex min-h-12 items-center justify-between gap-3 rounded-lg border border-foreground/15 bg-card px-3 py-2 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:bg-primary/[0.025] hover:shadow-md">
          <div className="min-w-0"><p className="text-xs font-semibold leading-snug text-foreground transition-colors group-hover:text-foreground">Qualified</p></div>
          <p className="shrink-0 rounded-md bg-muted/45 px-2 py-1 text-lg font-semibold leading-none tabular-nums text-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">{statistics.qualified}</p>
        </div>
        <div className="group flex min-h-12 items-center justify-between gap-3 rounded-lg border border-foreground/15 bg-card px-3 py-2 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:bg-primary/[0.025] hover:shadow-md">
          <div className="min-w-0"><p className="text-xs font-semibold leading-snug text-foreground transition-colors group-hover:text-foreground">Disqualified</p></div>
          <p className="shrink-0 rounded-md bg-muted/45 px-2 py-1 text-lg font-semibold leading-none tabular-nums text-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">{statistics.disqualified}</p>
        </div>
      </div>

      <Table
        id={"site-selection-dashboard-table"}
        columns={columns}
        data={sites}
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
        isMultipleSelectable={true}
        selectedRows={selectedRows}
        onRowSelectionChange={handleRowSelectionChange}
      />

      {/* Send Feasibility Form Modal */}
      <ConfirmModal
        isOpen={showSendFeasibilityModal}
        onClose={handleCloseSendFeasibilityModal}
        title="Send Feasibility Form"
        description={
          <div className="space-y-3">
            <div className="text-sm text-foreground">
              Select the feasibility form to send to{" "}
              {selectedSiteSelectionSiteIds.length} site(s).
            </div>
            <div>
              <label className="text-sm font-medium text-foreground block mb-2">
                Site Feasibility Form
              </label>
              <Select
                options={feasibilityFormOptions}
                value={selectedFeasibilityForm}
                onChange={(val) => setSelectedFeasibilityForm(val as any)}
                placeholder={
                  isLoadingFeasibilityForms
                    ? "Loading forms..."
                    : "Select a form..."
                }
                isClearable={true}
              />
            </div>
          </div>
        }
        loading={isSendingFeasibilityForm}
        onConfirm={handleConfirmSendFeasibilityForm}
        confirmText={isSendingFeasibilityForm ? "Sending..." : "Send Form"}
        cancelText="Cancel"
        disableBackdropClose={true}
      />

      {/* Add New Site Modal */}
      <AddNewSiteModal
        isOpen={showAddSiteModal}
        onClose={closeAddSiteModal}
        siteSelectionId={moduleId}
        trialId={trialId}
        onSiteAdded={handleSiteAdded}
      />

      {/* Delete Single Site Modal */}
      <ConfirmModal
        isOpen={showDeleteSingleModal}
        onClose={() => {
          setShowDeleteSingleModal(false);
          setSiteToDelete(null);
        }}
        title="Confirm Site Deletion"
        description={
          siteToDelete ? (
            <>
              Are you sure you want to delete{" "}
              <strong>"{siteToDelete.site?.name || "this site"}"</strong> from
              the site selection? This action cannot be undone.
            </>
          ) : (
            "Are you sure you want to delete this site? This action cannot be undone."
          )
        }
        loading={isDeletingSingle}
        onConfirm={confirmDeleteSingleSite}
        confirmText="Delete Site"
        cancelText="Cancel"
        confirmLoadingEndIcon={<LoadingOutlined className="ml-2" />}
      />
    </div>
  );
}
