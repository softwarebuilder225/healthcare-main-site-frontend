"use client";
import React, { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  EditOutlined,
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
  GlobalOutlined,
  DeleteOutlined,
  EyeOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

import MainCard from "@/components/ui/MainCard";
import Spin from "@/components/ui/Spin";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { LoadingOutlined } from "@ant-design/icons";

import { EditSiteNameModal } from "../EditSiteNameModal";
import { EditSiteLocationModal } from "../EditSiteLocationModal";
import { EditSiteCoordsModal } from "../EditSiteCoordsModal";
import SiteInformationModal from "../SiteInformationModal";
import PrimaryContactModal from "../PrimaryContactModal";
import AddTeamMemberModal from "../AddTeamMemberModal";
import EditTeamMemberModal from "../EditTeamMemberModal";
import ViewTeamMemberModal from "../ViewTeamMemberModal";

import {
  getSiteDetailInfo,
  getSiteDetailTeamMembers,
} from "@/app/api/site/detail";
import {
  createSiteTeamMember,
  updateSiteTeamMember,
  deleteSiteTeamMember,
} from "@/app/api/manage-sites";
import {
  renameSitesImmediate,
  updateSiteLocationsImmediate,
  updateSiteCoordinatesImmediate,
} from "@/app/api/kitsa-admin/site-curation/index";
import { updateSiteContact } from "@/app/api/manage-sites/index";

import { FilterField } from "@/types";
import { Edit } from "lucide-react";

const isValidCoordinate = (value: any): boolean => {
  if (typeof value !== "number") return false;
  return !isNaN(value) && isFinite(value);
};
const isValidLatitude = (lat: number): boolean => {
  return isValidCoordinate(lat) && lat >= -90 && lat <= 90;
};
const isValidLongitude = (lng: number): boolean => {
  return isValidCoordinate(lng) && lng >= -180 && lng <= 180;
};

const SiteLocationMap: React.FC<{
  latitude?: number;
  longitude?: number;
  siteName?: string;
  onEdit?: () => void;
}> = ({ latitude, longitude, siteName, onEdit }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);

  const validLatitude = latitude && isValidLatitude(latitude) ? latitude : null;
  const validLongitude =
    longitude && isValidLongitude(longitude) ? longitude : null;

  useEffect(() => {
    if (!mapContainerRef.current || !validLatitude || !validLongitude) return;
    const accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!accessToken) {
      console.warn("Mapbox access token not found");
      return;
    }
    mapboxgl.accessToken = accessToken;

    try {
      mapRef.current = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [validLongitude, validLatitude],
        zoom: 12,
        attributionControl: false,
      });
      mapRef.current.addControl(new mapboxgl.NavigationControl(), "top-right");
      markerRef.current = new mapboxgl.Marker({ color: "#0E82FF", scale: 1.2 })
        .setLngLat([validLongitude, validLatitude])
        .addTo(mapRef.current);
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
      <div ref={mapContainerRef} className="w-full h-full" />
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

export default function InformationPage() {
  const { profileId } = useParams();

  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  const FILTERS_STORAGE_KEY = "manage-sites-clinical-trials-table";
  const defaultFilters: FilterField[] = [];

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

  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [siteDetails, setSiteDetails] = useState<any>(null);
  const [siteDetailLoading, setSiteDetailLoading] = useState(false);
  const [data, setData] = useState<any[]>([]);
  const [teamMembersLoading, setTeamMembersLoading] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isCoordinatesModalOpen, setIsCoordinatesModalOpen] = useState(false);
  const [isSiteInfoModalOpen, setIsSiteInfoModalOpen] = useState(false);
  const [isPrimaryContactModalOpen, setIsPrimaryContactModalOpen] =
    useState(false);
  const [isDeleteTeamMemberModalOpen, setIsDeleteTeamMemberModalOpen] =
    useState(false);
  const [teamMemberToDelete, setTeamMemberToDelete] = useState<any>(null);
  const [isAddTeamMemberModalOpen, setIsAddTeamMemberModalOpen] =
    useState(false);
  const [isEditTeamMemberModalOpen, setIsEditTeamMemberModalOpen] =
    useState(false);
  const [teamMemberToEdit, setTeamMemberToEdit] = useState<any>(null);
  const [isViewTeamMemberModalOpen, setIsViewTeamMemberModalOpen] =
    useState(false);
  const [teamMemberToView, setTeamMemberToView] = useState<any>(null);

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });
  const [search, setSearch] = useState("");

  useEffect(() => {
    const initialize = async () => {
      try {
        await Promise.all([fetchSiteDetails(), fetchSiteTeamMembers(false)]);
      } catch (err: any) {
        showErrorToast(err?.message || "Failed to fetch site details.");
      } finally {
        setIsInitialLoad(false);
      }
    };
    initialize();
  }, [profileId]);

  useEffect(() => {
    if (isInitialLoad) return;
    const fetchData = async () => {
      setTeamMembersLoading(true);
      await fetchSiteTeamMembers(false);
      setTeamMembersLoading(false);
    };
    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchSiteDetails = async () => {
    try {
      setSiteDetailLoading(true);
      const responseData = await getSiteDetailInfo({
        profile_id: String(profileId),
      });
      setSiteDetails(responseData.data);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch site details.");
    } finally {
      setSiteDetailLoading(false);
    }
  };

  const fetchSiteTeamMembers = async (isReset: boolean) => {
    try {
      setTeamMembersLoading(true);
      const responseData = await getSiteDetailTeamMembers({
        profile_id: String(profileId),
      });
      const { data } = responseData;
      setData(data?.members || []);
      setPagination((p) => ({
        ...p,
        total: data?.total_members || 0,
      }));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch site team members.");
    } finally {
      setTeamMembersLoading(false);
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setTeamMembersLoading(true);
    await fetchSiteTeamMembers(false);
    setTeamMembersLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setTeamMembersLoading(true);
    await fetchSiteTeamMembers(true);
    setTeamMembersLoading(false);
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
      const response = await renameSitesImmediate({
        site_renames: [
          { site_id: Number(siteDetails.site_id), new_name: newSiteName },
        ],
        reason: "Calling from Site Curation Edit Detail Page",
        user_id: activeOrganization?.user_id,
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully submitted site for rename"
        );
        // Immediately reflect the updated site name in UI
        setSiteDetails((prev: any) => {
          if (!prev) return prev;
          const updatedLocations = Array.isArray(prev.locations)
            ? [...prev.locations]
            : [];
          if (updatedLocations[0]) {
            updatedLocations[0] = {
              ...updatedLocations[0],
              name: newSiteName,
            };
          }
          return {
            ...prev,
            locations: updatedLocations,
          };
        });
        setIsRenameModalOpen(false);
      }
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to submit sites for rename");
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
      const response = await updateSiteLocationsImmediate({
        site_locations: [
          {
            site_id: Number(siteDetails.site_id),
            address: addressLine1,
            address2: addressLine2,
            city,
            state,
            zip: zipCode,
            country,
            latitude,
            longitude,
            coordinate_source: "geocoded",
          },
        ],
        reason: "Calling from Site Curation Edit Detail Page",
        user_id: activeOrganization?.user_id,
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Successfully submitted site for location update"
        );
        // Immediately reflect the updated location and coordinates in UI
        setSiteDetails((prev: any) => {
          if (!prev) return prev;
          const updatedLocations = Array.isArray(prev.locations)
            ? [...prev.locations]
            : [];
          if (updatedLocations[0]) {
            updatedLocations[0] = {
              ...updatedLocations[0],
              address: addressLine1,
              address2: addressLine2,
              city,
              state,
              zip: zipCode,
              country,
              latitude,
              longitude,
            };
          }
          return {
            ...prev,
            locations: updatedLocations,
          };
        });
        setIsLocationModalOpen(false);
      }
    } catch (err: any) {
      showErrorToast(
        err?.message || "Failed to submit sites for location update"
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
      const response = await updateSiteCoordinatesImmediate({
        site_coordinates: [
          {
            site_id: Number(siteDetails.site_id),
            latitude: parseFloat(latitude),
            longitude: parseFloat(longitude),
            coordinate_source: "manual",
          },
        ],
        reason: "Calling from Site Curation Edit Detail Page",
        user_id: activeOrganization?.user_id,
      });
      if (response?.status === "success") {
        showSuccessToast(
          response?.message ||
            "Successfully submitted site for coordinates update"
        );
        // Immediately reflect the updated coordinates in UI
        setSiteDetails((prev: any) => {
          if (!prev) return prev;
          const updatedLocations = Array.isArray(prev.locations)
            ? [...prev.locations]
            : [];
          if (updatedLocations[0]) {
            updatedLocations[0] = {
              ...updatedLocations[0],
              latitude: parseFloat(latitude),
              longitude: parseFloat(longitude),
            };
          }
          return {
            ...prev,
            locations: updatedLocations,
          };
        });
        setIsCoordinatesModalOpen(false);
      }
    } catch (err: any) {
      showErrorToast(
        err?.message || "Failed to submit sites for coordinates update"
      );
    } finally {
      setModalLoading(false);
    }
  };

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
      const response = await updateSiteContact(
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
      showErrorToast(error?.message || "Failed to update site information.");
    } finally {
      setModalLoading(false);
    }
  };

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
      const response = await updateSiteContact(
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
      showErrorToast(error?.message || "Failed to update primary contact.");
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteTeamMember = (teamMember: any) => {
    setTeamMemberToDelete(teamMember);
    setIsDeleteTeamMemberModalOpen(true);
  };

  const handleConfirmDeleteTeamMember = async () => {
    if (!teamMemberToDelete) return;
    setModalLoading(true);
    try {
      const response = await deleteSiteTeamMember(teamMemberToDelete.id);
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Team member deleted successfully"
        );
        setIsDeleteTeamMemberModalOpen(false);
        setData((prev) =>
          prev.filter((member) => member.id !== teamMemberToDelete.id)
        );
        setTeamMemberToDelete(null);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to delete team member");
    } finally {
      setModalLoading(false);
    }
  };

  const handleAddTeamMember = async (data: any) => {
    setModalLoading(true);
    try {
      const response = await createSiteTeamMember(data);
      if (response?.status === "success") {
        showSuccessToast(response?.message || "Team member added successfully");
        setIsAddTeamMemberModalOpen(false);
        // Refresh the team members list
        await fetchSiteTeamMembers(false);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to add team member");
    } finally {
      setModalLoading(false);
    }
  };

  const handleEditTeamMember = (teamMember: any) => {
    setTeamMemberToEdit(teamMember);
    setIsEditTeamMemberModalOpen(true);
  };

  const handleViewTeamMember = (teamMember: any) => {
    setTeamMemberToView(teamMember);
    setIsViewTeamMemberModalOpen(true);
  };

  const handleUpdateTeamMember = async (data: any) => {
    if (!teamMemberToEdit) return;
    setModalLoading(true);
    try {
      const response = await updateSiteTeamMember(teamMemberToEdit.id, data);
      if (response?.status === "success") {
        showSuccessToast(
          response?.message || "Team member updated successfully"
        );
        setIsEditTeamMemberModalOpen(false);
        setTeamMemberToEdit(null);
        // Refresh the team members list
        await fetchSiteTeamMembers(false);
      }
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update team member");
    } finally {
      setModalLoading(false);
    }
  };

  const columns = [
    {
      label: "Display Name",
      accessor: "display_name",
      sortable: true,
    },
    { label: "Role", accessor: "role", sortable: true },
    { label: "Email", accessor: "email", sortable: true },
    { label: "Phone", accessor: "phone", sortable: true },
    { label: "URL for CV", accessor: "cv_url", sortable: true },
    {
      label: "Actions",
      accessor: "action",
      renderCell: (row: any) => (
        <ActionCell
          buttons={[
            {
              icon: (
                <EyeOutlined style={{ fontSize: "16px", color: "#1890ff" }} />
              ),
              onClick: () => handleViewTeamMember(row),
              ariaLabel: "view-team-member",
              title: "View Team Member",
            },
            {
              icon: <EditOutlined className="text-blue-500" />,
              onClick: () => handleEditTeamMember(row),
              ariaLabel: "edit-team-member",
              title: "Edit Team Member",
            },
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => handleDeleteTeamMember(row),
              ariaLabel: "delete-team-member",
              title: "Delete Team Member",
            },
          ]}
        />
      ),
    },
  ];

  const tableButtons = [
    {
      icon: <PlusOutlined />,
      onClick: () => setIsAddTeamMemberModalOpen(true),
      ariaLabel: "add-team-member",
      title: "Add Team Member",
      variant: "primary" as const,
    },
  ];

  return (
    <div className="w-full">
      {siteDetailLoading && (
        <div className="w-full flex justify-center py-10">
          <Spin size="large" />
        </div>
      )}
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
                          <span className="text-xs text-[#3E3E3E]">Email</span>
                          <span className="text-xs text-[#101828] break-all">
                            {siteDetails?.primary_contact_info?.email || "N/A"}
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
                          <span className="text-xs text-[#3E3E3E]">Phone</span>
                          <span className="text-xs text-[#101828] break-all">
                            {siteDetails?.primary_contact_info?.phone || "N/A"}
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

      <Table
        id={"manage-sites-clinical-trials-table"}
        columns={columns}
        data={data}
        loading={teamMembersLoading}
        searchValue={search}
        onSearch={setSearch}
        pagination={pagination}
        buttons={tableButtons}
        filters={filters}
        onFilterChange={handleFilterChange}
        onApplyFilters={handleApplyFilters}
        onResetFilters={handleResetFilters}
        onRemoveFilter={handleRemoveFilter}
      />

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
        isOpen={isDeleteTeamMemberModalOpen}
        onClose={() => {
          setIsDeleteTeamMemberModalOpen(false);
          setTeamMemberToDelete(null);
        }}
        onConfirm={handleConfirmDeleteTeamMember}
        title="Delete Team Member"
        description={`Are you sure you want to delete ${
          teamMemberToDelete?.display_name || "this team member"
        }? This action cannot be undone.`}
        confirmText="Delete"
        loading={modalLoading}
        confirmLoadingStartIcon={<LoadingOutlined />}
      />

      <AddTeamMemberModal
        isOpen={isAddTeamMemberModalOpen}
        onClose={() => setIsAddTeamMemberModalOpen(false)}
        onSuccess={handleAddTeamMember}
        profileId={String(profileId)}
        loading={modalLoading}
      />

      <EditTeamMemberModal
        isOpen={isEditTeamMemberModalOpen}
        onClose={() => {
          setIsEditTeamMemberModalOpen(false);
          setTeamMemberToEdit(null);
        }}
        onSuccess={handleUpdateTeamMember}
        teamMember={teamMemberToEdit}
        loading={modalLoading}
      />

      <ViewTeamMemberModal
        isOpen={isViewTeamMemberModalOpen}
        onClose={() => {
          setIsViewTeamMemberModalOpen(false);
          setTeamMemberToView(null);
        }}
        teamMember={teamMemberToView}
      />
    </div>
  );
}
