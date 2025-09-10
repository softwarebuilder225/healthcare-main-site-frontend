"use client";
import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
  GlobalOutlined,
} from "@ant-design/icons";
import Image from "next/image";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Chip from "@/components/ui/Chip";
import { EditSiteNameModal } from "./EditSiteNameModal";
import { EditSiteLocationModal } from "./EditSiteLocationModal";
import { EditSiteCoordsModal } from "./EditSiteCoordsModal";
import ContactInformationModal from "./ContactInformationModal";
import TrialSearchAutocomplete from "./TrialSearchAutocomplete";
import InlineEditField from "@/components/ui/InlineEditField";

import { FilterField } from "@/types";
import { getSiteDetails } from "@/app/api/site/detail";
import {
  submitSitesForRename,
  submitSitesForLocationUpdate,
  submitSitesForCoordinatesUpdate,
} from "@/app/api/kitsa-admin/site-curation/index";
import { UpdateSiteContact } from "@/app/api/manage-sites/index";
import Button from "@/components/ui/Button";

// Map imports
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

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

  useEffect(() => {
    if (!mapContainerRef.current || !latitude || !longitude) return;

    // Set Mapbox access token
    const accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!accessToken) {
      console.warn("Mapbox access token not found");
      return;
    }
    mapboxgl.accessToken = accessToken;

    // Create map instance
    mapRef.current = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [longitude, latitude],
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
      .setLngLat([longitude, latitude])
      .addTo(mapRef.current);

    // Add popup if site name is provided
    if (siteName) {
      const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
        `<h3 class="font-semibold text-sm">${siteName}</h3>`
      );

      markerRef.current.setPopup(popup);
    }

    // Cleanup function
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [latitude, longitude, siteName]);

  if (!latitude || !longitude) {
    return (
      <div className="w-full h-[250px] bg-gray-100 rounded-lg flex items-center justify-center relative group">
        <p className="text-gray-500 text-sm">Location not available</p>
        {onEdit && (
          <button
            onClick={onEdit}
            className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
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
      <div ref={mapContainerRef} className="w-full h-full" />
      {onEdit && (
        <button
          onClick={onEdit}
          className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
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
    // {
    //   label: "Lead Sponsor",
    //   accessor: "lead_sponsor",
    //   sortable: true,
    // },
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
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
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
  }, [profileId]);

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
        profile_id: String(profileId),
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
      console.log("asdfasdfasdf");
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

  const handleUpdateContactInfo = async (data: any) => {
    setModalLoading(true);
    try {
      // Prepare the data for the API call
      const updateData = {
        website_url: data.website_url?.trim() || undefined,
        phone: data.phone?.trim() || undefined,
        email: data.email?.trim() || undefined,
        primary_contact_info: {
          name: data.primary_contact_name?.trim() || undefined,
          role: data.primary_contact_role?.trim() || undefined,
          email: data.primary_contact_email?.trim() || undefined,
          phone: data.primary_contact_phone?.trim() || undefined,
        },
      };

      // Remove undefined values to avoid sending empty fields
      Object.keys(updateData).forEach((key) => {
        if (updateData[key as keyof typeof updateData] === undefined) {
          delete updateData[key as keyof typeof updateData];
        }
      });

      if (updateData.primary_contact_info) {
        Object.keys(updateData.primary_contact_info).forEach((key) => {
          if (
            updateData.primary_contact_info![
              key as keyof typeof updateData.primary_contact_info
            ] === undefined
          ) {
            delete updateData.primary_contact_info![
              key as keyof typeof updateData.primary_contact_info
            ];
          }
        });
      }

      const response = await UpdateSiteContact(
        Number(siteDetails.site_id),
        updateData
      );

      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Contact information updated successfully!"
        );
        setSiteDetails({
          ...siteDetails,
          website_url: response?.data?.contact?.website_url,
          phone: response?.data?.contact?.phone,
          email: response?.data?.contact?.email,
          primary_contact_info: response?.data?.contact?.primary_contact_info,
          secondary_contact_info:
            response?.data?.contact?.secondary_contact_info,
        });
        setIsContactModalOpen(false);
      }
    } catch (error: any) {
      throw new Error(
        error?.message ||
          "Failed to update contact information. Please try again."
      );
    } finally {
      setModalLoading(false);
    }
  };

  // Individual field save handlers for inline editing
  const handleSaveWebsiteUrl = async (newValue: string) => {
    if (!siteDetails?.site_id) return;
    const response = await UpdateSiteContact(Number(siteDetails.site_id), {
      website_url: newValue.trim() || undefined,
      phone: siteDetails.phone || undefined,
      email: siteDetails.email || undefined,
      primary_contact_info: siteDetails.primary_contact_info || {},
      secondary_contact_info: siteDetails.secondary_contact_info || {},
    });
    if (response?.status === "success") {
      setSiteDetails({
        ...siteDetails,
        website_url: response?.data?.contact?.website_url,
        phone: response?.data?.contact?.phone,
        email: response?.data?.contact?.email,
        primary_contact_info: response?.data?.contact?.primary_contact_info,
        secondary_contact_info: response?.data?.contact?.secondary_contact_info,
      });
    }
  };

  const handleSavePhone = async (newValue: string) => {
    if (!siteDetails?.site_id) return;
    const response = await UpdateSiteContact(Number(siteDetails.site_id), {
      website_url: siteDetails.website_url || undefined,
      phone: newValue.trim() || undefined,
      email: siteDetails.email || undefined,
      primary_contact_info: siteDetails.primary_contact_info || {},
      secondary_contact_info: siteDetails.secondary_contact_info || {},
    });
    if (response?.status === "success") {
      setSiteDetails({
        ...siteDetails,
        website_url: response?.data?.contact?.website_url,
        phone: response?.data?.contact?.phone,
        email: response?.data?.contact?.email,
        primary_contact_info: response?.data?.contact?.primary_contact_info,
        secondary_contact_info: response?.data?.contact?.secondary_contact_info,
      });
    }
  };

  const handleSaveEmail = async (newValue: string) => {
    if (!siteDetails?.site_id) return;
    const response = await UpdateSiteContact(Number(siteDetails.site_id), {
      website_url: siteDetails.website_url || undefined,
      phone: siteDetails.phone || undefined,
      email: newValue.trim() || undefined,
      primary_contact_info: siteDetails.primary_contact_info || {},
      secondary_contact_info: siteDetails.secondary_contact_info || {},
    });
    if (response?.status === "success") {
      setSiteDetails({
        ...siteDetails,
        website_url: response?.data?.contact?.website_url,
        phone: response?.data?.contact?.phone,
        email: response?.data?.contact?.email,
        primary_contact_info: response?.data?.contact?.primary_contact_info,
        secondary_contact_info: response?.data?.contact?.secondary_contact_info,
      });
    }
  };

  const handleSavePrimaryContactName = async (newValue: string) => {
    if (!siteDetails?.site_id) return;
    const response = await UpdateSiteContact(Number(siteDetails.site_id), {
      website_url: siteDetails.website_url || undefined,
      phone: siteDetails.phone || undefined,
      email: siteDetails.email || undefined,
      primary_contact_info: {
        ...siteDetails.primary_contact_info,
        name: newValue.trim() || undefined,
      },
      secondary_contact_info: siteDetails.secondary_contact_info || {},
    });
    if (response?.status === "success") {
      setSiteDetails({
        ...siteDetails,
        website_url: response?.data?.contact?.website_url,
        phone: response?.data?.contact?.phone,
        email: response?.data?.contact?.email,
        primary_contact_info: response?.data?.contact?.primary_contact_info,
        secondary_contact_info: response?.data?.contact?.secondary_contact_info,
      });
    }
  };

  const handleSavePrimaryContactRole = async (newValue: string) => {
    if (!siteDetails?.site_id) return;
    const response = await UpdateSiteContact(Number(siteDetails.site_id), {
      website_url: siteDetails.website_url || undefined,
      phone: siteDetails.phone || undefined,
      email: siteDetails.email || undefined,
      primary_contact_info: {
        ...siteDetails.primary_contact_info,
        role: newValue.trim() || undefined,
      },
      secondary_contact_info: siteDetails.secondary_contact_info || {},
    });
    if (response?.status === "success") {
      setSiteDetails({
        ...siteDetails,
        website_url: response?.data?.contact?.website_url,
        phone: response?.data?.contact?.phone,
        email: response?.data?.contact?.email,
        primary_contact_info: response?.data?.contact?.primary_contact_info,
        secondary_contact_info: response?.data?.contact?.secondary_contact_info,
      });
    }
  };

  const handleSavePrimaryContactEmail = async (newValue: string) => {
    if (!siteDetails?.site_id) return;
    const response = await UpdateSiteContact(Number(siteDetails.site_id), {
      website_url: siteDetails.website_url || undefined,
      phone: siteDetails.phone || undefined,
      email: siteDetails.email || undefined,
      primary_contact_info: {
        ...siteDetails.primary_contact_info,
        email: newValue.trim() || undefined,
      },
      secondary_contact_info: siteDetails.secondary_contact_info || {},
    });
    if (response?.status === "success") {
      setSiteDetails({
        ...siteDetails,
        website_url: response?.data?.contact?.website_url,
        phone: response?.data?.contact?.phone,
        email: response?.data?.contact?.email,
        primary_contact_info: response?.data?.contact?.primary_contact_info,
        secondary_contact_info: response?.data?.contact?.secondary_contact_info,
      });
    }
  };

  const handleSavePrimaryContactPhone = async (newValue: string) => {
    if (!siteDetails?.site_id) return;
    const response = await UpdateSiteContact(Number(siteDetails.site_id), {
      website_url: siteDetails.website_url || undefined,
      phone: siteDetails.phone || undefined,
      email: siteDetails.email || undefined,
      primary_contact_info: {
        ...siteDetails.primary_contact_info,
        phone: newValue.trim() || undefined,
      },
      secondary_contact_info: siteDetails.secondary_contact_info || {},
    });
    if (response?.status === "success") {
      setSiteDetails({
        ...siteDetails,
        website_url: response?.data?.contact?.website_url,
        phone: response?.data?.contact?.phone,
        email: response?.data?.contact?.email,
        primary_contact_info: response?.data?.contact?.primary_contact_info,
        secondary_contact_info: response?.data?.contact?.secondary_contact_info,
      });
    }
  };

  // Add trial to site handler
  const handleAddTrialToSite = async (trial: any) => {
    try {
      // TODO: Implement API call to add trial to site
      console.log("Adding trial to site:", trial);

      // Example API call structure:
      // const response = await addTrialToSite({
      //   profileId: profileId,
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

  const tableButtons = [
    {
      icon: <PlusOutlined />,
      onClick: () => {},
      ariaLabel: "add-trial",
      title: "Add Trial",
      variant: "primary" as const,
    },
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

                  {/* Contact Information */}
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-col gap-2 mt-2">
                      <div className="flex flex-row justify-between">
                        <div className="flex w-1/3">
                          <div className="flex items-center gap-2 text-gray-700 mr-2">
                            <span className="w-[16px] h-[16px] flex justify-center items-center">
                              <MailOutlined className="text-sm text-[#4A5565]" />
                            </span>
                            <InlineEditField
                              value={siteDetails?.email || ""}
                              placeholder="Enter email address"
                              type="email"
                              maxLength={254}
                              onSave={handleSaveEmail}
                              label="Email"
                            />
                          </div>
                        </div>
                        <div className="flex w-1/3">
                          <div className="flex items-center gap-2 text-gray-700 mr-2">
                            <span className="w-[16px] h-[16px] flex justify-center items-center">
                              <GlobalOutlined className="text-sm text-[#4A5565]" />
                            </span>
                            <InlineEditField
                              value={siteDetails?.website_url || ""}
                              placeholder="Enter website URL"
                              type="url"
                              maxLength={512}
                              onSave={handleSaveWebsiteUrl}
                              label="Website"
                            />
                          </div>
                        </div>
                        <div className="flex w-1/3">
                          <div className="flex items-center gap-2 text-gray-700 mr-2">
                            <span className="w-[16px] h-[16px] flex justify-center items-center">
                              <PhoneOutlined className="text-sm text-[#4A5565]" />
                            </span>
                            <InlineEditField
                              value={siteDetails?.phone || ""}
                              placeholder="Enter phone number"
                              type="tel"
                              maxLength={50}
                              onSave={handleSavePhone}
                              label="Phone"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </MainCard>

                {/* Primary Contact */}
                <MainCard className="flex flex-col p-6 mt-4" border={true}>
                  <h2 className="text-base font-medium text-gray-800 pb-2">
                    Primary Contact
                  </h2>
                  <div className="flex flex-col gap-2 mt-2">
                    <div className="flex flex-row justify-between">
                      <div className="flex w-1/4">
                        <div className="flex items-center gap-2 text-gray-700 mr-2">
                          <span className="w-[16px] h-[16px] flex justify-center items-center">
                            <UserOutlined className="text-sm text-[#4A5565]" />
                          </span>
                          <InlineEditField
                            value={
                              siteDetails?.primary_contact_info?.name || ""
                            }
                            placeholder="Enter contact person name"
                            type="text"
                            maxLength={100}
                            onSave={handleSavePrimaryContactName}
                            label="Contact Person"
                          />
                        </div>
                      </div>
                      <div className="flex w-1/4">
                        <div className="flex items-center gap-2 text-gray-700 mr-2">
                          <span className="w-[16px] h-[16px] flex justify-center items-center">
                            <UserOutlined className="text-sm text-[#4A5565]" />
                          </span>
                          <InlineEditField
                            value={
                              siteDetails?.primary_contact_info?.role || ""
                            }
                            placeholder="Enter role"
                            type="text"
                            maxLength={100}
                            onSave={handleSavePrimaryContactRole}
                            label="Role"
                          />
                        </div>
                      </div>
                      <div className="flex w-1/4">
                        <div className="flex items-center gap-2 text-gray-700 mr-2">
                          <span className="w-[16px] h-[16px] flex justify-center items-center">
                            <MailOutlined className="text-sm text-[#4A5565]" />
                          </span>
                          <InlineEditField
                            value={
                              siteDetails?.primary_contact_info?.email || ""
                            }
                            placeholder="Enter email address"
                            type="email"
                            maxLength={254}
                            onSave={handleSavePrimaryContactEmail}
                            label="Email"
                          />
                        </div>
                      </div>
                      <div className="flex w-1/4">
                        <div className="flex items-center gap-2 text-gray-700 mr-2">
                          <span className="w-[16px] h-[16px] flex justify-center items-center">
                            <PhoneOutlined className="text-sm text-[#4A5565]" />
                          </span>
                          <InlineEditField
                            value={
                              siteDetails?.primary_contact_info?.phone || ""
                            }
                            placeholder="Enter phone number"
                            type="tel"
                            maxLength={50}
                            onSave={handleSavePrimaryContactPhone}
                            label="Phone"
                          />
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
        {/* <div
          className="w-[500px] my-4 relative mx-auto flex justify-center z-[50]"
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
          <Button title="Add Title" variant="primary" onClick={() => {}} />
        </div> */}

        <Table
          id={"manage-sites-clinical-trials-table"}
          columns={columns}
          data={data}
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

      <ContactInformationModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        onConfirm={handleUpdateContactInfo}
        currentData={{
          website_url: siteDetails?.website_url,
          phone: siteDetails?.phone,
          email: siteDetails?.email,
          primary_contact_info: siteDetails?.primary_contact_info,
        }}
        loading={modalLoading}
      />
    </div>
  );
}
