"use client";

import React, { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";

interface FilterSidebarProps {
  children: React.ReactNode;
  setOpenFilterSidebar: (open: boolean) => void; // Function to control sidebar visibility
  showFilter?: boolean; // New prop to control whether to show the filter or not
  conditions?: string[];
  studyPhases?: string[];
  countries?: string[];
  selectedCondition?: string;
  selectedStudyPhase?: string;
  selectedCountry?: string;
  selectedState?: string;
  onConditionChange?: (condition: string) => void;
  onStudyPhaseChange?: (phase: string) => void;
  onCountryChange?: (country: string) => void;
  onStateChange?: (state: string) => void;
  onReset?: () => void;
  onApply?: () => void;
  className?: string;
}

const FilterSidebar: React.FC<FilterSidebarProps> = ({
  children,
  showFilter = true, // Default to true to maintain current behavior
  setOpenFilterSidebar,
  conditions = ["All", "Breast Cancer", "Diabetes"],
  studyPhases = ["All"],
  countries = ["Select a country", "United States", "Canada", "United Kingdom", "Germany", "France"],
  selectedCondition = "All",
  selectedStudyPhase = "All",
  selectedCountry = "Select a country",
  selectedState = "",
  onConditionChange,
  onStudyPhaseChange,
  onCountryChange,
  onStateChange,
  onReset,
  onApply,
  className = "",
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

  // Otherwise, return the full component with filter bar
  return (
    <div className="flex h-full" style={{ marginTop: isMobile ? "44px" : "64px", }}>
      {/* Sidebar - Always expanded on desktop, collapsed on mobile */}
      {showFilter && (
        <aside
          className={`bg-white transform transition-all duration-300 ease-in-out w-80 flex flex-col relative z-10`}
          style={{ boxShadow: "rgb(0 0 0 / 8%) 1px 0 0", height: "calc(100vh - 64px)" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 px-6 h-[72px]">
            <h2 className="text-lg font-semibold text-gray-900 text-[#133882]">Filters</h2>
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
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
          <div className={`bg-white border-none rounded-lg p-6 w-full max-w-sm flex-1 overflow-y-auto ${className}`}>
            {/* Conditions */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-[#1F4BA4] mb-2">
                Conditions
              </label>
              <div className="relative">
                <select
                  value={selectedCondition}
                  onChange={(e) => onConditionChange?.(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF] appearance-none"
                >
                  {conditions.map((condition) => (
                    <option key={condition} value={condition}>
                      {condition}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Study Phase */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-[#1F4BA4] mb-2">
                Study Phase
              </label>
              <div className="relative">
                <select
                  value={selectedStudyPhase}
                  onChange={(e) => onStudyPhaseChange?.(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF] appearance-none"
                >
                  {studyPhases.map((phase) => (
                    <option key={phase} value={phase}>
                      {phase}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Country */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-[#1F4BA4] mb-2">
                Country
              </label>
              <div className="relative">
                <select
                  value={selectedCountry}
                  onChange={(e) => onCountryChange?.(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF] appearance-none text-gray-400"
                >
                  {countries.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* State */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-[#1F4BA4] mb-2">
                State
              </label>
              <input
                type="text"
                placeholder="Enter state name"
                value={selectedState}
                onChange={(e) => onStateChange?.(e.target.value)}
                className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 mt-16">
              <button
                onClick={onReset}
                className="w-[119px] h-10 py-3 px-4 rounded-full border border-[#DDDDDD] shadow-[0px_6.51px_14.32px_0px_#0000001A,0px_1.3px_1.3px_0px_#0000001A] bg-white text-gray-700 font-inter font-normal text-[14px] leading-[1] text-center transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200"
                style={{
                  letterSpacing: 0,
                }}
                type="button"
              >
                Reset
              </button>
              <button
                onClick={onApply}
                className="w-[119px] h-10 py-3 px-4 rounded-full border border-[#DDDDDD] shadow-[0px_6.51px_14.32px_0px_#0000001A,0px_1.3px_1.3px_0px_#0000001A] bg-blue-600 text-white font-inter font-normal text-[14px] leading-[1] text-center transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                style={{
                  letterSpacing: 0,
                }}
                type="button"
              >
                Apply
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