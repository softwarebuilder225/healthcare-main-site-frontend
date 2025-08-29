"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Chip from "@/components/ui/Chip";
import { EditSiteNameModal } from "./EditSiteNameModal";
import { EditSiteLocationModal } from "./EditSiteLocationModal";
import { EditSiteCoordsModal } from "./EditSiteCoordsModal";
import TrialSearchAutocomplete from "./TrialSearchAutocomplete";

import { FilterField } from "@/types";
import { getSiteDetails } from "@/app/api/site/detail";

// function ExpandedRow({ row }: { row: any }) {
//   return (
//     <div className="p-6 bg-gray-50">
//       {/* Header Row */}
//       <div className="grid grid-cols-12 gap-4 mb-4">
//         <div className="col-span-3">
//           <h6 className="text-sm font-medium text-[#222222]">Trial Title</h6>
//         </div>
//         <div className="col-span-2">
//           <h6 className="text-sm font-medium text-[#222222]">Type</h6>
//         </div>
//         <div className="col-span-1.5">
//           <h6 className="text-sm font-medium text-[#222222]">Status</h6>
//         </div>
//         <div className="col-span-2">
//           <h6 className="text-sm font-medium text-[#222222]">
//             Study Started From
//           </h6>
//         </div>
//       </div>

//       {/* Data Row */}
//       <div className="grid grid-cols-12 gap-4">
//         <div className="col-span-3">
//           <p className="text-sm text-[#222222]">{row.brief_title || "N/A"}</p>
//         </div>
//         <div className="col-span-2">
//           <p className="text-sm text-[#222222]">
//             {row.study_type || "Observational"}
//           </p>
//         </div>
//         <div className="col-span-1.5">
//           <Chip label={row.overall_status || "Ongoing"} status={"in_process"} />
//         </div>
//         <div className="col-span-2">
//           <p className="text-sm text-[#222222]">
//             {row.study_start_date || "N/A"}
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }

export default function SiteDetailPage() {
  const { siteId } = useParams();

  const FILTERS_STORAGE_KEY = "manage-sites-clinical-trials-table";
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

  const columns = [
    {
      label: "Trial ID",
      accessor: "nct_id",
      renderCell: (row: any) => (
        <Link
          // href={`/trial-finder/details/${row.nct_id}`}
          href={`https://clinicaltrials.gov/study/${row.nct_id}`}
          target="_blank"
          className="text-[#1677FF] hover:underline cursor-pointer font-normal"
        >
          {row.nct_id}
        </Link>
      ),
      sortable: true,
    },
    {
      label: "Title",
      accessor: "brief_title",
      sortable: true,
      width: "400px",
    },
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
      label: "Lead Sponsor",
      accessor: "lead_sponsor",
      sortable: true,
    },
    {
      label: "Conditions",
      accessor: "conditions",
      renderCell: (row: any) => (
        <div className="flex flex-wrap">
          {row.conditions.map((condition: any, index: any) => (
            <Chip
              key={index}
              className="mr-2 mb-2"
              label={condition}
              status={"tag1"}
            />
          ))}
        </div>
      ),
      width: "400px",
    },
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
      width: "200px",
    },
    {
      label: "Actions",
      accessor: "action",
      renderCell: (row: any) => (
        <ActionCell
          buttons={[
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => {},
              ariaLabel: "delete-trial",
              title: "Delete the trial",
            },
          ]}
        />
      ),
    },
  ];

  const [loading, setLoading] = useState(false);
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

  // Modal states
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isCoordinatesModalOpen, setIsCoordinatesModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchSiteDetails(false)]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
      }
    };
    initializeData();
  }, [siteId]);

  // Handle pagination changes
  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      setLoading(true);
      await fetchSiteDetails(false);
      setLoading(false);
    };

    if (loading) return;

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchSiteDetails = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {}
        : {
            nct_id:
              filters
                .filter((f) => f.key === "nct_id")
                .map((f) => f.value)[0] || "",
          };

      const responseData = await getSiteDetails({
        trials_page: pagination.page - 1,
        trials_limit: pagination.pageSize,
        profile_id: String(siteId),
        ...payload,
      });

      const { clinical_trials, clinical_trials_total } = responseData.data;

      console.log(responseData.data);

      setSiteDetails(responseData.data);
      setData(clinical_trials || []);
      setPagination((p) => ({
        ...p,
        total: clinical_trials_total || 0,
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
    setLoading(true);
    await fetchSiteDetails(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchSiteDetails(true);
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

  const handleRenameSite = async (newSiteName: string) => {
    setModalLoading(true);
    try {
      // TODO: Implement rename API call
      console.log("Renaming site:", { newSiteName });
      showSuccessToast("Site renamed successfully");
      setIsRenameModalOpen(false);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to rename site");
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdateLocation = async (
    addressLine1: string,
    addressLine2: string,
    city: string,
    state: string,
    zipCode: string,
    country: string
  ) => {
    setModalLoading(true);
    try {
      // TODO: Implement location update API call
      console.log("Updating location:", {
        addressLine1,
        addressLine2,
        city,
        state,
        zipCode,
        country,
      });
      showSuccessToast("Location updated successfully");
      setIsLocationModalOpen(false);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update location");
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdateCoordinates = async (
    latitude: string,
    longitude: string
  ) => {
    setModalLoading(true);
    try {
      // TODO: Implement coordinates update API call
      console.log("Updating coordinates:", { latitude, longitude });
      showSuccessToast("Coordinates updated successfully");
      setIsCoordinatesModalOpen(false);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update coordinates");
    } finally {
      setModalLoading(false);
    }
  };

  // Add trial to site handler
  const handleAddTrialToSite = async (trial: any) => {
    try {
      // TODO: Implement API call to add trial to site
      console.log("Adding trial to site:", trial);

      // Example API call structure:
      // const response = await addTrialToSite({
      //   siteId: siteId,
      //   trialId: trial.nct_id,
      //   // other necessary data
      // });

      showSuccessToast(
        `Trial "${trial.brief_title}" added to site successfully`
      );
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to add trial to site");
      throw error; // Re-throw so the autocomplete can handle the error
    }
  };

  const breadcrumbLinks = [
    { title: "Manage Sites", to: "/manage-sites" },
    { title: siteDetails?.locations?.[0]?.name || siteDetails?.profile_id },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        {siteDetails && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Site Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Site Name */}
              <div className="flex flex-col">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name
                  </label>
                </div>
                <div className="flex items-center">
                  <p className="text-sm text-gray-900 font-medium">
                    {siteDetails?.locations?.[0]?.name || "N/A"}
                  </p>
                  <button
                    onClick={() => setIsRenameModalOpen(true)}
                    className="ml-2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Edit site name"
                  >
                    <EditOutlined style={{ fontSize: "16px" }} />
                  </button>
                </div>
              </div>

              {/* Site Location */}
              <div className="flex flex-col">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                </div>
                <div className="flex items-center">
                  <p className="text-sm text-gray-900 font-medium">
                    {[
                      siteDetails?.locations?.[0]?.address,
                      siteDetails?.locations?.[0]?.city,
                      siteDetails?.locations?.[0]?.state,
                      siteDetails?.locations?.[0]?.zip,
                      siteDetails?.locations?.[0]?.country,
                    ]
                      .filter(Boolean)
                      .join(", ") || "N/A"}
                  </p>
                  <button
                    onClick={() => setIsLocationModalOpen(true)}
                    className="ml-2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Edit location"
                  >
                    <EditOutlined style={{ fontSize: "16px" }} />
                  </button>
                </div>
              </div>

              {/* Site Coordinates */}
              <div className="flex flex-col">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Coordinates
                  </label>
                </div>
                <div className="flex items-center">
                  <p className="text-sm text-gray-900 font-medium">
                    {siteDetails?.locations?.[0]?.latitude &&
                    siteDetails?.locations?.[0]?.longitude
                      ? `Latitude: ${siteDetails.locations[0].latitude}, Longitude: ${siteDetails.locations[0].longitude}`
                      : "N/A"}
                  </p>
                  <button
                    onClick={() => setIsCoordinatesModalOpen(true)}
                    className="ml-2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Edit coordinates"
                  >
                    <EditOutlined style={{ fontSize: "16px" }} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div
          className="w-[500px] my-4 relative mx-auto flex justify-center z-[9999]" // Added z-[9999] class
          style={{
            overflow: "visible",
          }}
        >
          <TrialSearchAutocomplete
            onTrialSelect={handleAddTrialToSite}
            placeholder="Add Trial"
            className="w-full"
            minSearchLength={3}
            debounceMs={300}
            style={{
              height: 58,
              borderRadius: 32,
              paddingRight: 28,
              paddingLeft: 24,
              gap: 12,
              fontSize: 16,
              position: "relative",
              zIndex: 10,
            }}
          />
        </div>

        <Table
          id={"manage-sites-clinical-trials-table"}
          columns={columns}
          data={data}
          loading={loading}
          searchValue={search}
          onSearch={setSearch}
          pagination={pagination}
          filters={filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
          // expandableRows={true}
          // renderExpandedRow={(row) => <ExpandedRow row={row} />}
        />
      </MainCard>
      <EditSiteNameModal
        isOpen={isRenameModalOpen}
        onClose={() => setIsRenameModalOpen(false)}
        onConfirm={handleRenameSite}
        currentSiteName={siteDetails?.locations?.[0]?.name || ""}
        loading={modalLoading}
      />

      <EditSiteLocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        onConfirm={handleUpdateLocation}
        currentLocation={{
          address: siteDetails?.locations?.[0]?.address || "",
          address2: siteDetails?.locations?.[0]?.address2 || "",
          city: siteDetails?.locations?.[0]?.city || "",
          state: siteDetails?.locations?.[0]?.state || "",
          zip: siteDetails?.locations?.[0]?.zip || "",
          country: siteDetails?.locations?.[0]?.country || "",
        }}
        loading={modalLoading}
      />

      <EditSiteCoordsModal
        isOpen={isCoordinatesModalOpen}
        onClose={() => setIsCoordinatesModalOpen(false)}
        onConfirm={handleUpdateCoordinates}
        currentLatitude={siteDetails?.locations?.[0]?.latitude || 0}
        currentLongitude={siteDetails?.locations?.[0]?.longitude || 0}
        siteName={siteDetails?.locations?.[0]?.name || ""}
        loading={modalLoading}
      />
    </div>
  );
}
