"use client";
import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  EditOutlined,
  DeleteOutlined,
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
  GlobalOutlined,
  LoadingOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import Chip from "@/components/ui/Chip";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { EditSiteNameModal } from "./EditSiteNameModal";
import { EditSiteLocationModal } from "./EditSiteLocationModal";
import { EditSiteCoordsModal } from "./EditSiteCoordsModal";
import SiteInformationModal from "./SiteInformationModal";
import PrimaryContactModal from "./PrimaryContactModal";
import ConfirmModal from "@/components/ui/ConfirmModal";

import { FilterField } from "@/types";
import { getSiteDetails } from "@/app/api/site/detail";
import {
  ListTrialsFromSite,
  DeleteSiteTrial,
  AddSiteTrial,
} from "@/app/api/manage-sites";
import {
  submitSitesForRename,
  submitSitesForLocationUpdate,
  submitSitesForCoordinatesUpdate,
} from "@/app/api/kitsa-admin/site-curation/index";
import { UpdateSiteContact } from "@/app/api/manage-sites/index";

// Map imports
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

// Helper function to validate coordinates
const isValidCoordinate = (value: any): boolean => {
  if (typeof value !== "number") return false;
  return !isNaN(value) && isFinite(value);
};

// Helper function to validate latitude
const isValidLatitude = (lat: number): boolean => {
  return isValidCoordinate(lat) && lat >= -90 && lat <= 90;
};

// Helper function to validate longitude
const isValidLongitude = (lng: number): boolean => {
  return isValidCoordinate(lng) && lng >= -180 && lng <= 180;
};

// SiteLocationMap Component
const SiteLocationMap: React.FC<{
  latitude?: number;
  longitude?: number;
  siteName?: string;
  onEdit?: () => void;
}> = ({ latitude, longitude, siteName, onEdit }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);

  // Validate coordinates
  const validLatitude = latitude && isValidLatitude(latitude) ? latitude : null;
  const validLongitude =
    longitude && isValidLongitude(longitude) ? longitude : null;

  useEffect(() => {
    if (!mapContainerRef.current || !validLatitude || !validLongitude) return;

    // Set Mapbox access token
    const accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!accessToken) {
      console.warn("Mapbox access token not found");
      return;
    }
    mapboxgl.accessToken = accessToken;

    try {
      // Create map instance
      mapRef.current = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [validLongitude, validLatitude],
        zoom: 12,
        attributionControl: false,
      });

      // Add navigation control
      mapRef.current.addControl(new mapboxgl.NavigationControl(), "top-right");

      // Add marker
      markerRef.current = new mapboxgl.Marker({
        color: "#0E82FF",
        scale: 1.2,
      })
        .setLngLat([validLongitude, validLatitude])
        .addTo(mapRef.current);

      // Add popup if site name is provided
      if (siteName) {
        const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
          `<h3 class="font-semibold text-sm">${siteName}</h3>`
        );

        markerRef.current.setPopup(popup);
      }
    } catch (error) {
      console.error("Error initializing map:", error);
      return;
    }

    // Cleanup function
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, [validLatitude, validLongitude, siteName]);

  if (!validLatitude || !validLongitude) {
    return (
      <div className="w-full h-[250px] bg-gray-100 rounded-lg flex items-center justify-center relative group">
        <p className="text-gray-500 text-sm">
          {latitude !== undefined && longitude !== undefined
            ? "Invalid coordinates - please check latitude and longitude values"
            : "Location not available"}
        </p>
        {onEdit && (
          <button
            onClick={onEdit}
            className="absolute top-2 left-2 p-1 bg-white rounded-[5px] shadow-md hover:bg-gray-50 transition-colors"
            title="Edit coordinates"
          >
            <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="w-full h-[250px] rounded-lg overflow-hidden border border-gray-200 relative group">
      <div
        key={`${validLatitude}-${validLongitude}`}
        ref={mapContainerRef}
        className="w-full h-full"
      />
      {onEdit && (
        <button
          onClick={onEdit}
          className="absolute top-2 left-2 p-1 bg-white rounded-[5px] shadow-md hover:bg-gray-50 transition-colors z-10"
          title="Edit coordinates"
        >
          <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
        </button>
      )}
    </div>
  );
};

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

const RECRUITMENT_STATUS = [
  {
    label: "Terminated",
    value: "Terminated",
  },
  {
    label: "Withdrawn",
    value: "Withdrawn",
  },
  {
    label: "Enrolling by Invitation",
    value: "Enrolling by Invitation",
  },
  {
    label: "Recruiting",
    value: "Recruiting",
  },
  {
    label: "Active, Not Recruiting",
    value: "Active, Not Recruiting",
  },
  {
    label: "Suspended",
    value: "Suspended",
  },
  {
    label: "Completed",
    value: "Completed",
  },
  {
    label: "Available",
    value: "Available",
  },
  {
    label: "Not Yet Recruiting",
    value: "Not Yet Recruiting",
  },
];

// Reverse mapping - maps display text to database values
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

// Function to convert display text back to database status value
const getStatusValueFromDisplay = (displayText: string): string => {
  if (!displayText) {
    return displayText;
  }

  // Try exact match first
  if (displayText in DISPLAY_TO_STATUS_MAP) {
    return DISPLAY_TO_STATUS_MAP[displayText];
  }

  // Try case-insensitive match
  const displayTextLower = displayText.toLowerCase();
  for (const [display, status] of Object.entries(DISPLAY_TO_STATUS_MAP)) {
    if (display.toLowerCase() === displayTextLower) {
      return status;
    }
  }

  // For unknown statuses, try to convert back to database format
  // Convert spaces to underscores and make uppercase
  if (displayText.includes(" ")) {
    const converted = displayText.replace(/\s+/g, "_").toUpperCase();
    return converted;
  }

  // If no spaces, just make uppercase
  return displayText.toUpperCase();
};

export default function SiteDetailPage() {
  const { profileId } = useParams();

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
      accessor: "title",
      sortable: true,
      width: "500px",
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
            api={AddSiteTrial}
            buildPayload={(row, status) => ({
              site_id: siteDetails?.site_id,
              nct_id: row.nct_id,
              is_visible: status === "yes" ? true : false,
            })}
            availableStatus={[
              {
                label: "Yes",
                value: "yes",
              },
              {
                label: "No",
                value: "no",
              },
            ]}
            valueKey="is_visible"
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
          api={AddSiteTrial}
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

  const [trialsLoading, setTrialsLoading] = useState(false);
  const [siteDetailLoading, setSiteDetailLoading] = useState(false);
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
  const [isSiteInfoModalOpen, setIsSiteInfoModalOpen] = useState(false);
  const [isPrimaryContactModalOpen, setIsPrimaryContactModalOpen] =
    useState(false);
  const [isDeleteTrialModalOpen, setIsDeleteTrialModalOpen] = useState(false);
  const [trialToDelete, setTrialToDelete] = useState<any>(null);
  const [modalLoading, setModalLoading] = useState(false);

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setSiteDetailLoading(true);
      setTrialsLoading(true);
      try {
        await Promise.all([fetchSiteDetails()]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setSiteDetailLoading(false);
        setIsInitialLoad(false);
      }
    };
    initializeData();
  }, [profileId]);

  // Handle pagination changes
  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      setTrialsLoading(true);
      await fetchTrials(false);
      setTrialsLoading(false);
    };

    if (trialsLoading) return;

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  useEffect(() => {
    const fetchData = async () => {
      if (siteDetails?.site_id) {
        setTrialsLoading(true);
        await fetchTrials(false);
        setTrialsLoading(false);
      }
    };

    fetchData();
  }, [siteDetails?.site_id]);

  const fetchTrials = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {}
        : {
            nct_id:
              filters
                .filter((f) => f.key === "nct_id")
                .map((f) => f.value)[0] || "",
          };

      const responseData = await ListTrialsFromSite({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        site_id: siteDetails?.site_id,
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

  const fetchSiteDetails = async () => {
    try {
      const responseData = await getSiteDetails({
        trials_page: pagination.page - 1,
        trials_limit: pagination.pageSize,
        profile_id: String(profileId),
      });

      setSiteDetails(responseData.data);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch site details.");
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
      const response = await submitSitesForRename({
        site_renames: [
          {
            site_id: Number(siteDetails.site_id),
            new_name: newSiteName,
          },
        ],
        reason: "Calling from Site Curation Edit Detail Page",
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully submitted site for rename"
        );
        setIsRenameModalOpen(false);
      }
    } catch (err: any) {
      throw new Error(err.message || "Failed to submit sites for rename");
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
    country: string,
    latitude: number,
    longitude: number
  ) => {
    setModalLoading(true);
    try {
      const response = await submitSitesForLocationUpdate({
        site_locations: [
          {
            site_id: Number(siteDetails.site_id),
            address: addressLine1,
            address2: addressLine2,
            city: city,
            state: state,
            zip: zipCode,
            country: country,
            latitude: latitude,
            longitude: longitude,
            coordinate_source: "geocoded",
          },
        ],
        reason: "Calling from Site Curation Edit Detail Page",
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully submitted site for location update"
        );
        setIsLocationModalOpen(false);
      }
    } catch (err: any) {
      throw new Error(
        err.message || "Failed to submit sites for location update"
      );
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
      const response = await submitSitesForCoordinatesUpdate({
        site_coordinates: [
          {
            site_id: Number(siteDetails.site_id),
            latitude: parseFloat(latitude),
            longitude: parseFloat(longitude),
            coordinate_source: "manual",
          },
        ],
        reason: "Calling from Site Curation Edit Detail Page",
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message ||
            "Successfully submitted site for coordinates update"
        );
        setIsCoordinatesModalOpen(false);
      }
    } catch (err: any) {
      throw new Error(
        err.message || "Failed to submit sites for coordinates update"
      );
    } finally {
      setModalLoading(false);
    }
  };

  // Handler for site information modal (email, phone, website)
  const handleUpdateSiteInfo = async (data: any) => {
    setModalLoading(true);
    try {
      const updateData = {
        website_url: data.website_url?.trim() || undefined,
        phone: data.phone?.trim() || undefined,
        email: data.email?.trim() || undefined,
        primary_contact_info: siteDetails.primary_contact_info || {},
        secondary_contact_info: siteDetails.secondary_contact_info || {},
      };

      const response = await UpdateSiteContact(
        Number(siteDetails.site_id),
        updateData
      );

      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Site information updated successfully!"
        );
        setSiteDetails({
          ...siteDetails,
          website_url: response?.data?.contact?.website_url,
          phone: response?.data?.contact?.phone,
          email: response?.data?.contact?.email,
        });
        setIsSiteInfoModalOpen(false);
      }
    } catch (error: any) {
      throw new Error(
        error?.message || "Failed to update site information. Please try again."
      );
    } finally {
      setModalLoading(false);
    }
  };

  // Handler for primary contact modal
  const handleUpdatePrimaryContact = async (data: any) => {
    setModalLoading(true);
    try {
      const updateData = {
        website_url: siteDetails.website_url || undefined,
        phone: siteDetails.phone || undefined,
        email: siteDetails.email || undefined,
        primary_contact_info: {
          name: data.primary_contact_name?.trim() || undefined,
          role: data.primary_contact_role?.trim() || undefined,
          email: data.primary_contact_email?.trim() || undefined,
          phone: data.primary_contact_phone?.trim() || undefined,
        },
        secondary_contact_info: siteDetails.secondary_contact_info || {},
      };

      const response = await UpdateSiteContact(
        Number(siteDetails.site_id),
        updateData
      );

      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Primary contact updated successfully!"
        );
        setSiteDetails({
          ...siteDetails,
          primary_contact_info: response?.data?.contact?.primary_contact_info,
        });
        setIsPrimaryContactModalOpen(false);
      }
    } catch (error: any) {
      throw new Error(
        error?.message || "Failed to update primary contact. Please try again."
      );
    } finally {
      setModalLoading(false);
    }
  };

  // Add trial to site handler
  const handleAddTrialToSite = async (trial: any) => {
    try {
      const response = await AddSiteTrial({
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

  // Delete trial handler
  const handleDeleteTrial = (trial: any) => {
    setTrialToDelete(trial);
    setIsDeleteTrialModalOpen(true);
  };

  const handleConfirmDeleteTrial = async () => {
    if (!trialToDelete || !siteDetails?.site_id) return;

    setModalLoading(true);
    try {
      const response = await DeleteSiteTrial({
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
          <div className="mb-6 container">
            <div className="flex flex-col sm:flex-row gap-12 px-2 mb-6">
              <div className="w-full sm:w-[35%] min-h-[250px]">
                <SiteLocationMap
                  latitude={siteDetails?.locations?.[0]?.latitude}
                  longitude={siteDetails?.locations?.[0]?.longitude}
                  siteName={siteDetails?.locations?.[0]?.name}
                  onEdit={() => setIsCoordinatesModalOpen(true)}
                />
              </div>
              <div className="w-full sm:w-[65%] flex flex-col">
                <MainCard className="flex flex-col p-6" border={true}>
                  <div className="flex flex-col items-start gap-1 mb-4">
                    <div className="flex items-center gap-2">
                      <p className="text-xl font-semibold text-gray-800 text-left">
                        {siteDetails?.locations?.[0]?.name}
                      </p>
                      <button
                        onClick={() => setIsRenameModalOpen(true)}
                        className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                        title="Edit site name"
                      >
                        <EditOutlined
                          style={{ fontSize: "16px", color: "#4A5565" }}
                        />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="text-[#3E3E3E] text-left text-sm md:text-center">
                        {siteDetails?.locations?.[0]?.address || ""}{" "}
                        {[
                          siteDetails?.locations?.[0]?.city,
                          siteDetails?.locations?.[0]?.state,
                          siteDetails?.locations?.[0]?.zip,
                        ]
                          .filter(Boolean)
                          .join(", ")}{" "}
                        {siteDetails?.locations?.[0]?.country || ""}
                      </p>
                      <button
                        onClick={() => setIsLocationModalOpen(true)}
                        className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                        title="Edit location"
                      >
                        <EditOutlined
                          style={{ fontSize: "16px", color: "#4A5565" }}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Site Information */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 mb-2">
                      <h2 className="text-base font-medium text-gray-800">
                        Site Information
                      </h2>
                      <button
                        onClick={() => setIsSiteInfoModalOpen(true)}
                        className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                        title="Edit site information"
                      >
                        <EditOutlined
                          style={{ fontSize: "16px", color: "#4A5565" }}
                        />
                      </button>
                    </div>
                    <div className="flex flex-col gap-2 mt-2">
                      <div className="flex flex-row justify-between">
                        <div className="flex w-1/3">
                          <div className="flex items-center gap-3 text-gray-700">
                            <span className="w-[16px] h-[16px] flex justify-center items-center">
                              <MailOutlined className="text-sm text-[#4A5565]" />
                            </span>
                            <div className="flex flex-col min-w-0 flex-1">
                              <span className="text-xs text-[#3E3E3E]">
                                Email
                              </span>
                              <span className="text-xs text-[#101828] break-all">
                                {siteDetails?.email || "N/A"}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex w-1/3">
                          <div className="flex items-center gap-3 text-gray-700">
                            <span className="w-[16px] h-[16px] flex justify-center items-center">
                              <GlobalOutlined className="text-sm text-[#4A5565]" />
                            </span>
                            <div className="flex flex-col min-w-0 flex-1">
                              <span className="text-xs text-[#3E3E3E]">
                                Website
                              </span>
                              <span className="text-xs text-[#101828] break-all">
                                {siteDetails?.website_url || "N/A"}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex w-1/3">
                          <div className="flex items-center gap-3">
                            <span className="w-[16px] h-[16px] flex justify-center items-center">
                              <PhoneOutlined className="text-sm text-[#4A5565]" />
                            </span>
                            <div className="flex flex-col min-w-0 flex-1">
                              <span className="text-xs text-[#3E3E3E]">
                                Phone
                              </span>
                              <span className="text-xs text-[#101828] break-all">
                                {siteDetails?.phone || "N/A"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </MainCard>

                {/* Primary Contact */}
                <MainCard className="flex flex-col p-6 mt-4" border={true}>
                  <div className="flex items-center gap-2 pb-2">
                    <h2 className="text-base font-medium text-gray-800">
                      Primary Contact
                    </h2>
                    <button
                      onClick={() => setIsPrimaryContactModalOpen(true)}
                      className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                      title="Edit primary contact"
                    >
                      <EditOutlined
                        style={{ fontSize: "16px", color: "#4A5565" }}
                      />
                    </button>
                  </div>
                  <div className="flex flex-col gap-2 mt-2">
                    <div className="flex flex-row justify-between">
                      <div className="flex w-1/4">
                        <div className="flex items-center gap-3 text-gray-700">
                          <span className="w-[16px] h-[16px] flex justify-center items-center">
                            <UserOutlined className="text-sm text-[#4A5565]" />
                          </span>
                          <div className="flex flex-col min-w-0 flex-1">
                            <span className="text-xs text-[#3E3E3E]">
                              Contact Person
                            </span>
                            <span className="text-xs text-[#101828] break-all">
                              {siteDetails?.primary_contact_info?.name || "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex w-1/4">
                        <div className="flex items-center gap-3 text-gray-700">
                          <span className="w-[16px] h-[16px] flex justify-center items-center">
                            <UserOutlined className="text-sm text-[#4A5565]" />
                          </span>
                          <div className="flex flex-col min-w-0 flex-1">
                            <span className="text-xs text-[#3E3E3E]">Role</span>
                            <span className="text-xs text-[#101828] break-all">
                              {siteDetails?.primary_contact_info?.role || "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex w-1/4">
                        <div className="flex items-center gap-3 text-gray-700">
                          <span className="w-[16px] h-[16px] flex justify-center items-center">
                            <MailOutlined className="text-sm text-[#4A5565]" />
                          </span>
                          <div className="flex flex-col min-w-0 flex-1">
                            <span className="text-xs text-[#3E3E3E]">
                              Email
                            </span>
                            <span className="text-xs text-[#101828] break-all">
                              {siteDetails?.primary_contact_info?.email ||
                                "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex w-1/4">
                        <div className="flex items-center gap-3">
                          <span className="w-[16px] h-[16px] flex justify-center items-center">
                            <PhoneOutlined className="text-sm text-[#4A5565]" />
                          </span>
                          <div className="flex flex-col min-w-0 flex-1">
                            <span className="text-xs text-[#3E3E3E]">
                              Phone
                            </span>
                            <span className="text-xs text-[#101828] break-all">
                              {siteDetails?.primary_contact_info?.phone ||
                                "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </MainCard>
              </div>
            </div>
          </div>
        )}

        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Trial Information
        </h2>

        <Table
          id={"manage-sites-clinical-trials-table"}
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
          latitude: siteDetails?.locations?.[0]?.latitude || 0,
          longitude: siteDetails?.locations?.[0]?.longitude || 0,
        }}
        siteName={siteDetails?.locations?.[0]?.name || ""}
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

      <SiteInformationModal
        isOpen={isSiteInfoModalOpen}
        onClose={() => setIsSiteInfoModalOpen(false)}
        onConfirm={handleUpdateSiteInfo}
        currentData={{
          website_url: siteDetails?.website_url,
          phone: siteDetails?.phone,
          email: siteDetails?.email,
        }}
        loading={modalLoading}
      />

      <PrimaryContactModal
        isOpen={isPrimaryContactModalOpen}
        onClose={() => setIsPrimaryContactModalOpen(false)}
        onConfirm={handleUpdatePrimaryContact}
        currentData={{
          primary_contact_info: siteDetails?.primary_contact_info,
        }}
        loading={modalLoading}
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
