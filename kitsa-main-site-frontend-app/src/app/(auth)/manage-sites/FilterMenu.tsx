"use client";

import { useRef } from "react";
import { Filter } from "lucide-react";

interface FilterMenuProps {
  selectedCondition: string;
  selectedSponsor: string;
  selectedFacilityName?: string;
  selectedNctID?: string;
  selectedLocationValue: string;
  isFiltersLoading?: boolean;
  openFilterSidebar?: boolean;
  setOpenFilterSidebar?: React.Dispatch<React.SetStateAction<boolean>>;
  availableConditions?: string[];
  availableSponsors?: string[];
}

const FilterMenu = ({
  selectedCondition = "",
  selectedSponsor = "",
  selectedFacilityName = "",
  selectedNctID = "",
  selectedLocationValue = "",
  isFiltersLoading = false,
  openFilterSidebar,
  setOpenFilterSidebar,
}: FilterMenuProps) => {
  // References for click-outside detection
  const filterDropdownRef = useRef<HTMLDivElement>(null);

  // Handle filter toggle
  const toggleFilters = () => {
    // Don't toggle if loading
    if (isFiltersLoading) return;

    // Only call setOpenFilterSidebar if it exists
    if (setOpenFilterSidebar) {
      setOpenFilterSidebar(prev => !prev);
    }
  };

  // Helper function to check if there are active filters
  const hasActiveFilters = () => {
    return selectedCondition?.trim() !== "" || selectedSponsor.trim() !== "" || selectedFacilityName.trim() !== "" || selectedNctID.trim() !== "" || selectedLocationValue.trim() !== "";
  };

  // Helper function to get the number of active filters
  const getActiveFiltersCount = () => {
    let count = 0;
    if (selectedCondition.trim() !== "") count++;
    if (selectedSponsor.trim() !== "") count++;
    if (selectedFacilityName.trim() !== "") count++;
    if (selectedNctID.trim() !== "") count++;
    if (selectedLocationValue.trim() !== "") count++;
    return count;
  };

  return (
    <div
      id="site-filter-menu"
      className="w-full h-[64px] md:h-[72px]"
      style={{
        backgroundColor: "#FAFAFA",
        boxShadow: "0 1px 0 0 #E5E7EB",
      }}
    >
      <div className="container mx-auto pl-2 pr-4 h-full">
        <div className="flex justify-between items-center h-full">
          {/* Left side - Filters and Map Layers */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Filters Button with Enhanced Functionality */}
            {!openFilterSidebar && (
              <div ref={filterDropdownRef} className="relative">
                <button
                  onClick={isFiltersLoading ? undefined : toggleFilters}
                  disabled={isFiltersLoading}
                  className={`flex items-center bg-white rounded-full hover:bg-gray-50 transition-colors ${isFiltersLoading ? "opacity-80 cursor-wait" : ""
                    } ${hasActiveFilters() ? "border-blue-500" : "border-gray-300"}`}
                  style={{
                    height: "40px",
                    paddingLeft: "12px",
                    paddingRight: "12px",
                    border: `1px solid ${hasActiveFilters() ? "#4B679F" : "#DDDDDD"}`,
                    gap: "8px"
                  }}
                >
                  {isFiltersLoading ? (
                    <svg
                      className="animate-spin h-4 w-4 text-blue-500"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <Filter size={16} color={hasActiveFilters() ? "#4B679F" : "#4B679F"} />
                  )}
                  <span style={{
                    fontWeight: 400,
                    fontSize: "14px",
                    color: "#4B679F"
                  }}>
                    {isFiltersLoading ? "Filtering..." : "Filters"}
                    {hasActiveFilters() && !isFiltersLoading && (
                      <span className="ml-1 inline-flex items-center justify-center w-4 h-4 text-xs font-bold text-white bg-blue-500 rounded-full">
                        {getActiveFiltersCount()}
                      </span>
                    )}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterMenu;