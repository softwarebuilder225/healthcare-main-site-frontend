import React from "react";
import { X } from "lucide-react";
import Button from "@/components/ui/Button";
import { FilterField } from "@/types";

type LeftDrawerProps = {
  loading: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  filters: FilterField[];
  onChange: (filters: FilterField[]) => void;
  onApply: () => void;
  onReset: () => void;
  locationType: string;
  setLocationType: (locationType: string) => void;
  setShowSiteRegisterModal: (open: boolean) => void;
};

export function LeftDrawer({
  loading,
  open,
  setOpen,
  filters,
  onChange,
  onApply,
  onReset,
  locationType,
  setLocationType,
  setShowSiteRegisterModal,
}: LeftDrawerProps) {
  return (
    open && (
      <aside
        className={`bg-white transform transition-all duration-300 ease-in-out w-80 flex flex-col relative z-10 border-r border-gray-200 max-md:absolute max-md:z-[50]`}
        style={{ height: "calc(100vh - 64px)" }}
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
                setOpen(false);
              }}
              aria-label="Close filters"
              className="ml-2 text-gray-400 hover:text-gray-600 focus:outline-none"
              type="button"
            >
              <span className="sr-only">Close</span>
              <X size={18} />
            </button>
          </div>
        </div>

        <div className={`bg-white p-6 w-full max-w-sm flex-1 overflow-y-auto`}>
          {filters
            .filter((f) => !["state", "city", "zip"].includes(f.key))
            .map((filter, idx) => (
              <div key={filter.key} className={`mb-6`}>
                <label
                  htmlFor={`${filter.key}-input`}
                  className="block text-sm font-medium text-[#3E3E3E] mb-2"
                >
                  {filter.label}
                </label>
                <input
                  id={`${filter.key}-input`}
                  name={filter.key}
                  type="text"
                  placeholder={filter.placeholder}
                  value={filter.value}
                  onChange={(e) => {
                    const newFilters = [...filters];
                    newFilters[idx].value = e.target.value;
                    onChange(newFilters);
                  }}
                  className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 placeholder:text-sm focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
                />
              </div>
            ))}
          {/* <div className="mb-1">
            <label className="block text-sm font-medium text-[#3E3E3E] mb-2">
              Location Filters
            </label>
            <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              <button
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${locationType === "state"
                  ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
                  : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
                  }`}
                onClick={() => setLocationType("state")}
              >
                State
              </button>
              <button
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${locationType === "city"
                  ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
                  : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
                  }`}
                onClick={() => setLocationType("city")}
              >
                City
              </button>
              <button
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${locationType === "zip"
                  ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
                  : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
                  }`}
                onClick={() => setLocationType("zip")}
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
              {locationType === "city"
                ? "Enter City"
                : locationType === "state"
                  ? "Enter State"
                  : "Enter ZIP"}
            </label>
            <input
              id="location-input"
              type="text"
              value={filters.find((f) => f.key === locationType)?.value}
              onChange={(e) => {
                const newFilters = [...filters];
                // Reset all location type values first
                newFilters.forEach((filter) => {
                  if (["state", "city", "zip"].includes(filter.key)) {
                    filter.value = "";
                  }
                });
                // Set the value for the current location type
                const locationFilter = newFilters.find(
                  (f) => f.key === locationType
                );
                if (locationFilter) {
                  locationFilter.value = e.target.value;
                }
                onChange(newFilters);
              }}
              placeholder={
                locationType === "city"
                  ? "e.g. San Francisco"
                  : locationType === "state"
                    ? "e.g. California"
                    : "e.g. 94103"
              }
              className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 placeholder:text-sm focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
            />
          </div> */}
          <div className="flex gap-4 mt-10">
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
              onClick={onApply}
              disabled={loading}
              className={`w-[119px] h-10 py-3 px-4 rounded-full border border-[#DDDDDD] shadow-[0px_6.51px_14.32px_0px_#0000001A,0px_1.3px_1.3px_0px_#0000001A] bg-blue-600 text-white font-inter font-normal text-[14px] leading-[1] text-center transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 ${loading ? "opacity-80 cursor-wait" : ""
                }`}
              style={{
                letterSpacing: 0,
              }}
              type="button"
            >
              {loading ? "Applying..." : "Apply"}
            </button>
          </div>
          <div className="mt-6 relative overflow-hidden border border-[#DDDDDD] rounded-[16px] shadow-xl">
              <div className="relative bg-white rounded-2xl p-5 backdrop-blur-xl bg-opacity-95">
                <div className="relative z-10">
                  {/* Content */}
                  <div className="mb-4">
                    <h3 className="text-base font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-1">
                      Register Site
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Cannot find the Site you are looking for:
                    </p>
                  </div>
                  
                  {/* Button */}
                  <Button
                    title="Register Site"
                    onClick={() => setShowSiteRegisterModal(true)}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
        </div>
      </aside>
    )
  );
}
