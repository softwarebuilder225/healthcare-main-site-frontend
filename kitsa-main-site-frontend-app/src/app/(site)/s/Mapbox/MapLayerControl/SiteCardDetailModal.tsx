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

import { useAuth } from "@/components/contexts/AuthContext";
import { ModalState } from "@/types/sites/site-finder";
import ChipItems from "@/components/ui/ChipItems";
import {
  getSiteDetailInfo,
  getSiteDetailTrials,
  getSiteDetailQA,
  listSitePhotos,
} from "@/app/api/site/detail";
import { SiteCardDetailModalProps } from "@/types/sites/details";
import { HeaderItem } from "@/types/header-menu";
import { Icon } from "@iconify/react";
import { updateSavedSite } from "@/app/api/user/saved-sites";
import Card from "@/components/ui/site-finder/Card";
import CapabilitiesCard from "@/components/ui/site-finder/CapabilitiesCard";
import InfrastructureCard from "@/components/ui/site-finder/InfrastructureCard";
import TeamCard from "@/components/ui/site-finder/TeamCard";
import StatisticsCard from "@/components/ui/site-finder/StatisticsCard";
import OverviewCard from "@/components/ui/site-finder/OverviewCard";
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
import ProfileImage from "@/components/ui/ProfileImage";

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

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50, 100];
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

const createUrlManager = () => {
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

// Image Slider Component for Site Gallery
const SiteImageSlider: React.FC<{
  siteName?: string;
  photos: any[];
}> = ({ siteName, photos }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      prevIndex === photos.length - 1 ? 0 : prevIndex + 1
    );
  }, [photos.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? photos.length - 1 : prevIndex - 1
    );
  }, [photos.length]);

  const goToSlide = useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

  // Auto-play functionality
  useEffect(() => {
    if (isAutoPlaying) {
      intervalRef.current = setInterval(nextSlide, 4000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isAutoPlaying, nextSlide]);

  const handleMouseEnter = () => {
    setIsAutoPlaying(false);
  };

  const handleMouseLeave = () => {
    setIsAutoPlaying(true);
  };

  return (
    <div
      className="w-full h-[250px] rounded-lg overflow-hidden border border-gray-200 relative group"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Main Image */}
      <div className="relative w-full h-full">
        <ProfileImage
          src={photos[currentIndex].medium_url || ""}
          alt={photos[currentIndex].title}
          fallbackSrc=""
          className="w-full h-full object-cover"
        />

        {/* Overlay with site name */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
          <h3 className="text-white font-semibold text-sm">{siteName}</h3>
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
          aria-label="Previous image"
        >
          <Icon icon="tabler:chevron-left" className="w-4 h-4" />
        </button>

        <button
          onClick={nextSlide}
          className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
          aria-label="Next image"
        >
          <Icon icon="tabler:chevron-right" className="w-4 h-4" />
        </button>

        {/* Play/Pause Button */}
        <button
          onClick={() => setIsAutoPlaying(!isAutoPlaying)}
          className="absolute top-2 right-2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
          aria-label={isAutoPlaying ? "Pause slideshow" : "Play slideshow"}
        >
          <Icon
            icon={isAutoPlaying ? "tabler:player-pause" : "tabler:player-play"}
            className="w-4 h-4"
          />
        </button>
      </div>

      {/* Dots Indicator */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-2">
        {photos.map((photo, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-2 h-2 rounded-full transition-all duration-200 ${
              index === currentIndex
                ? "bg-white scale-125"
                : "bg-white/50 hover:bg-white/75"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Image Counter */}
      <div className="absolute top-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
        {currentIndex + 1} / {photos.length}
      </div>
    </div>
  );
};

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
  const [goto, setGoto] = useState(currentPage + 1); // +1 because currentPage is 0-based but goto should be 1-based

  const pageNumbers = getCustomPageNumbers(currentPage + 1, totalPages); // +1 for 1-based display

  function handleGoto(e: React.FormEvent) {
    e.preventDefault();
    if (goto >= 1 && goto <= totalPages) {
      onPageChange(goto - 1); // -1 because onPageChange expects 0-based index
    }
  }

  return (
    <div className="flex items-center justify-between mt-2 px-2 py-4">
      {/* Left: Row per page and Go to */}
      <div className="flex items-center gap-4">
        <span className="text-sm text-black flex items-center h-[36px]">
          Row per page
        </span>
        <div className="relative flex items-center h-[36px]">
          <select
            className="border border-gray-300 rounded-[48px] px-4 py-1 text-sm appearance-none pr-7 focus:outline-none h-[36px]"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            style={{ textAlignLast: "center" }}
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-[20px] top-1/2 -translate-y-1/2 flex items-center">
            <Icon
              icon="tabler:chevron-down"
              style={{ fontSize: 10, color: "#212121" }}
            />
          </span>
        </div>
        <form onSubmit={handleGoto} className="flex items-center gap-2">
          <span className="text-sm text-black flex items-center h-[36px]">
            Go to
          </span>
          <input
            type="number"
            min={1}
            max={totalPages}
            value={goto}
            onChange={(e) => setGoto(Number(e.target.value))}
            className="h-[36px] text-sm rounded-[48px] text-center no-spinner border border-gray-300 px-4 focus:outline-none"
          />
        </form>
      </div>
      {/* Right: Pagination */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(Math.max(0, currentPage - 1))}
          disabled={currentPage === 0}
          className={`px-[5px] h-[32px] border-none flex items-center justify-center ${
            currentPage === 0
              ? "text-[#A0A0A0] cursor-not-allowed"
              : "text-[#212121] hover:bg-[#F0F2F5]"
          }`}
        >
          <Icon icon="tabler:chevron-left" style={{ fontSize: 14 }} />
        </button>
        {pageNumbers.map((num, idx) =>
          num === "..." ? (
            <span
              key={idx}
              className="flex items-center justify-center text-center text-sm text-[#212121] min-w-[32px] min-h-[32px] rounded-[6px] select-none"
            >
              ...
            </span>
          ) : num === currentPage + 1 ? ( // +1 because currentPage is 0-based but num is 1-based
            <span
              key={idx}
              className="flex items-center justify-center text-center text-sm text-[#212121] min-w-[32px] min-h-[32px] rounded-[6px] bg-[#E3E7F0] px-[5px]"
            >
              {num.toString()}
            </span>
          ) : (
            <button
              key={idx}
              onClick={() => onPageChange((num as number) - 1)} // -1 because onPageChange expects 0-based index
              className="flex items-center justify-center text-center text-sm text-[#212121] min-w-[32px] min-h-[32px] rounded-[6px] hover:bg-[#F0F2F5] transition-colors px-[5px]"
              style={{ cursor: "pointer" }}
            >
              {num.toString()}
            </button>
          )
        )}
        <button
          onClick={() =>
            onPageChange(Math.min(totalPages - 1, currentPage + 1))
          }
          disabled={currentPage === totalPages - 1}
          className={`px-[5px] h-[32px] border-none flex items-center justify-center ${
            currentPage === totalPages - 1
              ? "text-[#A0A0A0] cursor-not-allowed"
              : "text-[#212121] hover:bg-[#F0F2F5]"
          }`}
        >
          <Icon icon="tabler:chevron-right" style={{ fontSize: 14 }} />
        </button>
      </div>
    </div>
  );
};

// Custom pagination logic for your requirements
function getCustomPageNumbers(current: number, total: number) {
  const pages: (number | string)[] = [];

  // Always add first page
  pages.push(1);

  if (total <= 3) {
    // If total pages is 3 or less, show all pages
    for (let i = 2; i <= total; i++) {
      pages.push(i);
    }
    return pages;
  }

  if (current === 1) {
    // First page: 1, 2, ..., total
    pages.push(2, "...", total);
  } else if (current === 2) {
    // Second page: 1, 2, 3, ..., total
    pages.push(2, 3, "...", total);
  } else if (current === 3) {
    // Third page: 1, 2, 3, 4, ..., total
    pages.push(2, 3, 4, "...", total);
  } else if (current === total - 1) {
    // Second to last page: 1, ..., total-2, total-1, total
    pages.push("...", total - 2, total - 1, total);
  } else if (current === total) {
    // Last page: 1, ..., total-1, total
    pages.push("...", total - 1, total);
  } else {
    // Middle pages: 1, ..., current-1, current, current+1, ..., total
    pages.push("...", current - 1, current, current + 1, "...", total);
  }

  // Remove duplicates and return
  return Array.from(new Set(pages));
}

// Main Component
const SiteCardDetailModal: React.FC<SiteCardDetailModalProps> = ({
  isOpen,
  onClose,
  facilityId,
  facilityName,
  onFavoriteToggle, // Add this new prop
}) => {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

  const [isVerified, setIsVerified] = useState(false);
  const [isAIEnabled, setIsAIEnabled] = useState(false);
  const [showMap, setShowMap] = useState(false); // Toggle between map and image slider

  const { state, updateState, resetState } = createModalStateManager();

  const [searchValue, setSearchValue] = useState("");

  const favoriteManager = useMemo(() => createFavoriteManager(), []);
  const { formatDate } = useMemo(() => createDateFormatter(), []);
  const { handleShare } = useMemo(() => createUrlManager(), []);

  const contentContainerRef = useRef<HTMLDivElement>(null);

  const [activeHeaderItem, setActiveHeaderItem] = useState<string | undefined>(
    "site-details"
  );

  // Create a wrapper function that clears search before closing
  const handleClose = useCallback(() => {
    setSearchValue("");
    onClose();
  }, [onClose]);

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
        const [siteInfoResponse, qaResponse, trialsResponse, photosResponse] =
          await Promise.all([
            getSiteDetailInfo({
              profile_id: String(profileId),
            }),
            getSiteDetailQA({
              profile_id: String(profileId),
            }),
            getSiteDetailTrials({
              profile_id: String(profileId),
              show_visible: true,
              page: page,
              limit: pageSize,
            }),
            listSitePhotos({
              profile_id: String(profileId),
            }),
          ]);

        if (siteInfoResponse.status !== "success") {
          throw new Error(
            siteInfoResponse?.message || "Failed to get site details"
          );
        }

        if (qaResponse.status !== "success") {
          throw new Error(qaResponse?.message || "Failed to get site Q&A");
        }

        if (trialsResponse.status !== "success") {
          throw new Error(
            trialsResponse?.message || "Failed to get site trials"
          );
        }

        if (photosResponse.status !== "success") {
          throw new Error(
            photosResponse?.message || "Failed to get site photos"
          );
        }

        // Combine the responses to match the expected structure
        const combinedResponse = {
          ...siteInfoResponse.data,
          clinical_trials: trialsResponse.data.trials || [],
          clinical_trials_page: trialsResponse.data.pagination?.page || page,
          clinical_trials_total:
            trialsResponse.data.pagination?.total_items || 0,
          qa: qaResponse.data?.groups || [],
          photos: photosResponse.data?.photos,
        };

        updateState({
          apiResponse: combinedResponse,
          siteId: combinedResponse.site_id,
          currentTrialPage: combinedResponse.clinical_trials_page ?? page,
        });

        setIsVerified(combinedResponse?.is_verified);
        setIsAIEnabled(combinedResponse?.is_ehr_connected);
      } catch (error) {
        showErrorToast(error instanceof Error ? error.message : String(error));
      } finally {
        updateState({ isLoading: false });
      }
    },
    [updateState]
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
      if (!isAuthenticated || !user) {
        showErrorToast("Please log in to save favourites");
        return;
      }

      const response = await updateSavedSite({
        user_id: Number(user?.id),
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

      // Call the callback to notify parent component about the favorite status change
      if (onFavoriteToggle) {
        onFavoriteToggle(state.siteId, newFavoriteState);
      }

      showSuccessToast(
        state.isFavorite
          ? "Site removed from saved sites"
          : "Site saved successfully"
      );
    } catch (error) {
      showErrorToast(error instanceof Error ? error.message : String(error));
    }
  }, [
    state.siteId,
    state.isFavorite,
    updateState,
    favoriteManager,
    onFavoriteToggle,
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
      setSearchValue(""); // Also clear search when modal closes
      return;
    }

    if (facilityId) {
      fetchSiteDetails(facilityId, 0, DEFAULT_PAGE_SIZE);
    }
  }, [isOpen, facilityId, fetchSiteDetails, resetState]);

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
        handleClose();
      }
    };

    window.addEventListener("keydown", handleEscKey);
    document.body.style.overflow = isOpen ? "hidden" : "";

    return () => {
      window.removeEventListener("keydown", handleEscKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, handleClose]);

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

  // Add filtered trials logic
  const filteredTrials = useMemo(() => {
    if (!searchValue.trim() || !state.apiResponse?.clinical_trials) {
      return state.apiResponse?.clinical_trials || [];
    }

    const searchTerm = searchValue.toLowerCase().trim();

    return state.apiResponse.clinical_trials.filter((trial: any) => {
      // Search by NCT ID
      if (trial.nct_id?.toLowerCase().includes(searchTerm)) {
        return true;
      }

      // Search by conditions
      if (
        trial.conditions?.some((condition: any) =>
          typeof condition === "string"
            ? condition.toLowerCase().includes(searchTerm)
            : condition.name?.toLowerCase().includes(searchTerm)
        )
      ) {
        return true;
      }

      // Search by sponsors
      if (
        trial.sponsors?.some((sponsor: any) =>
          typeof sponsor === "string"
            ? sponsor.toLowerCase().includes(searchTerm)
            : sponsor.name?.toLowerCase().includes(searchTerm)
        )
      ) {
        return true;
      }

      // Search by brief title as a bonus
      if (trial.brief_title?.toLowerCase().includes(searchTerm)) {
        return true;
      }

      return false;
    });
  }, [searchValue, state.apiResponse?.clinical_trials]);

  const handleSearch = (value: string) => {
    setSearchValue(value);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center w-full h-full overflow-hidden bg-black bg-opacity-40 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="relative flex flex-col w-11/12 max-w-6xl h-full min-h-[90vh] overflow-hidden bg-white rounded-[16px] shadow-lg animate-slideIn">
        {state.isLoading ? (
          <LoadingSpinner />
        ) : state.error ? (
          <ErrorDisplay onClose={handleClose} />
        ) : (
          <>
            {/* Modal Header */}
            <div className="sticky top-0 z-50 flex flex-col items-center justify-between p-3 pb-0 gap-2 bg-white border-b border-gray-200 shadow-sm">
              <div className=" flex-row flex w-full items-center justify-between bg-white">
                <div className="flex-none min-w-12 md:min-w-16">
                  <button
                    className="flex gap-1 md:gap-2 px-3 py-2 text-sm border-none cursor-pointer"
                    onClick={handleClose}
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
                        color={state.isFavorite ? "#ed8936" : "#A0A0A0"}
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
                      {/* Toggle Buttons */}
                      <div className="flex gap-2 mb-3">
                        {state.apiResponse?.photos.length > 0 && (
                          <button
                            onClick={() => setShowMap(false)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                              !showMap
                                ? "bg-blue-100 text-blue-700 border border-blue-200"
                                : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200"
                            }`}
                          >
                            <Icon
                              icon="tabler:photo"
                              className="w-3 h-3 mr-1 inline"
                            />
                            Gallery
                          </button>
                        )}
                        <button
                          onClick={() => setShowMap(true)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                            showMap
                              ? "bg-blue-100 text-blue-700 border border-blue-200"
                              : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200"
                          }`}
                        >
                          <Icon
                            icon="tabler:map-pin"
                            className="w-3 h-3 mr-1 inline"
                          />
                          Map
                        </button>
                      </div>

                      {/* Conditional Rendering */}
                      {state.apiResponse?.photos.length > 0 ? (
                        <>
                          {showMap ? (
                            <SiteLocationMap
                              latitude={
                                state.apiResponse?.locations?.[0]?.latitude
                              }
                              longitude={
                                state.apiResponse?.locations?.[0]?.longitude
                              }
                              siteName={state.apiResponse?.locations?.[0]?.name}
                            />
                          ) : (
                            <SiteImageSlider
                              siteName={state.apiResponse?.locations?.[0]?.name}
                              photos={state.apiResponse?.photos || []}
                            />
                          )}
                        </>
                      ) : (
                        <SiteLocationMap
                          latitude={state.apiResponse?.locations?.[0]?.latitude}
                          longitude={
                            state.apiResponse?.locations?.[0]?.longitude
                          }
                          siteName={state.apiResponse?.locations?.[0]?.name}
                        />
                      )}
                    </div>
                    <div
                      className={`w-full sm:w-[55%] flex flex-col ${
                        isVerified || isAIEnabled ? "" : "justify-between"
                      }`}
                    >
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
                      {isVerified || isAIEnabled ? (
                        <div className="flex flex-col gap-2">
                          <div className="flex gap-2">
                            {isVerified && (
                              <Image
                                src="/images/Sites/verified_badge.svg"
                                alt="Verified"
                                width={73}
                                height={73}
                              />
                            )}
                            {isAIEnabled && (
                              <Image
                                src="/images/Sites/ai_enabled_badge.svg"
                                alt="AI"
                                width={73}
                                height={73}
                              />
                            )}
                          </div>
                          <div className="flex flex-wrap mt-2 mb-2">
                            {/* Email */}
                            {state.apiResponse?.email && (
                              <div className="flex w-1/2 mb-2">
                                <div className="flex items-center gap-3 text-gray-700">
                                  <span className="w-[16px] h-[16px] flex justify-center items-center">
                                    <MailOutlined className="text-sm text-[#4A5565]" />
                                  </span>
                                  <div className="flex flex-col min-w-0 flex-1">
                                    <span className="text-xs text-[#3E3E3E]">
                                      Email
                                    </span>
                                    <span className="text-xs text-[#101828] break-all">
                                      {state.apiResponse?.email}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Website */}
                            {state.apiResponse?.website_url && (
                              <div className="flex w-1/2 mb-2">
                                <div className="flex items-center gap-3 text-gray-700">
                                  <span className="w-[16px] h-[16px] flex justify-center items-center">
                                    <GlobalOutlined className="text-sm text-[#4A5565]" />
                                  </span>
                                  <div className="flex flex-col min-w-0 flex-1">
                                    <span className="text-xs text-[#3E3E3E]">
                                      Website
                                    </span>
                                    <span className="text-xs text-[#101828] break-all">
                                      <a
                                        href={state.apiResponse.website_url}
                                        target="_blank"
                                      >
                                        {state.apiResponse.website_url}
                                      </a>
                                    </span>
                                  </div>
                                </div>
                              </div>
                            )}
                            {state.apiResponse?.phone && (
                              <div className="flex w-1/2 mb-2">
                                <div className="flex items-center gap-3 text-gray-700">
                                  <span className="w-[16px] h-[16px] flex justify-center items-center">
                                    <PhoneOutlined className="text-sm text-[#4A5565]" />
                                  </span>
                                  <div className="flex flex-col min-w-0 flex-1">
                                    <span className="text-xs text-[#3E3E3E]">
                                      Phone
                                    </span>
                                    <span className="text-xs text-[#101828] break-all">
                                      {state.apiResponse?.phone}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                          {(state.apiResponse?.primary_contact_info?.name ||
                            state.apiResponse?.primary_contact_info?.email ||
                            state.apiResponse?.primary_contact_info?.phone ||
                            state.apiResponse?.primary_contact_info?.role) && (
                            <div className="flex flex-col">
                              <h2 className="text-base font-semibold text-[#133882] border-[#DDDDDD] border-b pb-2">
                                Primary contact
                              </h2>
                              <div className="flex flex-col gap-2 mt-2">
                                <div className="flex flex-wrap">
                                  {/* Contact Person */}
                                  {state.apiResponse?.primary_contact_info
                                    ?.name && (
                                    <div className="flex w-1/2 mb-2">
                                      <div className="flex items-center gap-3 text-gray-700">
                                        <span className="w-[16px] h-[16px] flex justify-center items-center">
                                          <UserOutlined className="text-sm text-[#4A5565]" />
                                        </span>
                                        <div className="flex flex-col min-w-0 flex-1">
                                          <span className="text-xs text-[#3E3E3E]">
                                            Contact Person
                                          </span>
                                          <span className="text-xs text-[#101828] break-all">
                                            {
                                              state.apiResponse
                                                ?.primary_contact_info?.name
                                            }
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {/* Email */}
                                  {state.apiResponse?.primary_contact_info
                                    ?.email && (
                                    <div className="flex w-1/2 mb-2">
                                      <div className="flex items-center gap-3 text-gray-700">
                                        <span className="w-[16px] h-[16px] flex justify-center items-center">
                                          <MailOutlined className="text-sm text-[#4A5565]" />
                                        </span>
                                        <div className="flex flex-col min-w-0 flex-1">
                                          <span className="text-xs text-[#3E3E3E]">
                                            Email
                                          </span>
                                          <span className="text-xs text-[#101828] break-all">
                                            {
                                              state.apiResponse
                                                ?.primary_contact_info?.email
                                            }
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {/* Phone */}
                                  {state.apiResponse?.primary_contact_info
                                    ?.phone && (
                                    <div className="flex w-1/2 mb-2">
                                      <div className="flex items-center gap-3 text-gray-700">
                                        <span className="w-[16px] h-[16px] flex justify-center items-center">
                                          <PhoneOutlined className="text-sm text-[#4A5565]" />
                                        </span>
                                        <div className="flex flex-col min-w-0 flex-1">
                                          <span className="text-xs text-[#3E3E3E]">
                                            Phone
                                          </span>
                                          <span className="text-xs text-[#101828] break-all">
                                            {
                                              state.apiResponse
                                                ?.primary_contact_info?.phone
                                            }
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {/* Role */}
                                  {state.apiResponse?.primary_contact_info
                                    ?.role && (
                                    <div className="flex w-1/2 mb-2">
                                      <div className="flex items-center gap-3 text-gray-700">
                                        <span className="w-[16px] h-[16px] flex justify-center items-center">
                                          <UserOutlined className="text-sm text-[#4A5565]" />
                                        </span>
                                        <div className="flex flex-col min-w-0 flex-1">
                                          <span className="text-xs text-[#3E3E3E]">
                                            Role
                                          </span>
                                          <span className="text-xs text-[#101828] break-all">
                                            {
                                              state.apiResponse
                                                ?.primary_contact_info?.role
                                            }
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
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

                  <OverviewCard
                    title="Site Overview"
                    className="my-4"
                    icon="/images/Sites/overview.svg"
                    qaData={state.apiResponse?.qa}
                  />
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

                    <TeamCard
                      title="Team & Expertise"
                      className="mt-4"
                      icon="/images/Sites/team.svg"
                      qaData={state.apiResponse?.qa}
                    />
                    <CapabilitiesCard
                      title="Capabilities & Experience"
                      className="mt-4"
                      icon="/images/Sites/capabilities.svg"
                      qaData={state.apiResponse?.qa}
                    />
                    <InfrastructureCard
                      title="Infrastructure"
                      className="mt-4"
                      icon="/images/Sites/infrastructure.svg"
                      qaData={state.apiResponse?.qa}
                    />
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
                          placeholder={
                            "Search trials by NCT ID, conditions, or sponsors"
                          }
                          maxWidth="350px"
                          className="h-[40px] rounded-[48px] w-[350px]"
                        />
                        {filteredTrials.length > 0 && (
                          <div className="text-sm text-[#3E3E3E] flex items-center">
                            {searchValue.trim() ? (
                              <>
                                Found {filteredTrials.length} of{" "}
                                {state.apiResponse.clinical_trials_total}
                              </>
                            ) : (
                              <>
                                Showing{" "}
                                {Math.min(
                                  state.currentTrialPage * state.trialPageSize +
                                    1,
                                  state.apiResponse.clinical_trials_total
                                )}{" "}
                                -{" "}
                                {Math.min(
                                  (state.currentTrialPage + 1) *
                                    state.trialPageSize,
                                  state.apiResponse.clinical_trials_total
                                )}{" "}
                                of {state.apiResponse.clinical_trials_total}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-4 px-2.5">
                      {filteredTrials.length > 0 ? (
                        filteredTrials.map((trial: any, index: number) => (
                          <TrialCard
                            key={index}
                            trial={trial}
                            formatDate={formatDate}
                          />
                        ))
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          {searchValue.trim() ? (
                            <div>
                              <p className="text-lg font-medium mb-2">
                                No trials found
                              </p>
                              <p className="text-sm">
                                Try adjusting your search terms for NCT ID,
                                conditions, or sponsors
                              </p>
                            </div>
                          ) : (
                            <p>No trials available for this site</p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Only show pagination when not searching */}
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
