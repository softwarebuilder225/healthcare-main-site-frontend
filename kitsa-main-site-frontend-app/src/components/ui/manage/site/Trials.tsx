"use client";
import React, { useEffect, useState, useMemo, useCallback } from "react";
import { Icon } from "@iconify/react";

import Spin from "@/components/ui/Spin";
import { showErrorToast } from "@/components/ui/Toast";
import TrialCard from "@/components/ui/site-finder/TrialCard";
import DebouncedInput from "@/components/ui/DebouncedInput";
import { getSiteDetailTrials } from "@/app/api/site/detail";
import { formatDate } from "@/utils/index";
import TrialFilters, { TrialFiltersState } from "./TrialFilters";
import TrialFilterChips from "./TrialFilterChips";
import MainCard from "../../MainCard";

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50, 100];
const DEFAULT_PAGE_SIZE = 5;

// Custom pagination logic
function getCustomPageNumbers(current: number, total: number) {
  const pages: (number | string)[] = [];
  pages.push(1);

  if (total <= 3) {
    for (let i = 2; i <= total; i++) {
      pages.push(i);
    }
    return pages;
  }

  if (current === 1) {
    pages.push(2, "...", total);
  } else if (current === 2) {
    pages.push(2, 3, "...", total);
  } else if (current === 3) {
    pages.push(2, 3, 4, "...", total);
  } else if (current === total - 1) {
    pages.push("...", total - 2, total - 1, total);
  } else if (current === total) {
    pages.push("...", total - 1, total);
  } else {
    pages.push("...", current - 1, current, current + 1, "...", total);
  }

  return Array.from(new Set(pages));
}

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
  const [goto, setGoto] = useState(currentPage + 1);

  const pageNumbers = getCustomPageNumbers(currentPage + 1, totalPages);

  function handleGoto(e: React.FormEvent) {
    e.preventDefault();
    if (goto >= 1 && goto <= totalPages) {
      onPageChange(goto - 1);
    }
  }

  return (
    <div className="flex items-center justify-between mt-2 px-2.5 py-4">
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
          ) : num === currentPage + 1 ? (
            <span
              key={idx}
              className="flex items-center justify-center text-center text-sm text-[#212121] min-w-[32px] min-h-[32px] rounded-[6px] bg-[#E3E7F0] px-[5px]"
            >
              {num.toString()}
            </span>
          ) : (
            <button
              key={idx}
              onClick={() => onPageChange((num as number) - 1)}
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

interface TrialsProps {
  profileId: string | string[] | undefined;
}

export default function Trials({ profileId }: TrialsProps) {
  const [siteTrials, setSiteTrials] = useState<any[]>([]);
  const [isLoadingTrials, setIsLoadingTrials] = useState(false);
  const [currentTrialPage, setCurrentTrialPage] = useState(0);
  const [trialPageSize, setTrialPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [trialTotal, setTrialTotal] = useState(0);
  const [trialTotalPages, setTrialTotalPages] = useState(0);
  const [searchValue, setSearchValue] = useState("");

  // Filter state
  const [filters, setFilters] = useState<TrialFiltersState>({
    nctId: "",
    conditions: [],
    sponsors: [],
    status: [],
    phase: [],
    studyType: [],
    startDate: "",
  });

  const fetchSiteTrials = useCallback(
    async (page: number, pageSize: number) => {
      if (!profileId) return;
      try {
        setIsLoadingTrials(true);
        const responseData = await getSiteDetailTrials({
          profile_id: String(profileId),
          show_visible: true,
          page: page,
          limit: pageSize,
        });
        if (responseData.status === "success") {
          setSiteTrials(responseData.data.trials || []);
          setTrialTotal(responseData.data.pagination?.total_items || 0);
          setTrialTotalPages(
            Math.ceil(
              (responseData.data.pagination?.total_items || 0) / pageSize
            )
          );
        }
      } catch (error: any) {
        showErrorToast(error?.message || "Failed to fetch site trials.");
        setSiteTrials([]);
      } finally {
        setIsLoadingTrials(false);
      }
    },
    [profileId]
  );

  useEffect(() => {
    if (!profileId) return;
    fetchSiteTrials(0, DEFAULT_PAGE_SIZE);
  }, [profileId, fetchSiteTrials]);

  const handleTrialPageChange = useCallback(
    (newPage: number) => {
      if (newPage >= 0 && newPage < trialTotalPages) {
        setCurrentTrialPage(newPage);
        fetchSiteTrials(newPage, trialPageSize);
      }
    },
    [trialTotalPages, trialPageSize, fetchSiteTrials]
  );

  const handlePageSizeChange = useCallback(
    (newSize: number) => {
      setTrialPageSize(newSize);
      setCurrentTrialPage(0);
      fetchSiteTrials(0, newSize);
    },
    [fetchSiteTrials]
  );

  const handleSearch = (value: string) => {
    setSearchValue(value);
  };

  // Apply all filters to trials
  const filteredTrials = useMemo(() => {
    let filtered = siteTrials || [];

    // Apply search filter
    if (searchValue.trim()) {
      const searchTerm = searchValue.toLowerCase().trim();
      filtered = filtered.filter((trial: any) => {
        if (trial.nct_id?.toLowerCase().includes(searchTerm)) return true;
        if (
          trial.conditions?.some((condition: any) =>
            typeof condition === "string"
              ? condition.toLowerCase().includes(searchTerm)
              : condition.name?.toLowerCase().includes(searchTerm)
          )
        )
          return true;
        if (
          trial.sponsors?.some((sponsor: any) =>
            typeof sponsor === "string"
              ? sponsor.toLowerCase().includes(searchTerm)
              : sponsor.name?.toLowerCase().includes(searchTerm)
          )
        )
          return true;
        if (trial.brief_title?.toLowerCase().includes(searchTerm)) return true;
        return false;
      });
    }

    // Apply NCT ID filter
    if (filters.nctId) {
      const nctIdTerm = filters.nctId.toLowerCase().trim();
      filtered = filtered.filter((trial: any) =>
        trial.nct_id?.toLowerCase().includes(nctIdTerm)
      );
    }

    // Apply Conditions filter
    if (filters.conditions.length > 0) {
      const conditionValues = filters.conditions.map((c) =>
        c.value.toLowerCase()
      );
      filtered = filtered.filter((trial: any) => {
        if (!trial.conditions || trial.conditions.length === 0) return false;
        return trial.conditions.some((condition: any) => {
          const conditionName =
            typeof condition === "string"
              ? condition.toLowerCase()
              : condition.name?.toLowerCase();
          return conditionValues.some((val) => conditionName?.includes(val));
        });
      });
    }

    // Apply Sponsors filter
    if (filters.sponsors.length > 0) {
      const sponsorValues = filters.sponsors.map((s) => s.value.toLowerCase());
      filtered = filtered.filter((trial: any) => {
        if (!trial.sponsors || trial.sponsors.length === 0) return false;
        return trial.sponsors.some((sponsor: any) => {
          const sponsorName =
            typeof sponsor === "string"
              ? sponsor.toLowerCase()
              : sponsor.name?.toLowerCase();
          return sponsorValues.some((val) => sponsorName?.includes(val));
        });
      });
    }

    // Apply Status filter
    if (filters.status.length > 0) {
      const statusValues = filters.status.map((s) => s.value.toLowerCase());
      filtered = filtered.filter((trial: any) => {
        const trialStatus = trial.recruitment_status?.toLowerCase();
        return statusValues.some((val) => trialStatus === val);
      });
    }

    // Apply Phase filter
    if (filters.phase.length > 0) {
      const phaseValues = filters.phase.map((p) => p.value.toLowerCase());
      filtered = filtered.filter((trial: any) => {
        const trialPhase = trial.phase?.toLowerCase();
        return phaseValues.some((val) => trialPhase === val);
      });
    }

    // Apply Study Type filter
    if (filters.studyType.length > 0) {
      const studyTypeValues = filters.studyType.map((st) =>
        st.value.toLowerCase()
      );
      filtered = filtered.filter((trial: any) => {
        const trialStudyType = trial.study_type?.toLowerCase();
        return studyTypeValues.some((val) => trialStudyType === val);
      });
    }

    // Apply Start Date filter
    if (filters.startDate) {
      const filterDate = new Date(filters.startDate);
      filtered = filtered.filter((trial: any) => {
        if (!trial.start_date) return false;
        const trialDate = new Date(trial.start_date);
        return trialDate >= filterDate;
      });
    }

    return filtered;
  }, [searchValue, siteTrials, filters]);

  const handleFilterChange = (newFilters: TrialFiltersState) => {
    setFilters(newFilters);
  };

  const handleRemoveFilter = (key: keyof TrialFiltersState) => {
    setFilters((prev) => {
      const resetValue =
        key === "nctId" || key === "startDate"
          ? ""
          : key === "conditions" ||
            key === "sponsors" ||
            key === "status" ||
            key === "phase" ||
            key === "studyType"
          ? []
          : prev[key];
      return {
        ...prev,
        [key]: resetValue,
      };
    });
  };

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return (
      filters.nctId ||
      filters.conditions.length > 0 ||
      filters.sponsors.length > 0 ||
      filters.status.length > 0 ||
      filters.phase.length > 0 ||
      filters.studyType.length > 0 ||
      filters.startDate ||
      searchValue.trim()
    );
  }, [filters, searchValue]);

  return (
    <MainCard className="p-4 mb-6" border={true}>
      {/* Filters Section */}
      {/* <TrialFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        trials={siteTrials}
      /> */}

      {/* Filter Chips */}
      {/* <TrialFilterChips filters={filters} onRemoveFilter={handleRemoveFilter} /> */}

      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 px-2.5">
        <h3 className="text-[#133882] font-semibold text-base">
          Clinical Trials
        </h3>
        {filteredTrials.length > 0 && (
          <div className="text-sm text-[#3E3E3E] flex items-center">
            Showing 1 - {Math.min(filteredTrials.length, trialPageSize)} of{" "}
            {filteredTrials.length}
          </div>
        )}
      </div>

      {/* Trials List */}
      {isLoadingTrials ? (
        <div className="flex justify-center py-8">
          <Spin size="large" />
        </div>
      ) : filteredTrials.length > 0 ? (
        <>
          <div className="flex flex-col gap-4 px-2.5">
            {filteredTrials
              .slice(
                0,
                hasActiveFilters ? filteredTrials.length : trialPageSize
              )
              .map((trial: any, index: number) => (
                <TrialCard key={index} trial={trial} formatDate={formatDate} />
              ))}
          </div>

          {/* Pagination - only show when no filters are active */}
          {!hasActiveFilters && trialTotalPages > 0 && (
            <PaginationControls
              currentPage={currentTrialPage}
              totalPages={trialTotalPages}
              pageSize={trialPageSize}
              total={trialTotal}
              onPageChange={handleTrialPageChange}
              onPageSizeChange={handlePageSizeChange}
            />
          )}
        </>
      ) : (
        <div className="text-center py-8 text-gray-500 px-2.5">
          <p>No trials found matching the selected filters</p>
        </div>
      )}
    </MainCard>
  );
}
