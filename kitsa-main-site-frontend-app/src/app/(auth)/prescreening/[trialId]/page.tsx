"use client";
import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { useParams } from "next/navigation";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Chip from "@/components/ui/Chip";
import ActionButtons from "@/components/ui/ActionButtons";
import Table from "@/components/ui/table/Table";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { websiteGeneralFilterValues } from "@/app/api/common";
import {
  getPrescreeningDetails,
  updatePrescreeningDetails,
  requestPrescreeningSmartMatch,
  filterPrescreeningTrials,
} from "@/app/api/pre-screening";
import {
  smartmatchTrialDashboard,
  smartmatchVolunteerDetailsUpdate,
  smartmatchStageStatusUpdate,
} from "@/app/api/smartmatch";
import { convertOrgFilterOptions, convertSingleOptions } from "@/utils";
import SmartMatchDetailLinkCell from "@/components/ui/table/cell/SmartMatchDetailLinkCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";

export default function PrescreeningDetailsPage({
  params,
}: {
  params: { trialId: string };
}) {
  const { trialId } = params;
  // Static admin check as requested
  const isAdmin = true;

  const [loaded, setLoaded] = useState(true);
  const [data, setData] = useState<any>({});
  const [notes, setNotes] = useState("");
  const [loadingSmartmatchRequest, setLoadingSmartmatchRequest] =
    useState(false);

  // Table and filter states
  const [tableData, setTableData] = useState<any[]>([]);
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

  // Filter states - matching the DashboardTable pattern
  const FILTERS_STORAGE_KEY = `${trialId}_prescreening_filter_status`;
  const defaultFilters: FilterField[] = [
    {
      key: "tags",
      label: "Tags",
      chipLabel: "Tags",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "smart_match_status",
      label: "Smart Match Status",
      chipLabel: "Smart Match Status",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "days_last_seen",
      label: "Days Last Seen",
      chipLabel: "Days Last Seen",
      type: "number" as const,
      value: 0,
      min: 0,
      max: 10000,
    },
    {
      key: "age",
      label: "Age",
      chipLabel: "Age",
      type: "range" as const,
      value: [null, null],
      min: 0,
      max: 120,
      step: 1,
    },
    {
      key: "race",
      label: "Race",
      chipLabel: "Race",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "ethnicity",
      label: "Ethnicity",
      chipLabel: "Ethnicity",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "gender",
      label: "Gender",
      chipLabel: "Gender",
      type: "checkbox" as const,
      value: [],
      horizontal: true,
      options: [
        { label: "Male", value: "Male" },
        { label: "Female", value: "Female" },
        { label: "Other", value: "Other" },
      ],
    },
    {
      key: "smart_match_score",
      label: "Smart Match Score",
      chipLabel: "Smart Match Score",
      type: "range" as const,
      value: [null, null],
      min: -100,
      max: 100,
      step: 1,
      marker_step: 20,
    },
    {
      key: "search_notes",
      label: "Search Notes",
      chipLabel: "Notes",
      type: "text" as const,
      value: "",
    },
    {
      key: "volunteer_id",
      label: "Volunteer ID",
      chipLabel: "Volunteer ID",
      type: "text" as const,
      value: "",
    },
    {
      key: "volunteer_name",
      label: "Volunteer Name",
      chipLabel: "Volunteer Name",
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

  // Status options for StatusCell
  const statusOptions = [
    { value: "", label: "None" },
    { value: "eligible", label: "Eligible" },
    { value: "ineligible", label: "Ineligible" },
    { value: "pending", label: "Pending" },
    { value: "review", label: "Under Review" },
  ];

  // Table columns - matching the DashboardTable pattern
  const columns = [
    {
      label: "Name",
      accessor: "volunteer_id",
      renderCell: (row: any) => (
        <SmartMatchDetailLinkCell row={row} name={row.display_name || "NA"} />
      ),
      sortable: true,
    },
    { label: "Age", accessor: "age", sortable: true },
    { label: "Gender", accessor: "gender", sortable: true },
    { label: "Race", accessor: "display_race", sortable: true },
    { label: "Ethnicity", accessor: "display_ethnicity", sortable: true },
    {
      label: "Smart Match Score",
      accessor: "smart_match_score",
      sortable: true,
    },
    {
      label: "Smart Match Status",
      accessor: "current_stage_status_id",
      renderCell: (row: any) => (
        <StatusCell
          row={row}
          api={smartmatchStageStatusUpdate}
          buildPayload={(row: any, status: string) => ({
            nct_id: trialId,
            job_id: row.job_id || 1,
            volunteer_id: row.volunteer_id,
            stage_id: row.stage_id || "default",
            stage_status_id: status,
            version_id: row.version_id || 1,
          })}
          availableStatus={statusOptions}
        />
      ),
      sortable: true,
    },
    {
      label: "Notes",
      accessor: "notes",
      renderCell: (row: any) => (
        <NoteCell
          row={row}
          value={row.notes}
          api={smartmatchVolunteerDetailsUpdate}
          buildPayload={(row: any, notes: string) => ({
            volunteer_id: row.volunteer_id,
            nct_id: trialId,
            version_id: row.version_id || "1",
            notes: notes,
          })}
          onSave={(notes: string) => {
            // Update local data if needed
            setTableData((prev) =>
              prev.map((item) =>
                item.volunteer_id === row.volunteer_id
                  ? { ...item, notes }
                  : item
              )
            );
          }}
        />
      ),
      sortable: true,
      width: "300px",
    },
    {
      label: "Tags",
      accessor: "tags",
      renderCell: (row: any) => (
        <TagCell
          row={row}
          api={smartmatchVolunteerDetailsUpdate}
          buildPayload={(row: any, tags: string[]) => ({
            volunteer_id: row.volunteer_id,
            nct_id: trialId,
            version_id: row.version_id || "1",
            tags: tags,
          })}
          tagOptions={[]} // This should be populated from filter values
          value={row.tags || []}
          onSave={(tags: string[]) => {
            // Update local data if needed
            setTableData((prev) =>
              prev.map((item) =>
                item.volunteer_id === row.volunteer_id
                  ? { ...item, tags }
                  : item
              )
            );
          }}
        />
      ),
      sortable: true,
    },
    {
      label: "Last Seen Date",
      accessor: "last_seen_datetime",
      sortable: true,
    },
  ];

  const handleGoTrialDetail = (trialId: string) => {
    window.open(`/trial-finder/details/${trialId}`, "_blank");
  };

  // Fetch trial details
  useEffect(() => {
    const fetchTrialDetails = async () => {
      try {
        const { data } = await getPrescreeningDetails(trialId);
        setData(data);
        setNotes(data?.notes || "");
      } catch (err: any) {
        showErrorToast(err?.message || "Failed to fetch trial details");
      }
    };

    if (trialId) {
      fetchTrialDetails();
    }
  }, [trialId]);

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchFilterValues(),
          fetchSmartMatchDashboard(false),
        ]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
      }
    };

    if (trialId) {
      initializeData();
    }
  }, [trialId]);

  // Handle pagination changes
  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      setLoading(true);
      await fetchSmartMatchDashboard(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchFilterValues = async () => {
    try {
      const responseData = await websiteGeneralFilterValues({
        module: "smart_match_trials_dashboard",
      });

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "org":
              return {
                ...f,
                options: convertOrgFilterOptions(responseData?.org_ids || []),
              };
            case "tags":
              return {
                ...f,
                options: convertSingleOptions(responseData?.list_names || []),
              };
            case "race":
              return {
                ...f,
                options: convertSingleOptions(
                  responseData?.display_races || []
                ),
              };
            case "ethnicity":
              return {
                ...f,
                options: convertSingleOptions(
                  responseData?.display_ethnicities || []
                ),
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

  const fetchSmartMatchDashboard = async (isReset: boolean) => {
    try {
      const payload = {
        trial_id: trialId,
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...(isReset
          ? {
              tags: [],
              notes: "",
              minimum_smart_match_score: 0,
              maximum_smart_match_score: 100,
              org_filter_list: [],
              last_seen_days: 0,
              minimum_age: null,
              maximum_age: null,
              race: [],
              ethnicity: [],
              gender: [],
              sm_status: [],
              volunteer_id: "",
              volunteer_name: "",
            }
          : {
              // Apply current filters
              org_filter_list:
                filters
                  .filter((f) => f.key === "org")
                  .map((f) => f.value)[0]
                  ?.map((v: any) => v.value) || [],
              tags:
                filters
                  .filter((f) => f.key === "tags")
                  .map((f) => f.value)[0]
                  ?.map((v: any) => v.value) || [],
              last_seen_days:
                filters
                  .filter((f) => f.key === "days_last_seen")
                  .map((f) => f.value)[0] || 0,
              minimum_age:
                filters
                  .filter((f) => f.key === "age")
                  .map((f) => f.value[0])[0] || null,
              maximum_age:
                filters
                  .filter((f) => f.key === "age")
                  .map((f) => f.value[1])[0] || null,
              race:
                filters
                  .filter((f) => f.key === "race")
                  .map((f) => f.value)[0]
                  ?.map((v: any) => v.value) || [],
              ethnicity:
                filters
                  .filter((f) => f.key === "ethnicity")
                  .map((f) => f.value)[0]
                  ?.map((v: any) => v.value) || [],
              gender:
                filters
                  .filter((f) => f.key === "gender")
                  .map((f) => f.value)[0] || [],
              notes:
                filters
                  .filter((f) => f.key === "search_notes")
                  .map((f) => f.value)[0] || "",
              volunteer_id:
                filters
                  .filter((f) => f.key === "volunteer_id")
                  .map((f) => f.value)[0] || "",
              volunteer_name:
                filters
                  .filter((f) => f.key === "volunteer_name")
                  .map((f) => f.value)[0] || "",
              minimum_smart_match_score:
                filters
                  .filter((f) => f.key === "smart_match_score")
                  .map((f) => f.value[0])[0] || -100,
              maximum_smart_match_score:
                filters
                  .filter((f) => f.key === "smart_match_score")
                  .map((f) => f.value[1])[0] || 100,
              sm_status:
                filters
                  .filter((f) => f.key === "smart_match_status")
                  .map((f) => f.value)[0]
                  ?.map((v: any) => v.value) || [],
            }),
      };

      const responseData = await filterPrescreeningTrials(payload);
      setTableData(responseData.data || []);
      setPagination((p) => ({ ...p, total: responseData.total || 0 }));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch smart match data");
    }
  };

  const updateNote = async () => {
    try {
      await updatePrescreeningDetails({ trial_id: trialId, note: notes });
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to update notes");
    }
  };

  const handleChangeNotes = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNotes(e.target.value);
  };

  const handleClickRequestSmartMatch = useCallback(async () => {
    setLoadingSmartmatchRequest(true);
    try {
      const resp = await requestPrescreeningSmartMatch(trialId);
      showSuccessToast(resp?.message || "SmartMatch request sent successfully");
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to request SmartMatch");
    } finally {
      setLoadingSmartmatchRequest(false);
    }
  }, [trialId]);

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    await fetchSmartMatchDashboard(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchSmartMatchDashboard(true);
    setLoading(false);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
              ...f,
              value:
                f.type === "range"
                  ? [null, null]
                  : f.type === "checkbox" ||
                    f.type === "select" ||
                    f.type === "autocomplete"
                  ? []
                  : f.type === "number"
                  ? 0
                  : "",
              not: false,
            }
          : f
      )
    );
  };

  const menuItems = useMemo(
    () =>
      isAdmin
        ? [
            {
              id: "smartmatchjobs",
              label: "SmartMatch Jobs",
              buttonType: "primary" as const,
              onClick: () => {
                window.location.href = `/my-trials/details/${trialId}/smart-match-jobs`;
              },
            },
            {
              id: "trial-eligibility-button",
              label: "Trial Eligibility",
              buttonType: "secondary" as const,
              onClick: () => {
                window.location.href = `/my-trials/details/${trialId}/trial-eligibility`;
              },
            },
            {
              id: "request_smartmatch",
              label: "Request SmartMatch",
              buttonType: "primary" as const,
              onClick: handleClickRequestSmartMatch,
              disabled: loadingSmartmatchRequest,
            },
          ]
        : [
            {
              id: "trial-eligibility-button",
              label: "Trial Eligibility",
              buttonType: "secondary" as const,
              onClick: () => {
                window.location.href = `/my-trials/details/${trialId}/trial-eligibility`;
              },
            },
            {
              id: "request_smartmatch",
              label: "Request SmartMatch",
              buttonType: "primary" as const,
              onClick: handleClickRequestSmartMatch,
              disabled: loadingSmartmatchRequest,
            },
          ],
    [trialId, isAdmin, handleClickRequestSmartMatch, loadingSmartmatchRequest]
  );

  const breadcrumbLinks = [
    { title: "My Trials", to: "/my-trials" },
    { title: trialId },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        {data && Object.keys(data).length > 0 && (
          <div className="space-y-4">
            {/* Header Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <div className="space-y-4">
                  <h1 className="text-2xl font-bold">
                    {data?.trial_display_name
                      ? `${data.trial_display_name} (${trialId})`
                      : trialId}
                    : {data?.brief_title}
                  </h1>

                  <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                    {data?.trial_source === "ctgov_data" && (
                      <Button
                        variant="primary"
                        title="Go to Trial Detail"
                        onClick={() => handleGoTrialDetail(data?.nct_id)}
                      />
                    )}

                    <div className="flex gap-2">
                      {data?.tags?.map((tag: string, index: number) => (
                        <Chip
                          key={index}
                          label={tag}
                          status="tag"
                          className="text-xs"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-start lg:justify-end items-center">
                <ActionButtons
                  menuItems={menuItems}
                  defaultSelected="trial-eligibility-button"
                  isLoading={loadingSmartmatchRequest}
                  loadingButtonId="request_smartmatch"
                />
              </div>
            </div>

            {/* Divider */}
            <hr className="border-gray-300 my-6" />

            {/* Content Section */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
              <div className="lg:col-span-3">
                <div className="space-y-4">
                  {/* Sponsors */}
                  {data?.sponsors && Array.isArray(data?.sponsors) && (
                    <div className="flex gap-2">
                      <div className="flex-shrink-0 w-24">
                        <h6 className="text-sm">Sponsor:</h6>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {data?.sponsors?.map((item: any, i: number) => (
                            <React.Fragment key={i}>
                              {i > 0 && ", "}
                              {item.name}
                            </React.Fragment>
                          ))}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Conditions */}
                  {data?.conditions && Array.isArray(data?.conditions) && (
                    <div className="flex gap-2">
                      <div className="flex-shrink-0 w-24">
                        <h6 className="text-sm">Conditions:</h6>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap gap-2">
                          {data?.conditions
                            ?.slice(0, 15)
                            .map((condition: string, index: number) => (
                              <Chip
                                key={index}
                                label={condition}
                                status="tag"
                                className="text-xs"
                              />
                            ))}
                          {data?.conditions?.length > 15 && (
                            <Chip
                              label={`+${data.conditions.length - 15} more`}
                              status="tag"
                              className="text-xs"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Notes Section */}
              <div className="lg:col-span-1 flex justify-end">
                <div className="w-full max-w-md">
                  <TextField
                    id="notes"
                    multiple
                    rows={2}
                    value={notes}
                    placeholder="Add Notes"
                    onChange={handleChangeNotes}
                    onBlur={updateNote}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Smart Match Dashboard Table */}
        <div className="mt-8">
          <Table
            id="smart-match-table"
            columns={columns}
            data={tableData}
            loading={loading}
            searchValue={search}
            onSearch={setSearch}
            pagination={pagination}
            filters={filters}
            onFilterChange={handleFilterChange}
            onApplyFilters={handleApplyFilters}
            onResetFilters={handleResetFilters}
            onRemoveFilter={handleRemoveFilter}
          />
        </div>
      </MainCard>
    </div>
  );
}
