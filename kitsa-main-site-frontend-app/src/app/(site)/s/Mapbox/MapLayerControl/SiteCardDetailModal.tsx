"use client";

import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ModalState } from "@/types/sites/site-finder";
import ChipItems from "@/components/ui/ChipItems";
import { getSiteDetails } from "@/app/api/site/detail";
import { SiteCardDetailModalProps } from "@/types/sites/details";
import { HeaderItem } from "@/types/header-menu";
import { Icon } from "@iconify/react";
import { updateSavedSite } from "@/app/api/user/saved-sites";
import Card from "@/components/ui/site-finder/Card";
import StatisticsCard from "@/components/ui/site-finder/StatisticsCard";
import StatusBadge from "@/components/ui/site-finder/Badge";
import TrialCard from "@/components/ui/site-finder/TrialCard";
import SiteDetailsTab from "@/components/ui/site-finder/Tab";
import DebouncedInput from "@/components/ui/DebouncedInput";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import {
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
  GlobalOutlined,
} from "@ant-design/icons";
import Button from "@/components/ui/Button";

// Map imports
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

// Message types
type MessageType = "success" | "error" | "info" | "warning" | "";

// Constants
const HEADER_TABS: HeaderItem[] = [
  {
    label: "Site Details",
    href: "#site-details",
    id: "site-details",
    path: "#site-details",
  },
  { label: "Trials", href: "#trials", id: "trials", path: "#trials" },
];

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];
const DEFAULT_PAGE_SIZE = 5;

const INITIAL_MODAL_STATE: ModalState = {
  isLoading: false,
  error: null,
  apiResponse: null,
  siteId: null,
  isFavorite: false,
  currentTrialPage: 0,
  trialPageSize: DEFAULT_PAGE_SIZE,
};

// Custom message manager
const createMessageManager = () => {
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<MessageType>("");

  const showMessage = useCallback((type: MessageType, msg: string) => {
    setMessage(msg);
    setMessageType(type);

    // Auto-clear message after 5 seconds
    setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 5000);
  }, []);

  const clearMessage = useCallback(() => {
    setMessage("");
    setMessageType("");
  }, []);

  const showSuccess = useCallback(
    (msg: string) => {
      showMessage("success", msg);
    },
    [showMessage]
  );

  const showError = useCallback(
    (msg: string) => {
      showMessage("error", msg);
    },
    [showMessage]
  );

  const showInfo = useCallback(
    (msg: string) => {
      showMessage("info", msg);
    },
    [showMessage]
  );

  const showWarning = useCallback(
    (msg: string) => {
      showMessage("warning", msg);
    },
    [showMessage]
  );

  return {
    message,
    messageType,
    showSuccess,
    showError,
    showInfo,
    showWarning,
    clearMessage,
  };
};

// Utility functions
const createModalStateManager = () => {
  const [state, setState] = useState<ModalState>(INITIAL_MODAL_STATE);

  const updateState = useCallback((updates: Partial<ModalState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const resetState = useCallback(() => {
    setState(INITIAL_MODAL_STATE);
  }, []);

  return { state, updateState, resetState };
};

const createFavoriteManager = () => {
  const getFavoriteStatus = (siteId: number): boolean => {
    try {
      const cached = localStorage.getItem("client-favorites-cache");
      if (cached) {
        const favorites = JSON.parse(cached);
        return !!favorites[siteId];
      }
    } catch (e) {
      console.warn("Error checking favorite status:", e);
    }
    return false;
  };

  const updateFavoriteCache = (siteId: number, isFavorite: boolean) => {
    try {
      const cached = localStorage.getItem("client-favorites-cache") || "{}";
      const favorites = JSON.parse(cached);
      favorites[String(siteId)] = isFavorite;
      localStorage.setItem("client-favorites-cache", JSON.stringify(favorites));

      const event = new CustomEvent("favorite-status-changed", {
        detail: { siteId, isFavorite },
      });
      window.dispatchEvent(event);
    } catch (e) {
      console.warn("Error updating favorites cache:", e);
    }
  };

  return { getFavoriteStatus, updateFavoriteCache };
};

const createDateFormatter = () => {
  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "short",
      day: "numeric",
    };
    return date.toLocaleDateString("en-US", options);
  };

  return { formatDate };
};

const createUrlManager = (
  showSuccess: (message: string) => void,
  showError: (message: string) => void
) => {
  const createShareUrl = (facilityId: string | number) => {
    return `${window.location.origin}/s/${facilityId}`;
  };

  const handleShare = async (facilityId: string | number) => {
    if (!facilityId) return;

    const shareUrl = createShareUrl(facilityId);

    try {
      await navigator.clipboard.writeText(shareUrl);
      showSuccessToast("Link copied to clipboard");
    } catch {
      showErrorToast("Failed to copy link");
    }
  };

  return { handleShare };
};

// UI Components
const LoadingSpinner: React.FC = () => (
  <div className="flex-1 flex items-center justify-center p-10 h-full">
    <div className="flex flex-col items-center">
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 text-gray-600 font-medium">Loading site details...</p>
    </div>
  </div>
);

const ErrorDisplay: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="flex-1 flex items-center justify-center p-10 h-full">
    <div className="text-center p-8 max-w-md">
      <h3 className="text-lg font-medium text-secondary-800 mb-2">
        Site Details Not Available
      </h3>
      <div className="flex justify-center gap-3 mt-8">
        <button
          onClick={onClose}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
        >
          Close
        </button>
      </div>
    </div>
  </div>
);

// Simple Map Component for Site Location
const SiteLocationMap: React.FC<{
  latitude?: number;
  longitude?: number;
  siteName?: string;
}> = ({ latitude, longitude, siteName }) => {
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
      <div className="w-full h-[250px] bg-gray-100 rounded-lg flex items-center justify-center">
        <p className="text-gray-500 text-sm">Location not available</p>
      </div>
    );
  }

  return (
    <div className="w-full h-[250px] rounded-lg overflow-hidden border border-gray-200">
      <div ref={mapContainerRef} className="w-full h-full" />
    </div>
  );
};

const PaginationButton: React.FC<{
  onClick: () => void;
  disabled: boolean;
  children: React.ReactNode;
  className?: string;
}> = ({ onClick, disabled, children, className = "" }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`relative inline-flex items-center px-3 py-2 text-sm font-medium ${
      disabled
        ? "text-gray-300 cursor-not-allowed"
        : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
    } ${className}`}
  >
    {children}
  </button>
);

const StatisticsSection: React.FC<{ statistics: any }> = ({ statistics }) => {
  const statItems = [
    {
      key: "recruitment_status",
      label: "Recruitment Status",
      value: statistics.recruitment_status,
      type: "status",
    },
    {
      key: "active_trials_count",
      label: "Active Trials",
      value: statistics.active_trials_count,
      colorClass: "text-[#101828]",
      iconName: "tabler:circle-check",
    },
    {
      key: "recruiting_trials_count",
      label: "Recruiting Trials",
      value: statistics.recruiting_trials_count,
      colorClass: "text-[#101828]",
      iconName: "tabler:circle-check",
    },
    {
      key: "completed_trials_count",
      label: "Completed Trials",
      value: statistics.completed_trials_count,
      colorClass: "text-[#101828]",
      iconName: "tabler:circle-check",
    },
    {
      key: "total_trials_count",
      label: "Total Trials",
      value: statistics.total_trials_count,
      colorClass: "text-[#101828]",
      iconName: "tabler:circle-check",
    },
    {
      key: "unique_sponsors_count",
      label: "Unique Sponsors",
      value: statistics.unique_sponsors_count,
      colorClass: "text-[#101828]",
      iconName: "tabler:wave-saw-tool",
    },
    {
      key: "unique_conditions_count",
      label: "Therapeutic Areas",
      value: statistics.unique_conditions_count,
      colorClass: "text-[#101828]",
      iconName: "tabler:arrow-guide-filled",
    },
    {
      key: "total_patients",
      label: "Total Patients",
      value: statistics.total_patients,
      colorClass: "text-[#101828]",
      iconName: "tabler:circle-check",
    },
    {
      key: "total_enrolled_patients",
      label: "Enrolled Patients",
      value: statistics.total_enrolled_patients,
      colorClass: "text-[#101828]",
      iconName: "tabler:circle-check",
    },
    {
      key: "avg_enrollment_rate",
      label: "Avg. Enrollment Rate",
      value: statistics.avg_enrollment_rate,
      colorClass: "text-[#101828]",
      suffix: "%",
      iconName: "tabler:circle-check",
    },
    {
      key: "avg_retention_rate",
      label: "Avg. Retention Rate",
      value: statistics.avg_retention_rate,
      colorClass: "text-[#101828]",
      suffix: "%",
      iconName: "tabler:circle-check",
    },
  ];

  const validStats = statItems.filter((item) => {
    const value = item.value;
    return (
      value !== undefined &&
      value !== null &&
      value !== "Unknown" &&
      value !== "None" &&
      (typeof value === "number" ? value > 0 : value.toString().trim() !== "")
    );
  });

  if (validStats.length === 0) return null;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-2">
        {validStats.map((item) => {
          if (item.type === "status") {
            return (
              <div
                key={item.key}
                className="bg-gray-50 p-3 rounded-md border border-gray-200"
              >
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                  {item.label}
                </p>
                <p className="text-base font-medium">
                  <StatusBadge status={item.value} />
                </p>
              </div>
            );
          }

          const displayValue = `${item.value}${item.suffix || ""}`;
          return (
            <StatisticsCard
              key={item.key}
              label={item.label}
              value={displayValue}
              colorClass={item.colorClass || "text-[#101828]"}
              iconName={item.iconName || "tabler:circle-check"}
            />
          );
        })}
      </div>
    </>
  );
};

const PaginationControls: React.FC<{
  currentPage: number;
  totalPages: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}> = ({
  currentPage,
  totalPages,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}) => {
  const getVisiblePages = () => {
    if (totalPages <= 3) {
      return Array.from({ length: totalPages }, (_, i) => i);
    }

    if (currentPage < 2) return [0, 1, 2];
    if (currentPage > totalPages - 2)
      return [totalPages - 3, totalPages - 2, totalPages - 1];
    return [currentPage - 1, currentPage, currentPage + 1];
  };

  return (
    <div className="flex flex-col items-center mt-4 mb-6">
      <div className="flex items-center">
        {total > 0 && (
          <div className="flex items-center text-sm text-gray-600 mr-4">
            <span>Show</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="mx-2 p-1 border rounded"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
            <span>per page</span>
          </div>
        )}

        <div className="inline-flex items-center rounded-md shadow-sm bg-white">
          <PaginationButton
            onClick={() => onPageChange(0)}
            disabled={currentPage === 0}
            className="rounded-l-md"
          >
            <span className="sr-only">First</span>
            <Icon icon="tabler:chevrons-left" width="20" height="20" />
          </PaginationButton>

          <PaginationButton
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 0}
          >
            <span className="sr-only">Previous</span>
            <Icon icon="tabler:chevron-left" width="20" height="20" />
          </PaginationButton>

          {getVisiblePages().map((pageNum) => (
            <button
              key={pageNum}
              onClick={() => onPageChange(pageNum)}
              className={`relative inline-flex items-center px-4 py-2 text-sm font-medium ${
                currentPage === pageNum
                  ? "bg-brand text-white z-10"
                  : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
              }`}
            >
              {pageNum + 1}
            </button>
          ))}

          <PaginationButton
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages - 1}
          >
            <span className="sr-only">Next</span>
            <Icon icon="tabler:chevron-right" width="20" height="20" />
          </PaginationButton>

          <PaginationButton
            onClick={() => onPageChange(totalPages - 1)}
            disabled={currentPage === totalPages - 1}
            className="rounded-r-md"
          >
            <span className="sr-only">Last</span>
            <Icon icon="tabler:chevrons-right" width="20" height="20" />
          </PaginationButton>
        </div>
      </div>
    </div>
  );
};

// Main Component
const SiteCardDetailModal: React.FC<SiteCardDetailModalProps> = ({
  isOpen,
  onClose,
  facilityId,
  facilityName,
}) => {
  const router = useRouter();

  const [isVerified, setIsVerified] = useState(false);

  const { state, updateState, resetState } = createModalStateManager();
  const { message, messageType, showSuccess, showError, clearMessage } =
    createMessageManager();

  const [searchValue, setSearchValue] = useState("");

  const favoriteManager = useMemo(() => createFavoriteManager(), []);
  const { formatDate } = useMemo(() => createDateFormatter(), []);
  const { handleShare } = useMemo(
    () => createUrlManager(showSuccess, showError),
    [showSuccess, showError]
  );

  const contentContainerRef = useRef<HTMLDivElement>(null);

  const [activeHeaderItem, setActiveHeaderItem] = useState<string | undefined>(
    "site-details"
  );

  // Data fetching
  const fetchSiteDetails = useCallback(
    async (profileId: string | number, page: number, pageSize: number) => {
      if (!profileId) {
        updateState({
          error: "Missing Profile ID required to fetch site details",
        });
        return;
      }

      updateState({ isLoading: true, error: null });

      try {
        const token = localStorage.getItem("auth-token");
        const headers: HeadersInit = { "Content-Type": "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const response = await getSiteDetails({
          profile_id: String(profileId),
          trials_page: page,
          trials_limit: pageSize,
        });

        if (response.status !== "success") {
          throw new Error(response?.message || "Failed to get site details");
        }

        updateState({
          apiResponse: response.data,
          siteId: response.data.site_id,
          currentTrialPage: response.data.clinical_trials_page ?? page,
        });
        setIsVerified(response.data?.is_verified || false);
      } catch (err) {
        console.error("Error fetching site details:", err);
        const errorMessage =
          err instanceof Error ? err.message : "An unknown error occurred";
        updateState({ error: errorMessage });
        showError("Failed to load site details. Please try again.");
      } finally {
        updateState({ isLoading: false });
      }
    },
    [updateState, showError]
  );

  // Event handlers
  const handleTrialPageChange = useCallback(
    (newPage: number) => {
      if (!state.apiResponse || !facilityId) return;

      if (newPage >= 0 && newPage < state.apiResponse.clinical_trials_pages) {
        updateState({ currentTrialPage: newPage });
        fetchSiteDetails(facilityId, newPage, state.trialPageSize);

        setTimeout(() => {
          document
            .getElementById("trials")
            ?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
    },
    [
      state.apiResponse,
      facilityId,
      fetchSiteDetails,
      updateState,
      state.trialPageSize,
    ]
  );

  const handlePageSizeChange = useCallback(
    (newSize: number) => {
      updateState({ trialPageSize: newSize, currentTrialPage: 0 });
      if (facilityId) {
        fetchSiteDetails(facilityId, 0, newSize);
      }
    },
    [facilityId, fetchSiteDetails, updateState]
  );

  const toggleFavorite = useCallback(async () => {
    if (!state.siteId) return;

    try {
      const user = localStorage.getItem("user-data");
      const token = localStorage.getItem("auth-token");

      if (!token) {
        showError("You need to be logged in to save sites");
        return;
      }

      const response = await updateSavedSite({
        user_id: user ? parseInt(JSON.parse(user).id) || 0 : 0,
        site_id: state.siteId,
      });

      if (response.status !== "success") {
        throw new Error(
          response?.message || "Failed to update favorite status"
        );
      }

      const newFavoriteState = !state.isFavorite;
      updateState({ isFavorite: newFavoriteState });
      favoriteManager.updateFavoriteCache(state.siteId, newFavoriteState);

      showSuccess(
        state.isFavorite
          ? "Site removed from saved sites"
          : "Site added to saved sites"
      );
    } catch (error) {
      console.error("Error toggling favorite:", error);
      showError(
        String(error) || "An error occurred while updating saved sites"
      );
    }
  }, [
    state.siteId,
    state.isFavorite,
    updateState,
    favoriteManager,
    showSuccess,
    showError,
  ]);

  const onHeaderItemClick = useCallback((id?: string) => {
    setActiveHeaderItem(id);

    // Scroll to the corresponding section
    if (id) {
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
    }
  }, []);

  // Effects
  useEffect(() => {
    if (!isOpen) {
      resetState();
      clearMessage();
      return;
    }

    if (facilityId) {
      fetchSiteDetails(facilityId, 0, DEFAULT_PAGE_SIZE);
    }
  }, [isOpen, facilityId, fetchSiteDetails, resetState, clearMessage]);

  useEffect(() => {
    if (state.siteId) {
      const isFavorite = favoriteManager.getFavoriteStatus(state.siteId);
      if (isFavorite !== state.isFavorite) {
        updateState({ isFavorite });
      }
    }
  }, [state.siteId, state.isFavorite, favoriteManager, updateState]);

  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscKey);
    document.body.style.overflow = isOpen ? "hidden" : "";

    return () => {
      window.removeEventListener("keydown", handleEscKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  // Memoized data
  const formattedConditions = useMemo(() => {
    return (
      state.apiResponse?.all_conditions?.map(
        (condition: any) =>
          `${condition.condition_name} (${condition.trial_count})`
      ) || []
    );
  }, [state.apiResponse?.all_conditions]);

  const formattedSponsors = useMemo(() => {
    return (
      state.apiResponse?.all_sponsors?.map(
        (sponsor: any) => `${sponsor.sponser_name} (${sponsor.trial_count})`
      ) || []
    );
  }, [state.apiResponse?.all_sponsors]);

  const handleSearch = (value: string) => {
    console.log(value);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center w-full h-full overflow-hidden bg-black bg-opacity-40 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex flex-col w-11/12 max-w-6xl h-full min-h-[90vh] overflow-hidden bg-white rounded-[16px] shadow-lg animate-slideIn">
        {state.isLoading ? (
          <LoadingSpinner />
        ) : state.error ? (
          <ErrorDisplay onClose={onClose} />
        ) : (
          <>
            {/* Modal Header */}
            <div className="sticky top-0 z-50 flex flex-col items-center justify-between p-3 pb-0 gap-2 bg-white border-b border-gray-200 shadow-sm">
              <div className=" flex-row flex w-full items-center justify-between bg-white">
                <div className="flex-none min-w-12 md:min-w-16">
                  <button
                    className="flex gap-1 md:gap-2 px-3 py-2 text-sm border-none cursor-pointer"
                    onClick={onClose}
                  >
                    <Icon
                      icon="tabler:arrow-left"
                      width="24"
                      height="24"
                      className="text-[#3E3E3E]"
                      style={{ strokeWidth: 1.5 }}
                    />
                    <span className="text-[#3E3E3E] text-base hidden md:inline">
                      Go back
                    </span>
                  </button>
                </div>

                <div className="flex-none min-w-32">
                  <div className="flex justify-end">
                    <button
                      onClick={toggleFavorite}
                      className="flex items-center gap-1 px-2.5 py-1.5 text-sm bg-transparent border-none cursor-pointer transition-all duration-200"
                    >
                      <Icon
                        icon={
                          state.isFavorite
                            ? "tabler:heart-filled"
                            : "tabler:heart"
                        }
                        width="24"
                        height="24"
                        color={state.isFavorite ? "#0E82FF" : "#A0A0A0"}
                      />
                    </button>
                    <button
                      onClick={() => {
                        facilityId && handleShare(facilityId);
                      }}
                      className="flex items-center gap-1 px-2.5 py-1.5 text-sm bg-transparent border-none cursor-pointer transition-all duration-200 text-[#A0A0A0]"
                    >
                      <Icon
                        icon="tabler:share"
                        width="24"
                        height="24"
                        className="text-[#A0A0A0]"
                      />
                    </button>
                    <button className="flex items-center gap-1 px-2.5 py-1.5 text-sm bg-transparent border-none cursor-pointer transition-all duration-200">
                      <Icon
                        icon="tabler:dots"
                        width="24"
                        height="24"
                        className="text-[#A0A0A0]"
                      />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex-1 flex justify-center">
                <div className="flex justify-center">
                  {HEADER_TABS.map((item, index) => (
                    <SiteDetailsTab
                      key={index}
                      item={item}
                      onClick={onHeaderItemClick}
                      isActive={
                        !!activeHeaderItem && activeHeaderItem === item?.id
                      }
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <div
                className="overflow-y-auto flex-1 h-full"
                ref={contentContainerRef}
              >
                {/* Site Details Section */}
                <div className="p-5" id="site-details">
                  <div className="flex flex-col sm:flex-row gap-6 px-2 mb-6">
                    <div className="w-full sm:w-[45%] min-h-[250px]">
                      <SiteLocationMap
                        latitude={state.apiResponse?.locations?.[0]?.latitude}
                        longitude={state.apiResponse?.locations?.[0]?.longitude}
                        siteName={state.apiResponse?.locations?.[0]?.name}
                      />
                    </div>
                    <div className="w-full sm:w-[55%] flex flex-col justify-between">
                      <div className="flex flex-col items-start gap-1 mb-4">
                        <p className="text-xl font-semibold text-[#133882] text-left">
                          {state.apiResponse?.locations?.[0]?.name ||
                            state.apiResponse?.profile_id ||
                            "Unknown Site"}
                        </p>
                        <p className="text-[#3E3E3E] text-left text-sm md:text-center">
                          {state.apiResponse?.locations?.[0]?.address || ""}{" "}
                          {[
                            state.apiResponse?.locations?.[0]?.city,
                            state.apiResponse?.locations?.[0]?.state,
                            state.apiResponse?.locations?.[0]?.zip,
                          ]
                            .filter(Boolean)
                            .join(", ")}{" "}
                          {state.apiResponse?.locations?.[0]?.country || ""}
                        </p>
                      </div>
                      {isVerified ? (
                        <div className="flex flex-col gap-2">
                          <div className="flex">
                            <Image
                              src="/images/Sites/verified_badge.svg"
                              alt="Verified"
                              width={73}
                              height={73}
                            />
                          </div>
                          <div className="flex flex-col">
                            <h2 className="text-base font-semibold text-[#133882] border-[#DDDDDD] border-b pb-2">
                              Primary contact
                            </h2>
                            <div className="flex flex-col gap-2 mt-2">
                              <div className="flex flex-row justify-between">
                                <div className="flex w-1/2">
                                  <div className="flex items-center gap-3 text-gray-700">
                                    <span className="w-[16px] h-[16px] flex justify-center items-center">
                                      <UserOutlined className="text-sm text-[#4A5565]" />
                                    </span>
                                    <div className="flex flex-col min-w-0 flex-1">
                                      <span className="text-xs text-[#3E3E3E]">
                                        Contact Person
                                      </span>
                                      <span className="text-xs text-[#101828] break-all">
                                        {state.apiResponse?.contact_person ||
                                          ""}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex w-1/2">
                                  <div className="flex items-center gap-3 text-gray-700">
                                    <span className="w-[16px] h-[16px] flex justify-center items-center">
                                      <MailOutlined className="text-sm text-[#4A5565]" />
                                    </span>
                                    <div className="flex flex-col min-w-0 flex-1">
                                      <span className="text-xs text-[#3E3E3E]">
                                        Email
                                      </span>
                                      <span className="text-xs text-[#101828] break-all">
                                        {state.apiResponse?.email || ""}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="flex flex-row justify-between">
                                <div className="flex w-1/2">
                                  <div className="flex items-center gap-3">
                                    <span className="w-[16px] h-[16px] flex justify-center items-center">
                                      <PhoneOutlined className="text-sm text-[#4A5565]" />
                                    </span>
                                    <div className="flex flex-col min-w-0 flex-1">
                                      <span className="text-xs text-[#3E3E3E]">
                                        Phone
                                      </span>
                                      <span className="text-xs text-[#101828] break-all">
                                        {state.apiResponse?.phone || ""}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex w-1/2">
                                  <div className="flex items-center gap-3 text-gray-700">
                                    <span className="w-[16px] h-[16px] flex justify-center items-center">
                                      <GlobalOutlined className="text-sm text-[#4A5565]" />
                                    </span>
                                    <div className="flex flex-col min-w-0 flex-1">
                                      <span className="text-xs text-[#3E3E3E]">
                                        Website
                                      </span>
                                      <span className="text-xs text-[#101828] break-all">
                                        {state.apiResponse?.website || ""}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col md:flex-row gap-2 justify-between bg-[#F9FAFC] border border-[#DDDDDD] rounded-[16px] p-4">
                          <div className="flex flex-col">
                            <p className="text-sm text-[#133882] font-semibold">
                              Claim This Site
                            </p>
                            <p className="text-xs text-[#3E3E3E]">
                              Are you the site administrator? Claim this site to
                              update information.
                            </p>
                          </div>
                          <div className="flex flex-row gap-2 items-center">
                            <Button
                              title="Claim Ownership"
                              variant="secondary"
                              className="font-normal whitespace-nowrap"
                              onClick={() => {
                                router.push(`/claim/s/${facilityId}`);
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <h2 className="text-xl font-semibold text-[#133882] mb-2 pb-2 px-2.5">
                    Site Details
                  </h2>

                  {/* Statistics */}
                  {state.apiResponse?.statistics &&
                    Object.keys(state.apiResponse.statistics).length > 0 && (
                      <StatisticsSection
                        statistics={state.apiResponse.statistics}
                      />
                    )}

                  <div className="grid grid-cols-1 px-2">
                    {/* Conditions */}
                    {formattedConditions.length > 0 && (
                      <Card
                        className="mt-4"
                        title="Conditions"
                        icon="/images/Sites/conditions.svg"
                      >
                        <div className="flex flex-wrap gap-2">
                          <ChipItems items={formattedConditions} size="small" />
                        </div>
                      </Card>
                    )}

                    {/* Sponsors */}
                    {formattedSponsors.length > 0 && (
                      <Card
                        className="mt-4"
                        title="Sponsors"
                        icon="/images/Sites/sponsors.svg"
                      >
                        <div className="flex flex-wrap gap-2">
                          <ChipItems items={formattedSponsors} size="small" />
                        </div>
                      </Card>
                    )}
                  </div>
                </div>

                {/* Trials Section */}
                {state.apiResponse?.clinical_trials?.length > 0 && (
                  <div className="p-5 mb-8" id="trials">
                    <h2 className="text-xl font-semibold text-[#133882] mb-2 pb-2 border-gray-200 px-2">
                      Trials
                    </h2>
                    <div className="flex justify-between items-center mb-2 px-2">
                      <h3 className="text-[#133882] font-semibold text-base">
                        Clinical Trials
                      </h3>
                      <div className="flex flex-row gap-2">
                        <DebouncedInput
                          value={searchValue || ""}
                          onChange={(value) => handleSearch(value)}
                          placeholder={"Search"}
                          className="h-[40px] rounded-[48px]"
                        />
                        {state.apiResponse.clinical_trials_total > 0 && (
                          <div className="text-sm text-[#3E3E3E] flex items-center">
                            Showing{" "}
                            {state.apiResponse.clinical_trials?.length || 0} of{" "}
                            {state.apiResponse.clinical_trials_total}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-4 px-2.5">
                      {state.apiResponse.clinical_trials.map(
                        (trial: any, index: number) => (
                          <TrialCard
                            key={index}
                            trial={trial}
                            formatDate={formatDate}
                          />
                        )
                      )}
                    </div>

                    {/* Pagination */}
                    {state.apiResponse.clinical_trials_pages > 0 && (
                      <PaginationControls
                        currentPage={state.currentTrialPage}
                        totalPages={state.apiResponse.clinical_trials_pages}
                        pageSize={state.trialPageSize}
                        total={state.apiResponse.clinical_trials_total}
                        onPageChange={handleTrialPageChange}
                        onPageSizeChange={handlePageSizeChange}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SiteCardDetailModal;
