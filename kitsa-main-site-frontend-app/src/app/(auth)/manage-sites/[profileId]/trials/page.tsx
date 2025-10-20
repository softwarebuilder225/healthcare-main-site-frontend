"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DeleteOutlined, LoadingOutlined } from "@ant-design/icons";

import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import Chip from "@/components/ui/Chip";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

import { FilterField } from "@/types";
import { getSiteDetailInfo, getSiteDetailTrials } from "@/app/api/site/detail";
import { deleteSiteTrial, addSiteTrial } from "@/app/api/manage-sites";

const RECRUITMENT_STATUS = [
  { label: "Terminated", value: "Terminated" },
  { label: "Withdrawn", value: "Withdrawn" },
  { label: "Enrolling by Invitation", value: "Enrolling by Invitation" },
  { label: "Recruiting", value: "Recruiting" },
  { label: "Active, Not Recruiting", value: "Active, Not Recruiting" },
  { label: "Suspended", value: "Suspended" },
  { label: "Completed", value: "Completed" },
  { label: "Available", value: "Available" },
  { label: "Not Yet Recruiting", value: "Not Yet Recruiting" },
];

const DISPLAY_TO_STATUS_MAP: Record<string, string> = {
  Terminated: "TERMINATED",
  Withdrawn: "WITHDRAWN",
  "Enrolling by Invitation": "ENROLLING_BY_INVITATION",
  Recruiting: "RECRUITING",
  "Active, Not Recruiting": "ACTIVE_NOT_RECRUITING",
  Suspended: "SUSPENDED",
  Completed: "COMPLETED",
  Available: "AVAILABLE",
  "Not Yet Recruiting": "NOT_YET_RECRUITING",
};

const getStatusValueFromDisplay = (displayText: string): string => {
  if (!displayText) return displayText;
  if (displayText in DISPLAY_TO_STATUS_MAP)
    return DISPLAY_TO_STATUS_MAP[displayText];
  const displayTextLower = displayText.toLowerCase();
  for (const [display, status] of Object.entries(DISPLAY_TO_STATUS_MAP)) {
    if (display.toLowerCase() === displayTextLower) return status;
  }
  if (displayText.includes(" "))
    return displayText.replace(/\s+/g, "_").toUpperCase();
  return displayText.toUpperCase();
};

export default function TrialsPage() {
  const { profileId } = useParams();

  const FILTERS_STORAGE_KEY = "site-detail-trials-table-filters";
  const defaultFilters: FilterField[] = [
    {
      key: "nct_id",
      label: "NCT ID",
      chipLabel: "NCT ID",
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

  const [siteDetails, setSiteDetails] = useState<any>(null);
  const [data, setData] = useState<any[]>([]);
  const [trialsLoading, setTrialsLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });
  const [search, setSearch] = useState("");
  const [isDeleteTrialModalOpen, setIsDeleteTrialModalOpen] = useState(false);
  const [trialToDelete, setTrialToDelete] = useState<any>(null);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    const initializeData = async () => {
      setTrialsLoading(true);
      try {
        await Promise.all([fetchSiteDetails(), fetchTrials(false)]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setTrialsLoading(false);
        setIsInitialLoad(false);
      }
    };
    initializeData();
  }, [profileId]);

  useEffect(() => {
    if (isInitialLoad) return;
    const fetchData = async () => {
      setTrialsLoading(true);
      await fetchTrials(false);
      setTrialsLoading(false);
    };
    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchSiteDetails = async () => {
    try {
      const responseData = await getSiteDetailInfo({
        profile_id: String(profileId),
      });
      setSiteDetails(responseData.data);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch site details.");
    }
  };

  const fetchTrials = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
            nct_id: undefined,
          }
        : {
            nct_id:
              filters
                .filter((f) => f.key === "nct_id")
                .map((f) => f.value)[0] || undefined,
          };
      const responseData = await getSiteDetailTrials({
        profile_id: String(profileId),
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      const { data } = responseData;
      setData(data?.trials || []);
      setPagination((p) => ({
        ...p,
        total: data?.pagination?.total_items || 0,
      }));
    } catch (err: any) {
      showErrorToast(
        err?.message || "Failed to fetch manage sites clinical trials."
      );
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setTrialsLoading(true);
    await fetchTrials(false);
    setTrialsLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setTrialsLoading(true);
    await fetchTrials(true);
    setTrialsLoading(false);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
              ...f,
              value:
                f.type === "checkbox" || f.type === "autocomplete" ? [] : "",
            }
          : f
      )
    );
  };

  const handleAddTrialToSite = async (trial: any) => {
    try {
      const response = await addSiteTrial({
        site_id: siteDetails.site_id,
        nct_id: trial,
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Trial added to site successfully"
        );
        setTrialsLoading(true);
        await fetchTrials(false);
        setTrialsLoading(false);
      } else {
        throw new Error(response?.message || "Failed to add trial to site");
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to add trial to site");
    }
  };

  const handleDeleteTrial = (trial: any) => {
    setTrialToDelete(trial);
    setIsDeleteTrialModalOpen(true);
  };

  const handleConfirmDeleteTrial = async () => {
    if (!trialToDelete || !siteDetails?.site_id) return;
    setModalLoading(true);
    try {
      const response = await deleteSiteTrial({
        site_id: siteDetails.site_id,
        nct_id: trialToDelete.nct_id,
      });
      if (response?.status === "success") {
        showSuccessToast(response?.message || "Trial deleted successfully");
        setIsDeleteTrialModalOpen(false);
        setData((prev) =>
          prev.filter((t) => t.nct_id !== trialToDelete.nct_id)
        );
        setTrialToDelete(null);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to delete trial");
    } finally {
      setModalLoading(false);
    }
  };

  const columns = [
    {
      label: "Trial ID",
      accessor: "nct_id",
      renderCell: (row: any) => (
        <Link
          href={`https://clinicaltrials.gov/study/${row.nct_id}`}
          target="_blank"
          className="text-[#1677FF] hover:underline cursor-pointer font-normal"
        >
          {row.nct_id}
        </Link>
      ),
      sortable: true,
    },
    { label: "Title", accessor: "title", sortable: true, width: "500px" },
    {
      label: "Trial Identifier",
      accessor: "trial_identifier",
      renderCell: (row: any) => (
        <div className="flex flex-wrap">
          {row?.trial_identifier?.map((trialId: any, index: any) => (
            <Chip
              key={index}
              className="mr-2 mb-2"
              label={trialId}
              status={"tag"}
            />
          ))}
        </div>
      ),
      sortable: true,
    },
    { label: "Phase", accessor: "phase", sortable: true },
    {
      label: "Sponsors",
      accessor: "sponsors",
      renderCell: (row: any) => (
        <div className="flex flex-wrap">
          {row.sponsors.map((sponsor: any, index: any) => (
            <Chip
              key={index}
              className="mr-2 mb-2"
              label={sponsor}
              status={"tag1"}
            />
          ))}
        </div>
      ),
      width: "300px",
    },
    {
      label: "Visible",
      accessor: "is_visible",
      renderCell: (row: any) => {
        const updatedRow = {
          ...row,
          is_visible: row.is_visible === false ? "no" : "yes",
        };
        return (
          <StatusCell
            row={updatedRow}
            api={addSiteTrial}
            buildPayload={(row, status) => ({
              site_id: siteDetails?.site_id,
              nct_id: row.nct_id,
              is_visible: status === "yes" ? true : false,
            })}
            availableStatus={[
              { label: "Yes", value: "yes" },
              { label: "No", value: "no" },
            ]}
            valueKey="is_visible"
            className="min-w-[100px]"
          />
        );
      },
    },
    {
      label: "Recruitment Status",
      accessor: "recruitment_status",
      renderCell: (row: any) => (
        <StatusCell
          row={row}
          api={addSiteTrial}
          buildPayload={(row, status) => ({
            site_id: siteDetails?.site_id,
            nct_id: row.nct_id,
            recruitment_status: getStatusValueFromDisplay(status),
          })}
          availableStatus={RECRUITMENT_STATUS}
          valueKey="recruitment_status"
          className="min-w-[200px]"
          defaultValue="Unknown"
        />
      ),
      sortable: true,
    },
    {
      label: "Actions",
      accessor: "action",
      renderCell: (row: any) => (
        <ActionCell
          buttons={[
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => handleDeleteTrial(row),
              ariaLabel: "delete-trial",
              title: "Delete the trial",
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="w-full">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        Trial Information
      </h2>
      <Table
        id={"site-detail-trials-table"}
        columns={columns}
        data={data}
        loading={trialsLoading}
        searchValue={search}
        onSearch={setSearch}
        pagination={pagination}
        filters={filters}
        onFilterChange={handleFilterChange}
        onApplyFilters={handleApplyFilters}
        onResetFilters={handleResetFilters}
        onRemoveFilter={handleRemoveFilter}
        trialSearchAutocomplete={{
          onTrialSelect: handleAddTrialToSite,
          placeholder: "Add Trial",
          className: "w-[500px]",
          minSearchLength: 3,
          debounceMs: 300,
          style: {
            height: 37,
            borderRadius: 32,
            paddingRight: 28,
            paddingLeft: 24,
            gap: 12,
            fontSize: 14,
            position: "relative",
            zIndex: 10,
          },
        }}
      />

      <ConfirmModal
        isOpen={isDeleteTrialModalOpen}
        onClose={() => {
          setIsDeleteTrialModalOpen(false);
          setTrialToDelete(null);
        }}
        onConfirm={handleConfirmDeleteTrial}
        title="Delete Trial"
        description="Are you sure you want to delete this trial?"
        confirmText="Delete"
        loading={modalLoading}
        confirmLoadingStartIcon={<LoadingOutlined />}
      />
    </div>
  );
}
