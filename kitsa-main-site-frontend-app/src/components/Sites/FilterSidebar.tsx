"use client";

import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { FilterSidebarProps } from "@/types/sites/site-finder";
import Button from "@/components/ui/Button";

const FilterSidebar: React.FC<FilterSidebarProps> = ({
  children,
  showFilter, // Default to true to maintain current behavior
  setOpenFilterSidebar,
  selectedCondition = "All",
  selectedSponsor = "All",
  selectedFacilityName = "",
  selectedNctID = "",
  selectedLocationType,
  selectedLocationValue,
  onConditionChange,
  onSponsorChange,
  onFacilityNameChange,
  onNctIDChange,
  onLocationTypeChange,
  onLocationValueChange,
  onReset,
  onApply,
  isFiltersLoading,
  showSiteRegisterModal,
  setShowSiteRegisterModal,
}) => {
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile based on screen size
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
    };

    // Run once on mount
    handleResize();

    // Add resize listener
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div
      className="flex h-full max-md:relative"
      style={{ marginTop: isMobile ? "44px" : "64px" }}
    >
      {/* Sidebar - Always expanded on desktop, collapsed on mobile */}
      {showFilter && (
        <aside
          className={`bg-white transform transition-all duration-300 ease-in-out w-80 flex flex-col relative z-10 border-r border-gray-200 max-md:absolute max-md:z-[50]`}
          style={{ height: `calc(100dvh - ${isMobile ? "44px" : "64px"})` }}
        >
          <div className="flex items-center justify-between border-b border-gray-200 px-6 h-[72px]">
            <h2 className="text-lg font-semibold text-gray-900 text-[#3E3E3E]">
              Filters
            </h2>
            <div className="flex items-center gap-4">
              <button
                onClick={onReset}
                className="text-sm text-[#3E3E3E] hover:underline focus:outline-none"
                type="button"
              >
                Clear all
              </button>
              <button
                onClick={() => {
                  setOpenFilterSidebar(false);
                }}
                aria-label="Close filters"
                className="ml-2 text-gray-400 hover:text-gray-600 focus:outline-none"
                type="button"
              >
                <span className="sr-only">Close</span>
                <X size={24} />
              </button>
            </div>
          </div>
          <div
            className={`bg-white p-6 w-full max-w-sm flex-1 overflow-y-auto`}
          >
            <div className="mb-6">
              <label
                htmlFor="condition-input"
                className="block text-sm font-medium text-[#3E3E3E] mb-2"
              >
                Condition
              </label>
              <input
                id="condition-input"
                name="condition"
                type="text"
                placeholder="Filter Conditions"
                value={selectedCondition}
                onChange={(e) => onConditionChange?.(e.target.value)}
                className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 placeholder:text-sm focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
              />
            </div>

            <div className="mb-6">
              <label
                htmlFor="sponsor-input"
                className="block text-sm font-medium text-[#3E3E3E] mb-2"
              >
                Sponsor
              </label>
              <input
                id="sponsor-input"
                name="sponsors"
                type="text"
                placeholder="Filter Sponsors"
                value={selectedSponsor}
                onChange={(e) => onSponsorChange?.(e.target.value)}
                className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 placeholder:text-sm focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
              />
            </div>

            <div className="mb-6">
              <label
                htmlFor="facility-name-input"
                className="block text-sm font-medium text-[#3E3E3E] mb-2"
              >
                Facility Name
              </label>
              <input
                id="facility-name-input"
                name="facilityName"
                type="text"
                placeholder="Filter Facility Name"
                value={selectedFacilityName}
                onChange={(e) => onFacilityNameChange?.(e.target.value)}
                className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 placeholder:text-sm focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
              />
            </div>

            <div className="mb-6">
              <label
                htmlFor="nct-id-input"
                className="block text-sm font-medium text-[#3E3E3E] mb-2"
              >
                NCT ID
              </label>
              <input
                id="nct-id-input"
                name="nctID"
                type="text"
                placeholder="Filter NCT ID"
                value={selectedNctID}
                onChange={(e) => onNctIDChange?.(e.target.value)}
                className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 placeholder:text-sm focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
              />
            </div>

            {/* <div className="mb-1">
              <label className="block text-sm font-medium text-[#1F4BA4] mb-2">
                Location Filters
              </label>
              <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
                    selectedLocationType === "state"
                      ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
                      : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
                  }`}
                  onClick={() => onLocationTypeChange?.("state")}
                >
                  State
                </button>
                <button
                  className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
                    selectedLocationType === "city"
                      ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
                      : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
                  }`}
                  onClick={() => onLocationTypeChange?.("city")}
                >
                  City
                </button>
                <button
                  className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
                    selectedLocationType === "zip"
                      ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
                      : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
                  }`}
                  onClick={() => onLocationTypeChange?.("zip")}
                >
                  ZIP
                </button>
              </div>
            </div>

            <div className="py-1 mb-2">
              <label
                htmlFor="location-input"
                className="block text-xs text-gray-600 dark:text-gray-400 mb-1 px-2"
              >
                {selectedLocationType === "city"
                  ? "Enter City"
                  : selectedLocationType === "state"
                  ? "Enter State"
                  : "Enter ZIP"}
              </label>
              <input
                id="location-input"
                type="text"
                value={selectedLocationValue}
                onChange={(e) => onLocationValueChange?.(e.target.value)}
                placeholder={
                  selectedLocationType === "city"
                    ? "e.g. San Francisco"
                    : selectedLocationType === "state"
                    ? "e.g. California"
                    : "e.g. 94103"
                }
                className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
              />
            </div> */}

            {/* Action Buttons */}
            <div className="flex gap-4 mt-16">
              <button
                onClick={() => {
                  onReset?.();
                }}
                className="w-[119px] h-10 py-3 px-4 rounded-full border border-[#DDDDDD] shadow-[0px_6.51px_14.32px_0px_#0000001A,0px_1.3px_1.3px_0px_#0000001A] bg-white text-gray-700 font-inter font-normal text-[14px] leading-[1] text-center transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200"
                style={{
                  letterSpacing: 0,
                }}
                type="button"
              >
                Reset
              </button>
              <button
                onClick={isFiltersLoading ? undefined : onApply}
                disabled={isFiltersLoading}
                className={`w-[119px] h-10 py-3 px-4 rounded-full border border-[#DDDDDD] shadow-[0px_6.51px_14.32px_0px_#0000001A,0px_1.3px_1.3px_0px_#0000001A] bg-blue-600 text-white font-inter font-normal text-[14px] leading-[1] text-center transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 ${isFiltersLoading ? "opacity-80 cursor-wait" : ""
                  }`}
                style={{
                  letterSpacing: 0,
                }}
                type="button"
              >
                {isFiltersLoading ? "Applying..." : "Apply"}
              </button>
            </div>

            <div className="mt-16">
              <Button
                title="Register Site"
                onClick={() => setShowSiteRegisterModal(true)}
                className="w-full"
              />
            </div>
          </div>
        </aside>
      )}
      {/* Sidebar overlay for mobile - when sidebar is shown on mobile */}
      {isMobile && <div className="fixed inset-0 z-0" aria-hidden="true" />}

      {/* Main content - adjust margin to accommodate sidebar width */}
      <main
        className={`flex-1 transition-all duration-300 ease-in-out`}
        style={{ height: "calc(100dvh - 64px)" }}
      >
        {children}
      </main>
    </div>
  );
};

export default FilterSidebar;
