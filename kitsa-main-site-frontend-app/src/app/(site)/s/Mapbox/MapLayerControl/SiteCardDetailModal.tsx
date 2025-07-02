"use client";

import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from "react";
import { ModalState } from "@/types/sites/site-finder";
import HeaderLink from "@/components/Layout/Header/Navigation/HeaderLink";
import ChipItems from "@/components/SharedComponent/ChipItems";
import CustomBox from "@/components/SharedComponent/CustomBox";
import { getSiteDetails } from "@/app/api/site/detail";
import { SiteCardDetailModalProps } from "@/types/sites/details";
import { HeaderItem } from "@/types/header-menu";
import { Icon } from "@iconify/react";
import { updateSavedSite } from "@/app/api/user/saved-sites";

// Message types
type MessageType = 'success' | 'error' | 'info' | 'warning' | '';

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

  const showSuccess = useCallback((msg: string) => {
    showMessage('success', msg);
  }, [showMessage]);

  const showError = useCallback((msg: string) => {
    showMessage('error', msg);
  }, [showMessage]);

  const showInfo = useCallback((msg: string) => {
    showMessage('info', msg);
  }, [showMessage]);

  const showWarning = useCallback((msg: string) => {
    showMessage('warning', msg);
  }, [showMessage]);

  return {
    message,
    messageType,
    showSuccess,
    showError,
    showInfo,
    showWarning,
    clearMessage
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
    };
    return date.toLocaleDateString("en-US", options);
  };

  return { formatDate };
};

const createUrlManager = (showSuccess: (message: string) => void, showError: (message: string) => void) => {
  const createShareUrl = (facilityId: string | number, facilityName: string) => {
    return `${window.location.origin}/site?site=${facilityId}`;
  };

  const handleShare = async (
    facilityId: string | number,
    facilityName: string
  ) => {
    if (!facilityId || !facilityName) return;

    const shareUrl = createShareUrl(facilityId, facilityName);

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${facilityName} - Site Details`,
          text: `Check out this clinical trial site: ${facilityName}`,
          url: shareUrl,
        });
      } catch (error) {
        console.log("Error sharing:", error);
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        showSuccess("Link copied to clipboard");
      } catch {
        showError("Failed to copy link");
      }
    }
  };

  return { handleShare };
};

// Message renderer
const MessageDisplay: React.FC<{
  message: string;
  messageType: MessageType;
}> = ({ message, messageType }) => {
  if (!message) return null;

  const messageClasses = {
    success: "bg-green-50 border-green-200 text-green-800",
    error: "bg-red-50 border-red-200 text-red-800",
    info: "bg-blue-50 border-blue-200 text-blue-800",
    warning: "bg-yellow-50 border-yellow-200 text-yellow-800",
    "": ""
  };

  return (
    <div className={`mb-4 p-3 rounded-md border text-sm ${messageClasses[messageType]}`}>
      {message}
    </div>
  );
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

const StatisticCard: React.FC<{
  label: string;
  value: string | number;
  colorClass: string;
}> = ({ label, value, colorClass }) => (
  <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
    <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
      {label}
    </p>
    <p className={`text-xl font-semibold ${colorClass}`}>{value}</p>
  </div>
);

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const getStatusClass = (status: string) => {
    const normalizedStatus = status.toLowerCase();
    if (normalizedStatus === "recruiting") return "bg-green-100 text-green-800";
    if (normalizedStatus === "completed") return "bg-blue-100 text-blue-800";
    if (normalizedStatus === "active not recruiting")
      return "bg-yellow-100 text-yellow-800";
    return "bg-gray-100 text-gray-800";
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusClass(
        status
      )}`}
    >
      {status}
    </span>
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

// Complex UI Sections
const ContactSection: React.FC<{ contact: any }> = ({ contact }) => (
  <CustomBox>
    <div className="border-l-4 border-green-500 pl-4 mb-4">
      <h2 className="text-xl font-semibold text-[#133882] mb-2">
        Primary Contact
      </h2>
    </div>
    <CustomBox>
      <div className="flex items-center mb-4">
        <div className="bg-green-100 p-1.5 rounded-full mr-4">
          <Icon
            icon="tabler:user"
            width="16"
            height="16"
            className="text-green-600"
          />
        </div>
        <h3 className="text-lg font-medium text-gray-800">
          {contact.name || "N/A"}
        </h3>
      </div>
      <div className="pl-2">
        {contact.email && (
          <p className="flex items-center text-gray-700 mb-3">
            <Icon
              icon="tabler:mail"
              width="20"
              height="20"
              className="mr-3 text-green-600"
            />
            <a
              href={`mailto:${contact.email}`}
              className="text-blue-600 hover:underline"
            >
              {contact.email}
            </a>
          </p>
        )}
        {contact.phone && (
          <p className="flex items-center text-gray-700">
            <Icon
              icon="tabler:phone"
              width="20"
              height="20"
              className="mr-3 text-green-600"
            />
            {contact.phone}
          </p>
        )}
      </div>
    </CustomBox>
  </CustomBox>
);

const SiteStatisticsSection: React.FC<{ statistics: any }> = ({
  statistics,
}) => {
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
      colorClass: "text-blue-600",
    },
    {
      key: "recruiting_trials_count",
      label: "Recruiting Trials",
      value: statistics.recruiting_trials_count,
      colorClass: "text-green-600",
    },
    {
      key: "completed_trials_count",
      label: "Completed Trials",
      value: statistics.completed_trials_count,
      colorClass: "text-purple-600",
    },
    {
      key: "total_trials_count",
      label: "Total Trials",
      value: statistics.total_trials_count,
      colorClass: "text-gray-700",
    },
    {
      key: "unique_sponsors_count",
      label: "Unique Sponsors",
      value: statistics.unique_sponsors_count,
      colorClass: "text-indigo-600",
    },
    {
      key: "unique_conditions_count",
      label: "Therapeutic Areas",
      value: statistics.unique_conditions_count,
      colorClass: "text-orange-600",
    },
    {
      key: "total_patients",
      label: "Total Patients",
      value: statistics.total_patients,
      colorClass: "text-teal-600",
    },
    {
      key: "total_enrolled_patients",
      label: "Enrolled Patients",
      value: statistics.total_enrolled_patients,
      colorClass: "text-cyan-600",
    },
    {
      key: "avg_enrollment_rate",
      label: "Avg. Enrollment Rate",
      value: statistics.avg_enrollment_rate,
      colorClass: "text-emerald-600",
      suffix: "%",
    },
    {
      key: "avg_retention_rate",
      label: "Avg. Retention Rate",
      value: statistics.avg_retention_rate,
      colorClass: "text-lime-600",
      suffix: "%",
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
    <CustomBox className="mt-4">
      <h3 className="text-lg font-semibold text-[#133882] mb-4">
        Site Statistics
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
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
            <StatisticCard
              key={item.key}
              label={item.label}
              value={displayValue}
              colorClass={item.colorClass || "text-gray-700"}
            />
          );
        })}
      </div>
    </CustomBox>
  );
};

const TrialCard: React.FC<{
  trial: any;
  formatDate: (date: string) => string;
}> = ({ trial, formatDate }) => (
  <CustomBox className="bg-white relative">
    <div className="p-5">
      <div
        className={`absolute top-4 right-0 rounded-br-none rounded-tr-none px-3 py-1 rounded-full text-xs font-medium ${
          trial.overall_status === "RECRUITING"
            ? "bg-green-100 text-green-800"
            : trial.overall_status === "COMPLETED"
            ? "bg-blue-100 text-blue-800"
            : trial.overall_status === "ACTIVE_NOT_RECRUITING"
            ? "bg-yellow-100 text-yellow-800"
            : "bg-gray-100 text-gray-800"
        }`}
      >
        {trial.overall_status?.toLowerCase() === "recruiting"
          ? "Actively Recruiting"
          : trial.overall_status}
      </div>

      <h3 className="text-lg text-gray-800 mb-2 pr-24">
        <a
          href={`https://clinicaltrials.gov/study/${trial.nct_id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#006FE7] font-bold hover:underline"
        >
          {trial.nct_id}
        </a>
      </h3>

      <p className="text-[#133882] mb-2">{trial.brief_title}</p>

      <div className="flex flex-row w-full">
        <div className="w-1/2 pr-2">
          <p className="text-[#006FE7]2 mb-1">Conditions:</p>
          {trial.conditions?.length > 0 && (
            <div className="mb-1">
              <ChipItems items={trial.conditions} chipColor="condition" />
            </div>
          )}
        </div>
        <div className="w-1/2 pl-2">
          <p className="text-[#006FE7]2 mb-1">Sponsors worked for:</p>
          {trial.sponsors?.length > 0 && (
            <div className="mb-1">
              <ChipItems items={trial.sponsors} chipColor="sponsor" />
            </div>
          )}
        </div>
      </div>
    </div>

    <hr className="border-gray-200" />

    <div className="flex flex-wrap w-full p-5 bg-[#F9FAFC]">
      <div className="w-1/3 mb-2">
        <span className="text-[#006FE7]2">Phase: </span>
        <span className="text-[#133882] font-bold">{trial.phase || ""}</span>
      </div>
      <div className="w-1/3">
        <span className="text-[#006FE7]2">Start Date: </span>
        <span className="text-[#133882] font-bold">
          {formatDate(trial.start_date) || ""}
        </span>
      </div>
      <div className="w-1/3">
        <span className="text-[#006FE7]2">End Date: </span>
        <span className="text-[#133882] font-bold">
          {formatDate(trial.completion_date) || ""}
        </span>
      </div>
      <div className="w-1/3">
        <span className="text-[#006FE7]2">Study Type: </span>
        <span className="text-[#133882] font-bold">
          {trial.study_type || ""}
        </span>
      </div>
      <div className="w-1/3">
        <span className="text-[#006FE7]2">Central Contacts: </span>
        <span className="text-[#133882] font-bold">
          {trial.central_contacts?.length > 0 ? (
            <ChipItems
              items={trial.central_contacts.map((contact: any) =>
                typeof contact === "string"
                  ? contact
                  : contact.name || "Unknown Contact"
              )}
              chipColor="sponsor"
            />
          ) : (
            "N/A"
          )}
        </span>
      </div>
      <div className="w-1/3">
        <span className="text-[#006FE7]2">Investigators: </span>
        <span className="text-[#133882] font-bold">
          {trial.investigators?.length > 0 ? (
            <ChipItems
              items={trial.investigators.map((investigator: any) =>
                typeof investigator === "string"
                  ? investigator
                  : investigator.name || "Unknown Investigator"
              )}
              chipColor="sponsor"
            />
          ) : (
            "N/A"
          )}
        </span>
      </div>
    </div>

    {trial.official_title && (
      <>
        <hr className="border-gray-200" />
        <div className="text-[#133882] leading-relaxed p-5 bg-[#F9FAFC] rounded-b-lg">
          {trial.official_title}
        </div>
      </>
    )}
  </CustomBox>
);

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
  const { state, updateState, resetState } = createModalStateManager();
  const { message, messageType, showSuccess, showError, clearMessage } = createMessageManager();

  const favoriteManager = useMemo(() => createFavoriteManager(), []);
  const { formatDate } = useMemo(() => createDateFormatter(), []);
  const { handleShare } = useMemo(() => createUrlManager(showSuccess, showError), [showSuccess, showError]);

  const contentContainerRef = useRef<HTMLDivElement>(null);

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
    } catch (err) {
      console.error("Error fetching site details:", err);
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
      updateState({ error: errorMessage });
      showError("Failed to load site details. Please try again.");
    } finally {
      updateState({ isLoading: false });
    }
  }, [updateState, showError]);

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

      showSuccess(state.isFavorite ? "Site removed from saved sites" : "Site added to saved sites");
    } catch (error) {
      console.error("Error toggling favorite:", error);
      showError(String(error) || "An error occurred while updating saved sites");
    }
  }, [state.siteId, state.isFavorite, updateState, favoriteManager, showSuccess, showError]);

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

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center w-full h-full overflow-hidden bg-black bg-opacity-40 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex flex-col w-11/12 max-w-6xl h-full min-h-[90vh] overflow-hidden bg-white rounded-lg shadow-lg animate-slideIn">
        {/* Modal Header */}
        <div className="sticky top-0 z-50 flex items-center justify-between p-3 bg-white border-b border-gray-200 shadow-sm">
          <div className="flex-none min-w-12 md:min-w-16">
            <button
              className="flex items-center gap-1 px-3 py-2 text-sm bg-transparent border-none cursor-pointer transition-all duration-200"
              onClick={onClose}
            >
              <Icon icon="tabler:arrow-left" width="20" height="20" />
              <span className="hidden md:inline">Back to search</span>
            </button>
          </div>

          <div className="flex-1 flex justify-center">
            <div className="flex justify-center">
              {HEADER_TABS.map((item, index) => (
                <HeaderLink key={index} item={item} />
              ))}
            </div>
          </div>

          <div className="flex-none min-w-32">
            <div className="flex gap-2 justify-end">
              <button
                onClick={toggleFavorite}
                className="flex items-center gap-1 px-2.5 py-1.5 text-sm bg-transparent border-none cursor-pointer transition-all duration-200"
              >
                <Icon
                  icon={
                    state.isFavorite ? "tabler:heart-filled" : "tabler:heart"
                  }
                  width="20"
                  height="20"
                  color={state.isFavorite ? "#ed8936" : "currentColor"}
                />
                <span className="md:inline hidden">
                  {state.isFavorite ? "Saved" : "Save"}
                </span>
              </button>
              <button
                onClick={() =>
                  facilityId &&
                  facilityName &&
                  handleShare(facilityId, facilityName)
                }
                className="flex items-center gap-1 px-2.5 py-1.5 text-sm bg-transparent border-none cursor-pointer transition-all duration-200"
              >
                <Icon icon="tabler:upload" width="20" height="20" />
                <span className="md:inline hidden">Share</span>
              </button>
              <button className="flex items-center gap-1 px-2.5 py-1.5 text-sm bg-transparent border-none cursor-pointer transition-all duration-200">
                <Icon icon="tabler:dots" width="20" height="20" />
                <span className="md:inline hidden">More</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {state.isLoading ? (
            <LoadingSpinner />
          ) : state.error ? (
            <ErrorDisplay onClose={onClose} />
          ) : (
            <div
              className="overflow-y-auto flex-1 h-full"
              ref={contentContainerRef}
            >
              {/* Site Details Section */}
              <div className="p-5" id="site-details">
                <h2 className="text-2xl font-semibold text-[#133882] mb-4 pb-2 border-b border-gray-200 px-2.5">
                  Site Details
                </h2>

                <div className="p-2">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Organization Info */}
                    <CustomBox>
                      <div className="border-l-4 border-blue-600 pl-4 mb-6">
                        <h2 className="text-xl font-semibold text-[#133882] mb-2">
                          {state.apiResponse?.locations?.[0]?.name ||
                            state.apiResponse?.profile_id ||
                            "Unknown Site"}
                        </h2>
                        <p className="text-gray-600 mb-1">
                          {state.apiResponse?.locations?.[0]?.address || ""}
                        </p>
                        <p className="text-gray-600 mb-1">
                          {[
                            state.apiResponse?.locations?.[0]?.city,
                            state.apiResponse?.locations?.[0]?.state,
                            state.apiResponse?.locations?.[0]?.zip,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                        {state.apiResponse?.locations?.[0]?.country && (
                          <p className="text-gray-600 mb-4">
                            {state.apiResponse.locations[0].country}
                          </p>
                        )}
                        {state.apiResponse?.phone && (
                          <p className="text-gray-700 font-medium">
                            <Icon
                              icon="tabler:phone"
                              className="h-4 w-4 inline mr-2"
                            />
                            {state.apiResponse.phone}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-3 mt-6">
                        {state.apiResponse?.locations?.[0]?.name && (
                          <a
                            href={`https://www.google.com/maps/search/${encodeURIComponent(
                              state.apiResponse.locations[0].name
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-button inline-flex items-center px-4 h-9 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition duration-300"
                          >
                            <Icon
                              icon="tabler:map"
                              width="16"
                              height="16"
                              className="mr-2"
                            />
                            Google Map
                          </a>
                        )}
                        {state.apiResponse?.website_url && (
                          <a
                            href={state.apiResponse.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-button inline-flex items-center px-4 h-9 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition duration-300"
                          >
                            <Icon
                              icon="tabler:world"
                              className="h-4 w-4 mr-2"
                            />
                            Website
                          </a>
                        )}
                      </div>
                    </CustomBox>

                    {/* Contact Section */}
                    {state.apiResponse?.contacts?.length > 0 && (
                      <ContactSection contact={state.apiResponse.contacts[0]} />
                    )}
                  </div>

                  {/* Therapeutic Areas */}
                  {state.apiResponse?.therapeutic_areas?.length > 0 && (
                    <CustomBox className="mt-8">
                      <h3 className="text-lg font-semibold text-[#133882] mb-4">
                        Therapeutic Areas
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        <ChipItems
                          items={state.apiResponse.therapeutic_areas}
                          size="small"
                        />
                      </div>
                    </CustomBox>
                  )}

                  {/* Conditions */}
                  {formattedConditions.length > 0 && (
                    <CustomBox className="mt-4">
                      <h3 className="text-lg font-semibold text-[#133882] mb-4">
                        Conditions
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        <ChipItems items={formattedConditions} size="small" />
                      </div>
                    </CustomBox>
                  )}

                  {/* Sponsors */}
                  {formattedSponsors.length > 0 && (
                    <CustomBox className="mt-4">
                      <h3 className="text-lg font-semibold text-[#133882] mb-4">
                        Sponsors
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        <ChipItems items={formattedSponsors} size="small" />
                      </div>
                    </CustomBox>
                  )}

                  {/* Statistics */}
                  {state.apiResponse?.statistics &&
                    Object.keys(state.apiResponse.statistics).length > 0 && (
                      <SiteStatisticsSection
                        statistics={state.apiResponse.statistics}
                      />
                    )}
                </div>
              </div>

              {/* Trials Section */}
              {state.apiResponse?.clinical_trials?.length > 0 && (
                <div className="p-5 mb-8" id="trials">
                  <h2 className="text-2xl font-semibold mb-2 text-[#133882] pb-2 border-gray-200 px-2.5">
                    Trials
                  </h2>
                  <div className="flex justify-between items-center mb-2 px-2.5">
                    <h3 className="text-[#133882] font-semibold text-xl">
                      Clinical Trials
                    </h3>
                    {state.apiResponse.clinical_trials_total > 0 && (
                      <div className="text-sm text-gray-600">
                        Showing{" "}
                        {state.currentTrialPage * state.trialPageSize + 1} to{" "}
                        {Math.min(
                          (state.currentTrialPage + 1) * state.trialPageSize,
                          state.apiResponse.clinical_trials_total
                        )}{" "}
                        of {state.apiResponse.clinical_trials_total} Trials
                      </div>
                    )}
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
          )}
        </div>
      </div>
    </div>
  );
};

export default SiteCardDetailModal;
