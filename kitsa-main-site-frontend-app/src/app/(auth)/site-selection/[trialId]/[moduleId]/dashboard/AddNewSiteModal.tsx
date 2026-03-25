import React, { useMemo, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Select from "react-select";
import countryList from "react-select-country-list";

import Modal from "@/components/ui/Modal";
import TextField from "@/components/ui/TextField";
import Table from "@/components/ui/table/Table";
import FilterChips from "@/components/ui/table/FilterChips";
import { addSiteToSiteSelection } from "@/app/api/site-selection";
import { getSiteList } from "@/app/api/site/list";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import Chip from "@/components/ui/Chip";

type SiteRow = {
  id: number | string;

  kitsa_id?: string;
  name: string;
  location?: string;
  verified?: boolean;
  ehr_connected?: boolean;
  recruiting_trials_count?: number;
  total_trials?: number;
  is_parent?: boolean;

  profile_id?: string | number;
  site_id?: string | number;
  parent?: string | number | null;
};

interface AddNewSiteModalProps {
  isOpen: boolean;
  onClose: () => void;
  siteSelectionId: number;
  trialId: number;
  onSiteAdded: () => void;
}

export default function AddNewSiteModal({
  isOpen,
  onClose,
  siteSelectionId,
  trialId,
  onSiteAdded,
}: AddNewSiteModalProps) {
  const [isSaving, setIsSaving] = useState(false);

  const countryOptions = useMemo(() => countryList().getData(), []);

  // Staged (pending) filters edited by inputs
  const [filters, setFilters] = useState({
    siteName: "",
    kitsaId: "",
    profileId: "",
    conditions: "",
    sponsors: "",
    nctId: "",
    country: null as { label: string; value: string } | null,
    city: "",
    zip: "",
  });

  // Applied filters used for querying. Updated only on Apply/Clear.
  const [appliedFilters, setAppliedFilters] = useState({
    siteName: "",
    kitsaId: "",
    profileId: "",
    conditions: "",
    sponsors: "",
    nctId: "",
    country: null as { label: string; value: string } | null,
    city: "",
    zip: "",
  });

  // Table-compatible filters for FilterChips
  const [chipFilters, setChipFilters] = useState<FilterField[]>([
    {
      key: "site_name",
      label: "Site Name",
      chipLabel: "Site Name",
      type: "text",
      value: "",
    },
    {
      key: "profile_id",
      label: "Profile ID",
      chipLabel: "Profile ID",
      type: "text",
      value: "",
    },
    {
      key: "country",
      label: "Country",
      chipLabel: "Country",
      type: "text",
      value: "",
    },
    { key: "city", label: "City", chipLabel: "City", type: "text", value: "" },
    { key: "zip", label: "ZIP", chipLabel: "ZIP", type: "text", value: "" },
    {
      key: "kitsa_id",
      label: "Kitsa ID",
      chipLabel: "Kitsa ID",
      type: "text",
      value: "",
    },
    {
      key: "conditions",
      label: "Conditions",
      chipLabel: "Conditions",
      type: "text",
      value: "",
    },
    {
      key: "sponsors",
      label: "Sponsors",
      chipLabel: "Sponsors",
      type: "text",
      value: "",
    },
    {
      key: "nct_id",
      label: "NCT ID",
      chipLabel: "NCT ID",
      type: "text",
      value: "",
    },
  ]);

  // Keep chipFilters in sync with the input filters
  useEffect(() => {
    setChipFilters((prev) =>
      prev.map((f) => {
        switch (f.key) {
          case "site_name":
            return { ...f, value: filters.siteName };
          case "kitsa_id":
            return { ...f, value: filters.kitsaId };
          case "profile_id":
            return { ...f, value: filters.profileId };
          case "conditions":
            return { ...f, value: filters.conditions };
          case "sponsors":
            return { ...f, value: filters.sponsors };
          case "nct_id":
            return { ...f, value: filters.nctId };
          case "country":
            return { ...f, value: filters.country?.label || "" }; // <-- show label in chip
          case "city":
            return { ...f, value: filters.city };
          case "zip":
            return { ...f, value: filters.zip };
          default:
            return f;
        }
      })
    );
  }, [filters]);

  const [selectedRows, setSelectedRows] = useState<
    Record<string | number, boolean>
  >({});

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize, page: 1 })),
  });

  const [rows, setRows] = useState<SiteRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const resetForm = () => {
    const cleared = {
      siteName: "",
      kitsaId: "",
      profileId: "",
      conditions: "",
      sponsors: "",
      nctId: "",
      country: null as { label: string; value: string } | null,
      city: "",
      zip: "",
    };
    setFilters(cleared);
    setAppliedFilters(cleared);
    setSelectedRows({});
    setPagination((p) => ({ ...p, page: 1 }));
  };

  const handleClose = () => {
    if (!isSaving) {
      resetForm();
      onClose();
    }
  };

  const selectedCount = useMemo(
    () => Object.values(selectedRows).filter(Boolean).length,
    [selectedRows]
  );

  const makeLocation = (
    city?: string | null,
    state?: string | null,
    zip?: string | null,
    country?: string | null
  ) => {
    const parts = [city, state, zip].filter(
      (p) => p && String(p).trim().length > 0
    );
    const left = parts.join(", ");
    return [left, country || ""]
      .filter((p) => p && String(p).trim().length > 0)
      .join(" ");
  };

  const fetchRows = useCallback(async () => {
    if (!isOpen) return;

    const hasAnyFilter =
      (appliedFilters.siteName && appliedFilters.siteName.trim().length > 0) ||
      (appliedFilters.kitsaId && appliedFilters.kitsaId.trim().length > 0) ||
      (appliedFilters.profileId &&
        appliedFilters.profileId.trim().length > 0) ||
      (appliedFilters.conditions &&
        appliedFilters.conditions.trim().length > 0) ||
      (appliedFilters.sponsors && appliedFilters.sponsors.trim().length > 0) ||
      (appliedFilters.nctId && appliedFilters.nctId.trim().length > 0) ||
      (appliedFilters.city && appliedFilters.city.trim().length > 0) ||
      (appliedFilters.zip && appliedFilters.zip.trim().length > 0) ||
      Boolean(appliedFilters.country);

    if (!hasAnyFilter) {
      setRows([]);
      setPagination((prev) => ({ ...prev, total: 0 }));
      return; // do not call API until a filter is applied
    }

    setIsLoading(true);
    try {
      const resp = await getSiteList({
        facility_name: appliedFilters.siteName || undefined,
        profile_id: appliedFilters.profileId || undefined,
        kitsa_id: appliedFilters.kitsaId || undefined,
        conditions: appliedFilters.conditions || undefined,
        sponsors: appliedFilters.sponsors || undefined,
        nct_id: appliedFilters.nctId || undefined,
        city: appliedFilters.city || undefined,
        country: appliedFilters.country?.value || undefined,
        zip: appliedFilters.zip || undefined,
        page: pagination.page - 1,
        limit: pagination.pageSize,
        sort_by: "name",
        sort_dir: "asc",
      });

      const sites = resp?.data?.sites ?? [];
      const mapped: SiteRow[] = sites.map((s: any) => ({
        id: s.id,
        kitsa_id: s.kitsa_id,
        name: s.name,
        location: makeLocation(s.city, s.state, s.zip, s.country),
        verified: s.is_verified,
        ehr_connected: s.is_ehr_connected,
        recruiting_trials_count: s.recruiting_trials_count,
        total_trials: s.total_trials_count,
        profile_id: s.profile_id,
        site_id: s.id,
        is_parent: s.is_parent,
      }));
      setRows(mapped);

      const p = resp?.data?.pagination as any;
      const total =
        p?.total_items ??
        p?.total_count ??
        p?.total ??
        p?.totalCount ??
        mapped.length;
      setPagination((prev) => ({ ...prev, total: Number(total) || 0 }));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to load sites");
      // eslint-disable-next-line no-console
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [
    appliedFilters.siteName,
    appliedFilters.kitsaId,
    appliedFilters.profileId,
    appliedFilters.conditions,
    appliedFilters.sponsors,
    appliedFilters.nctId,
    appliedFilters.city,
    appliedFilters.country,
    appliedFilters.zip,
    pagination.page,
    pagination.pageSize,
    isOpen,
  ]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  const clearFilters = () => {
    const cleared = {
      siteName: "",
      kitsaId: "",
      profileId: "",
      conditions: "",
      sponsors: "",
      nctId: "",
      country: null as { label: string; value: string } | null,
      city: "",
      zip: "",
    };
    setFilters(cleared); // clear staged chips and inputs
    setAppliedFilters(cleared); // clear applied filters and trigger fetch
    setPagination((p) => ({ ...p, page: 1 }));
  };

  const removeChipFilter = (key: string) => {
    switch (key) {
      case "site_name":
        setFilters((p) => ({ ...p, siteName: "" }));
        setAppliedFilters((p) => ({ ...p, siteName: "" }));
        break;
      case "kitsa_id":
        setFilters((p) => ({ ...p, kitsaId: "" }));
        setAppliedFilters((p) => ({ ...p, kitsaId: "" }));
        break;
      case "profile_id":
        setFilters((p) => ({ ...p, profileId: "" }));
        setAppliedFilters((p) => ({ ...p, profileId: "" }));
        break;
      case "conditions":
        setFilters((p) => ({ ...p, conditions: "" }));
        setAppliedFilters((p) => ({ ...p, conditions: "" }));
        break;
      case "sponsors":
        setFilters((p) => ({ ...p, sponsors: "" }));
        setAppliedFilters((p) => ({ ...p, sponsors: "" }));
        break;
      case "nct_id":
        setFilters((p) => ({ ...p, nctId: "" }));
        setAppliedFilters((p) => ({ ...p, nctId: "" }));
        break;
      case "country":
        setFilters((p) => ({ ...p, country: null }));
        setAppliedFilters((p) => ({ ...p, country: null }));
        break;
      case "city":
        setFilters((p) => ({ ...p, city: "" }));
        setAppliedFilters((p) => ({ ...p, city: "" }));
        break;
      case "zip":
        setFilters((p) => ({ ...p, zip: "" }));
        setAppliedFilters((p) => ({ ...p, zip: "" }));
        break;
      default:
        break;
    }
    setPagination((p) => ({ ...p, page: 1 }));
  };

  const handleAddSelected = async () => {
    try {
      const selectedIds = Object.entries(selectedRows)
        .filter(([, v]) => Boolean(v))
        .map(([k]) => Number(k))
        .filter((n) => Number.isFinite(n));

      if (selectedIds.length === 0) {
        showErrorToast("Please select at least one site.");
        return;
      }

      const siteIds: number[] = selectedIds;

      setIsSaving(true);

      await addSiteToSiteSelection({
        site_selection_id: siteSelectionId,
        trial_id: trialId,
        site_ids: siteIds,
        status: "shortlisted",
      });

      showSuccessToast("Successfully added selected sites to site selection");
      resetForm();
      onClose();
      onSiteAdded();
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to add sites to site selection");
      // eslint-disable-next-line no-console
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const columns = useMemo(
    () => [
      {
        label: "Kitsa ID",
        accessor: "kitsa_id",
        renderCell: (row: any) => (
          <Link
            href={`/manage-sites/${row?.profile_id}`}
            className="text-[#1677FF] hover:underline cursor-pointer"
            target="_blank"
          >
            {row?.kitsa_id}
          </Link>
        ),
        sortable: true,
        width: "130px",
      },
      { label: "Site Name", accessor: "name", sortable: true, width: "300px" },
      {
        label: "Location",
        accessor: "location",
        sortable: true,
        width: "420px",
      },
      {
        label: "Active Trials",
        accessor: "recruiting_trials_count",
        sortable: true,
        width: "160px",
        renderCell: (row: SiteRow) => (
          <span>{row.recruiting_trials_count ?? "-"}</span>
        ),
      },
      {
        label: "Total Trials",
        accessor: "total_trials",
        sortable: true,
        width: "160px",
        renderCell: (row: SiteRow) => <span>{row.total_trials ?? "-"}</span>,
      },
    ],
    []
  );

  const tableButtons = [
    {
      type: "Button" as const,
      onClick: handleAddSelected,
      ariaLabel: "add-to-sites",
      title: `Add to Sites (${selectedCount})`,
      variant: "secondary" as const,
      disabled: isSaving || selectedCount === 0,
      isLoading: isSaving,
      loadingButtonId: "add-to-sites",
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="4xl"
      fullHeight={true}
      disableBackdropClose={isSaving}
      disableEscapeClose={isSaving}
      customHeader={
        <div className="flex items-center justify-between w-full">
          <h2 className="text-xl font-semibold text-gray-900">Add Sites</h2>
          <button
            onClick={handleClose}
            disabled={isSaving}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100"
            aria-label="Close modal"
            type="button"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      }
    >
      <div className="px-6 py-5 space-y-4">
        <div className="border border-gray-200 rounded-xl p-5 bg-gradient-to-br from-gray-50 to-gray-100 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 pb-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                SITE NAME
              </label>
              <TextField
                variant="primary"
                type="text"
                value={filters.siteName}
                onChange={(e) =>
                  setFilters((p) => ({ ...p, siteName: e.target.value }))
                }
                placeholder="Enter site name..."
                className="rounded-full shadow-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                PROFILE ID
              </label>
              <TextField
                variant="primary"
                type="text"
                value={filters.profileId}
                onChange={(e) =>
                  setFilters((p) => ({ ...p, profileId: e.target.value }))
                }
                placeholder="Enter Profile ID..."
                className="rounded-full shadow-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                COUNTRY
              </label>
              <Select
                id="country"
                options={countryOptions}
                value={filters.country}
                onChange={(selectedOption) => {
                  // Keep signature identical to attached page
                  setFilters((p) => ({
                    ...p,
                    country: selectedOption as {
                      label: string;
                      value: string;
                    } | null,
                  }));
                }}
                placeholder="Select your country"
                className="react-select-container"
                classNamePrefix="react-select"
                styles={{
                  control: (base: any) => ({
                    ...base,
                    backgroundColor: "white",
                    borderColor: "#D1D5DB",
                    borderRadius: "9999px", // match rounded-full TextField look
                    minHeight: "40px",
                    height: "40px",
                    boxShadow: "none",
                    "&:hover": {
                      borderColor: "#9CA3AF",
                    },
                  }),
                  menu: (base: any) => ({
                    ...base,
                    zIndex: 9999,
                    boxShadow:
                      "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                  }),
                  menuPortal: (base: any) => ({
                    ...base,
                    zIndex: 9999,
                  }),
                  option: (base: any, state: any) => ({
                    ...base,
                    backgroundColor: state.isSelected
                      ? "#EFF6FF"
                      : state.isFocused
                      ? "#F9FAFB"
                      : "white",
                    color: state.isSelected ? "#1E40AF" : "#4B5563",
                    "&:active": {
                      backgroundColor: "#EFF6FF",
                    },
                    fontSize: "0.875rem",
                    padding: "0.5rem 1rem",
                  }),
                  container: (base: any) => ({
                    ...base,
                    fontSize: "0.875rem",
                  }),
                  valueContainer: (base: any) => ({
                    ...base,
                    padding: "0 12px",
                  }),
                  dropdownIndicator: (base: any) => ({
                    ...base,
                    padding: "0 8px",
                  }),
                  indicatorSeparator: () => ({
                    display: "none",
                  }),
                  singleValue: (base: any) => ({
                    ...base,
                    color: "#111827",
                  }),
                  placeholder: (base: any) => ({
                    ...base,
                    color: "#9CA3AF",
                  }),
                }}
                menuPortalTarget={
                  typeof document !== "undefined" ? document.body : undefined
                }
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                CITY
              </label>
              <TextField
                variant="primary"
                type="text"
                value={filters.city}
                onChange={(e) =>
                  setFilters((p) => ({ ...p, city: e.target.value }))
                }
                placeholder="Enter city..."
                className="rounded-full shadow-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                ZIP
              </label>
              <TextField
                variant="primary"
                type="text"
                value={filters.zip}
                onChange={(e) =>
                  setFilters((p) => ({ ...p, zip: e.target.value }))
                }
                placeholder="Enter zip..."
                className="rounded-full shadow-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                KITSA ID
              </label>
              <TextField
                variant="primary"
                type="text"
                value={filters.kitsaId}
                onChange={(e) =>
                  setFilters((p) => ({ ...p, kitsaId: e.target.value }))
                }
                placeholder="Enter Kitsa ID..."
                className="rounded-full shadow-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                CONDITIONS
              </label>
              <TextField
                variant="primary"
                type="text"
                value={filters.conditions}
                onChange={(e) =>
                  setFilters((p) => ({ ...p, conditions: e.target.value }))
                }
                placeholder="Enter conditions..."
                className="rounded-full shadow-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                SPONSORS
              </label>
              <TextField
                variant="primary"
                type="text"
                value={filters.sponsors}
                onChange={(e) =>
                  setFilters((p) => ({ ...p, sponsors: e.target.value }))
                }
                placeholder="Enter sponsors..."
                className="rounded-full shadow-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                NCT ID
              </label>
              <TextField
                variant="primary"
                type="text"
                value={filters.nctId}
                onChange={(e) =>
                  setFilters((p) => ({ ...p, nctId: e.target.value }))
                }
                placeholder="Enter NCT ID..."
                className="rounded-full shadow-none"
              />
            </div>
          </div>
          <div className="border-t border-gray-200 h-0" />
          {/* Use FilterChips for the “Filters added …” line */}
          <div className="pt-4">
            <FilterChips
              filters={chipFilters}
              onApply={() => {
                // Apply staged filters to become active and fetch
                setAppliedFilters(filters);
                setPagination((p) => ({ ...p, page: 1 }));
              }}
              onReset={clearFilters}
              onRemoveFilter={removeChipFilter}
              sticky={true}
            />
          </div>
        </div>

        <Table
          id={"add-sites-modal-table"}
          columns={columns as any}
          data={rows as any}
          filters={[]} // keep empty so LeftDrawer doesn't render
          buttons={tableButtons}
          onFilterChange={() => {}}
          onApplyFilters={() => {}}
          onResetFilters={() => {}}
          onRemoveFilter={() => {}}
          loading={isLoading}
          isBasicTable={false}
          selectableRows={true}
          isMultipleSelectable={true}
          selectedRows={selectedRows}
          onRowSelectionChange={setSelectedRows}
          getRowId={(row: any) => row.id}
          isColumnVisibilityEnabled={false}
          expandableRows={true}
          renderExpandedRow={(row: SiteRow) => (
            <div className="p-4">
              <div className="grid grid-cols-12 gap-3 text-sm">
                <div className="col-span-12 md:col-span-1"></div>
                <div className="col-span-12 md:col-span-3">
                  <div className="text-xs font-semibold text-gray-500">
                    PROFILE ID
                  </div>
                  <div className="text-gray-900">{row.profile_id ?? "-"}</div>
                </div>
                <div className="col-span-12 md:col-span-2">
                  <div className="text-xs font-semibold text-gray-500">
                    VERIFIED
                  </div>
                  <Chip
                    label={row.verified ? "Yes" : "No"}
                    status={row.verified ? "yes" : "no"}
                    className="mt-1"
                  />
                </div>
                <div className="col-span-12 md:col-span-2">
                  <div className="text-xs font-semibold text-gray-500">
                    EHR CONNECTED
                  </div>
                  <Chip
                    label={row.ehr_connected ? "Yes" : "No"}
                    status={row.ehr_connected ? "yes" : "no"}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
          )}
          pagination={pagination}
        />
      </div>
    </Modal>
  );
}
