import React, { useState, useEffect, useCallback, useMemo } from "react";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import Select from "@/components/ui/Select";
import Autocomplete from "@/components/ui/Autocomplete";
import { websiteGeneralFilterValues } from "@/app/api/common";
import Button from "@/components/ui/Button";
import { FilterState, SelectOption } from "@/types/sites/site-finder";

type LeftDrawerProps = {
  loading: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  filterState: FilterState;
  updateFilterState: (updates: Partial<FilterState>) => void;
  onApply: () => void;
  onReset: () => void;
};

export function LeftDrawer({
  loading,
  open,
  setOpen,
  filterState,
  updateFilterState,
  onApply,
  onReset,
}: LeftDrawerProps) {
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [isLoadingOrgs, setIsLoadingOrgs] = useState(false);
  const [siteGroups, setSiteGroups] = useState<SelectOption[]>([]);
  const [isLoadingSiteGroups, setIsLoadingSiteGroups] = useState(false);
  const [isKitsa, setIsKitsa] = useState(false);

  // Fetch organizations
  const fetchOrganizations = useCallback(async () => {
    if (organizations.length > 0) return; // Already loaded

    setIsLoadingOrgs(true);
    try {
      const response = await websiteGeneralFilterValues({
        module: "all_org_list",
      });

      const orgsData = response?.organizations || [];
      const orgOptions: SelectOption[] = orgsData.map((org: any) => ({
        value: org.org_id,
        label: org.name,
      }));

      setOrganizations(orgOptions);
    } catch (error) {
      console.error("Failed to fetch organizations:", error);
    } finally {
      setIsLoadingOrgs(false);
    }
  }, [organizations.length]);

  // Fetch site groups
  const fetchSiteGroups = useCallback(async () => {
    if (siteGroups.length > 0) return; // Already loaded

    setIsLoadingSiteGroups(true);
    try {
      const response = await websiteGeneralFilterValues({
        module: "site_curation_dashboard",
      });

      const siteGroupsData = response?.site_tags || [];
      const siteGroupOptions: SelectOption[] = siteGroupsData.map(
        (group: string) => ({
          value: group,
          label: group,
        })
      );

      setSiteGroups(siteGroupOptions);
    } catch (error) {
      console.error("Failed to fetch site groups:", error);
    } finally {
      setIsLoadingSiteGroups(false);
    }
  }, [siteGroups.length]);

  // Load organizations and site groups on mount
  useEffect(() => {
    fetchOrganizations();
    fetchSiteGroups();
  }, [fetchOrganizations, fetchSiteGroups]);

  // Determine if active organization is kitsa
  useEffect(() => {
    try {
      const raw = localStorage.getItem("active-org");
      const obj = raw ? JSON.parse(raw) : null;
      setIsKitsa(obj?.org_type === "kitsa");
    } catch {
      setIsKitsa(false);
    }
  }, []);

  // Memoized selected organization option
  const selectedOrgOption = useMemo(() => {
    return (
      organizations.find((org) => org.value === filterState.organizationId) ||
      null
    );
  }, [organizations, filterState.organizationId]);

  // Memoized selected site groups
  const selectedSiteGroups = useMemo(
    () =>
      siteGroups.filter((group) =>
        filterState.siteGroups?.includes(group.value)
      ),
    [siteGroups, filterState.siteGroups]
  );

  const handleLocationTypeChange = (locationType: "state" | "city" | "zip") => {
    updateFilterState({
      locationType,
      locationValue: "", // Reset location value when type changes
    });
  };

  const handleSiteGroupsChange = (selectedOptions: any) => {
    const values = selectedOptions?.map((option: any) => option.value) || [];
    updateFilterState({ siteGroups: values });
  };

  const router = useRouter();

  return (
    open && (
      <aside
        className={`bg-white transform transition-all duration-300 ease-in-out w-80 flex flex-col relative z-10 border-r border-gray-200 max-md:absolute max-md:z-[50]`}
        style={{ height: "calc(100vh - 64px)" }}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-6 h-[72px]">
          <h2 className="text-lg font-semibold text-[#3E3E3E]">Filters</h2>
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
          {/* Condition Filter */}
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
              value={filterState.condition || ""}
              onChange={(e) => updateFilterState({ condition: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onApply?.();
                }
              }}
              maxLength={255}
              className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 placeholder:text-sm focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
            />
          </div>

          {/* Sponsor Filter */}
          <div className="mb-6">
            <label
              htmlFor="sponsor-input"
              className="block text-sm font-medium text-[#3E3E3E] mb-2"
            >
              Sponsor
            </label>
            <input
              id="sponsor-input"
              name="sponsor"
              type="text"
              placeholder="Filter Sponsors"
              value={filterState.sponsor || ""}
              onChange={(e) => updateFilterState({ sponsor: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onApply?.();
                }
              }}
              maxLength={255}
              className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 placeholder:text-sm focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
            />
          </div>

          {/* Facility Name Filter */}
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
              value={filterState.facilityName || ""}
              onChange={(e) =>
                updateFilterState({ facilityName: e.target.value })
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onApply?.();
                }
              }}
              maxLength={255}
              className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 placeholder:text-sm focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
            />
          </div>

          {/* NCT ID Filter */}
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
              value={filterState.nctID || ""}
              onChange={(e) => updateFilterState({ nctID: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onApply?.();
                }
              }}
              maxLength={255}
              className="w-full px-3 py-2 border border-[#DDDDDD] rounded-[12px] bg-white text-gray-900 placeholder-gray-400 placeholder:text-sm focus:outline-none focus:ring-[#9CA3AF] focus:border-[#9CA3AF]"
            />
          </div>

          {/* Organization Filter - only for kitsa orgs */}
          {isKitsa && (
            <div className="mb-6">
              <label
                htmlFor="organization-id-input"
                className="block text-sm font-medium text-[#3E3E3E] mb-2"
              >
                Organization
              </label>
              <Select
                value={selectedOrgOption}
                onChange={(option: any) =>
                  updateFilterState({
                    organizationId: option?.value || undefined,
                  })
                }
                options={organizations}
                isLoading={isLoadingOrgs}
                placeholder="Select Organization"
                isClearable
              />
            </div>
          )}

          {/* Site Groups Filter - only for kitsa orgs */}
          {isKitsa && (
            <div className="mb-6">
              <label
                htmlFor="site-groups-input"
                className="block text-sm font-medium text-[#3E3E3E] mb-2"
              >
                Site Groups
              </label>
              <Autocomplete
                value={selectedSiteGroups}
                onChange={handleSiteGroupsChange}
                options={siteGroups}
                loading={isLoadingSiteGroups}
                placeholder="Select Site Groups"
                isMulti
              />
            </div>
          )}

          {/* Location Filters */}
          {/* <div className="mb-1">
            <label className="block text-sm font-medium text-[#3E3E3E] mb-2">
              Location Filters
            </label>
            <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              <button
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${filterState.locationType === "state"
                  ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
                  : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
                  }`}
                onClick={() => handleLocationTypeChange("state")}
                type="button"
              >
                State
              </button>
              <button
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${filterState.locationType === "city"
                  ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
                  : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
                  }`}
                onClick={() => handleLocationTypeChange("city")}
                type="button"
              >
                City
              </button>
              <button
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${filterState.locationType === "zip"
                  ? "bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400"
                  : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
                  }`}
                onClick={() => handleLocationTypeChange("zip")}
                type="button"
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
              {filterState.locationType === "city"
                ? "Enter City"
                : filterState.locationType === "state"
                  ? "Enter State"
                  : "Enter ZIP"}
            </label>
            <input
              id="location-input"
              type="text"
              value={filterState.locationValue || ""}
              onChange={(e) => updateFilterState({ locationValue: e.target.value })}
              placeholder={
                filterState.locationType === "city"
                  ? "e.g. San Francisco"
                  : filterState.locationType === "state"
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
              className={`w-[119px] h-10 py-3 px-4 rounded-full border border-[#DDDDDD] shadow-[0px_6.51px_14.32px_0px_#0000001A,0px_1.3px_1.3px_0px_#0000001A] bg-[#1677FF] text-white font-inter font-normal text-[14px] leading-[1] text-center transition-colors hover:bg-[#1677FF] focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                loading ? "opacity-80 cursor-wait" : ""
              }`}
              style={{
                letterSpacing: 0,
              }}
              type="button"
            >
              {loading ? "Applying..." : "Apply"}
            </button>
          </div>
          <div className="flex mt-4 overflow-hidden border border-[#DDDDDD] rounded-[16px] shadow-xl">
            <div className="relative bg-[#F9FAFC] rounded-2xl p-5 backdrop-blur-xl bg-opacity-95">
              <div className="relative z-10">
                {/* Content */}
                <div className="mb-4">
                  <h3 className="text-base text-start text-[#133882] font-bold bg-clip-text mb-1">
                    Register Site
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Can't find the site you're looking for?
                  </p>
                </div>

                {/* Button */}
                <Button
                  title="Register Site"
                  variant="secondary"
                  onClick={() => router.push(`/register-site`)}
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
