"use client";

import React, { useState, useEffect } from "react";
import { FilterSidebarProps } from "@/types/sites/site-finder";
// import { ChevronDown } from "lucide-react";
// import Select from "react-select";
// import countryList from "react-select-country-list";
// import countries from "i18n-iso-countries";
// import en from "i18n-iso-countries/langs/en.json";

// Initialize the countries library
// countries.registerLocale(en);

// interface CountryOption {
//   label: string;
//   value: string;
// }

const FilterSidebar: React.FC<FilterSidebarProps> = ({
  children,
  showFilter, // Default to true to maintain current behavior
  setOpenFilterSidebar,
  availableConditions,
  availableSponsors,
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

  // Get country options using countryList
  // const countryOptions = useMemo(() => countryList().getData(), []);
  // const [country, setCountry] = useState<CountryOption | null>(null);

  // useEffect(() => {
  //   // Set initial country based on selectedCountry prop, the selectedCountry prop is 3 letter code, please use the above countryOptions to convert it to 2 letter code
  //   if (selectedCountry && countryOptions.length > 0) {
  //     // Convert selectedCountry from alpha-3 to alpha-2
  //     const alpha2CountryCode = countries.alpha3ToAlpha2(selectedCountry);
  //     // Find the country option in the list
  //     const countryOption = countryOptions.find(
  //       (c) => c.value === alpha2CountryCode
  //     );
  //     // Set the country state
  //     setCountry(countryOption || null);
  //   }
  // }, [selectedCountry]);

  // Otherwise, return the full component with filter bar
  return (
    <div
      className="flex h-full"
      style={{ marginTop: isMobile ? "44px" : "64px" }}
    >
      {/* Sidebar - Always expanded on desktop, collapsed on mobile */}
      {showFilter && (
        <aside
          className={`bg-white transform transition-all duration-300 ease-in-out w-80 flex flex-col relative z-10 border-r border-gray-200`}
          style={{ height: "calc(100vh - 64px)" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 px-6 h-[72px]">
            <h2 className="text-lg font-semibold text-gray-900 text-[#133882]">
              Filters
            </h2>
            <div className="flex items-center gap-4">
              <button
                onClick={onReset}
                className="text-sm text-[#8FA0C1] hover:underline focus:outline-none"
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
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>
          <div
            className={`bg-white p-6 w-full max-w-sm flex-1 overflow-y-auto`}
          >
            {/* Conditions */}
            {/* <div className="mb-6">
              <label className="block text-sm font-medium text-[#1F4BA4] mb-2">
                Conditions
              </label>
              <div className="relative">
                <select
                  value={selectedCondition}
                  onChange={(e) => onConditionChange?.(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF] appearance-none"
                >
                  {availableConditions?.map((condition) => (
                    <option key={condition} value={condition}>
                      {condition}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div> */}
            <div className="mb-6">
              <label
                htmlFor="condition-input"
                className="block text-sm font-medium text-[#1F4BA4] mb-2"
              >
                Condition
              </label>
              <input
                id="condition-input"
                name="condition"
                type="text"
                placeholder="e.g. Breast Cancer, Diabetes"
                value={selectedCondition}
                onChange={(e) => onConditionChange?.(e.target.value)}
                className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
              />
            </div>

            {/* Sponsor */}
            {/* <div className="mb-6">
              <label className="block text-sm font-medium text-[#1F4BA4] mb-2">
                Sponsor
              </label>
              <div className="relative">
                <select
                  value={selectedSponsor}
                  onChange={(e) => onSponsorChange?.(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF] appearance-none"
                >
                  {availableSponsors?.map((sponsor) => (
                    <option key={sponsor} value={sponsor}>
                      {sponsor}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div> */}
            <div className="mb-6">
              <label
                htmlFor="sponsor-input"
                className="block text-sm font-medium text-[#1F4BA4] mb-2"
              >
                Sponsor
              </label>
              <input
                id="sponsor-input"
                name="sponsor"
                type="text"
                placeholder="e.g. Pfizer, Moderna"
                value={selectedSponsor}
                onChange={(e) => onSponsorChange?.(e.target.value)}
                className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
              />
            </div>

            <div className="mb-6">
              <label
                htmlFor="facility-name-input"
                className="block text-sm font-medium text-[#1F4BA4] mb-2"
              >
                Facility Name
              </label>
              <input
                id="facility-name-input"
                name="facilityName"
                type="text"
                placeholder="Enter Facility Name"
                value={selectedFacilityName}
                onChange={(e) => onFacilityNameChange?.(e.target.value)}
                className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
              />
            </div>

            <div className="mb-6">
              <label
                htmlFor="nct-id-input"
                className="block text-sm font-medium text-[#1F4BA4] mb-2"
              >
                NCT ID
              </label>
              <input
                id="nct-id-input"
                name="nctID"
                type="text"
                placeholder="Enter NCT ID"
                value={selectedNctID}
                onChange={(e) => onNctIDChange?.(e.target.value)}
                className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
              />
            </div>

            {/* Country */}
            {/* <div className="mb-6">
              <label className="block text-sm font-medium text-[#1F4BA4] mb-2">
                Country
              </label>
              <div className="flex flex-col">
                <Select
                  id="country"
                  options={countryOptions}
                  value={country}
                  onChange={(selectedOption) => {
                    setCountry?.(selectedOption as CountryOption);
                    if (selectedOption?.value) {
                      const countryCode = countries.alpha2ToAlpha3(selectedOption.value);
                      onCountryChange?.(countryCode || "");
                    }
                  }}
                  placeholder="Select your country"
                  className="react-select-container"
                  classNamePrefix="react-select"
                  styles={{
                    control: (base: any) => ({
                      ...base,
                      background: "white",
                      borderColor: "#DDDDDD",
                      borderWidth: "1px",
                      borderRadius: "12px",
                      height: "42px",
                      boxShadow: "none",
                      justifyContent: "space-between",
                      paddingRight: "16px",
                      paddingLeft: "16px",
                      fontFamily: "Inter, sans-serif",
                      fontWeight: 400,
                      fontSize: "14px",
                      lineHeight: "100%",
                      letterSpacing: "0%",
                      "&:hover": {
                        borderColor: "#9CA3AF",
                      },
                    }),
                    menu: (base: any) => ({
                      ...base,
                      zIndex: 9999,
                      boxShadow:
                        "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                    }),
                    menuPortal: (base: any) => ({
                      ...base,
                      zIndex: 9999,
                    }),
                    option: (base: any, state: any) => ({
                      ...base,
                      backgroundColor: state.isSelected
                        ? "#EFF6FF"
                        : state.isFocused
                          ? "#F9FAFB"
                          : "white",
                      color: state.isSelected ? "#1E40AF" : "#4B5563",
                      "&:active": {
                        backgroundColor: "#EFF6FF",
                      },
                      fontSize: "0.875rem",
                      padding: "0.5rem 1rem",
                    }),
                    container: (base: any) => ({
                      ...base,
                      fontSize: "14px",
                      fontFamily: "Inter, sans-serif",
                      fontWeight: 400,
                      lineHeight: "100%",
                      letterSpacing: "0%",
                    }),
                    valueContainer: (base: any) => ({
                      ...base,
                      padding: "0",
                    }),
                    dropdownIndicator: (base: any) => ({
                      ...base,
                      padding: "0 8px",
                    }),
                    indicatorSeparator: () => ({
                      display: "none",
                    }),
                  }}
                />
              </div>
            </div> */}

            {/* Location Type Selector */}
            <div className="mb-1">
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
                  ? "Enter city name"
                  : selectedLocationType === "state"
                  ? "Enter state name"
                  : "Enter ZIP code"}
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
              {selectedLocationType === "zip" && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 px-2">
                  Enter a ZIP code
                </p>
              )}
            </div>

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
                className={`w-[119px] h-10 py-3 px-4 rounded-full border border-[#DDDDDD] shadow-[0px_6.51px_14.32px_0px_#0000001A,0px_1.3px_1.3px_0px_#0000001A] bg-blue-600 text-white font-inter font-normal text-[14px] leading-[1] text-center transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  isFiltersLoading ? "opacity-80 cursor-wait" : ""
                }`}
                style={{
                  letterSpacing: 0,
                }}
                type="button"
              >
                {isFiltersLoading ? "Applying..." : "Apply"}
              </button>
            </div>
          </div>
        </aside>
      )}
      {/* Sidebar overlay for mobile - when sidebar is shown on mobile */}
      {isMobile && <div className="fixed inset-0 z-0" aria-hidden="true" />}

      {/* Main content - adjust margin to accommodate sidebar width */}
      <main
        className={`flex-1 transition-all duration-300 ease-in-out`}
        style={{ height: "calc(100vh - 64px)" }}
      >
        {children}
      </main>
    </div>
  );
};

export default FilterSidebar;
