"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { Map, Menu, X, Filter } from "lucide-react";
import Select from "@/components/ui/Select";
import Autocomplete from "@/components/ui/Autocomplete";
import SearchableAutocomplete from "@/components/ui/SearchableAutocomplete";
import { websiteGeneralFilterValues } from "@/app/api/common";
import {
  FilterSidebarProps,
  FilterState,
  SelectOption,
} from "@/types/sites/site-finder";
import Button from "@/components/ui/Button";
import { FilterField } from "@/types";
import { updateUrlWithFilters, getMapPositionFromUrl } from "@/utils/urlFilters";

const FilterSidebar: React.FC<FilterSidebarProps> = ({
  children,
  filterState,
  updateFilterState,
  onReset,
  onApply,
  isFiltersLoading,
  isMapView = true,
}) => {
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile sidebar state (collapsed by default)
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [isLoadingOrgs, setIsLoadingOrgs] = useState(false);
  const [siteGroups, setSiteGroups] = useState<SelectOption[]>([]);
  const [isLoadingSiteGroups, setIsLoadingSiteGroups] = useState(false);
  const [affiliatedGroups, setAffiliatedGroups] = useState<SelectOption[]>([]);
  const [isLoadingAffiliatedGroups, setIsLoadingAffiliatedGroups] = useState(false);
  const [countries, setCountries] = useState<string[]>([]);
  const [isLoadingCountries, setIsLoadingCountries] = useState(false);
  const [recruitmentStatuses, setRecruitmentStatuses] = useState<SelectOption[]>([]);
  const [isLoadingRecruitmentStatuses, setIsLoadingRecruitmentStatuses] = useState(false);
  const [isKitsa, setIsKitsa] = useState(false);
  const [mapPreviewPosition, setMapPreviewPosition] = useState<{
    latitude: number;
    longitude: number;
    zoom: number;
  }>(() => {
    // Initialize from URL or localStorage
    let latitude = 41.34;
    let longitude = -101.47;
    let zoom = 4;

    if (typeof window !== "undefined") {
      const mapPosition = getMapPositionFromUrl();
      if (mapPosition?.x && mapPosition?.y && mapPosition?.z) {
        longitude = mapPosition.x;
        latitude = mapPosition.y;
        zoom = mapPosition.z;
      } else {
        const storedBounds = localStorage.getItem("map-bounds");
        if (storedBounds) {
          try {
            const bounds = JSON.parse(storedBounds);
            if (bounds.west && bounds.south && bounds.east && bounds.north) {
              longitude = (bounds.west + bounds.east) / 2;
              latitude = (bounds.south + bounds.north) / 2;
              zoom = bounds.zoom || 8;
            }
          } catch (error) {
            console.error("Error parsing stored map bounds:", error);
          }
        }
      }
    }
    return { latitude, longitude, zoom };
  });

  const DEFAULT_FILTERS: FilterField[] = [
    {
      key: "condition" as keyof FilterState,
      label: "Condition",
      chipLabel: "Condition",
      type: "text" as const,
      value: "",
      placeholder: "Filter Conditions",
    },
    {
      key: "sponsor" as keyof FilterState,
      label: "Sponsor",
      chipLabel: "Sponsor",
      type: "text" as const,
      value: "",
      placeholder: "Filter Sponsors",
    },
    {
      key: "facility_name" as keyof FilterState,
      label: "Facility Name",
      chipLabel: "Facility Name",
      type: "text" as const,
      value: "",
      placeholder: "Filter Facility Name",
    },
    {
      key: "nct_id" as keyof FilterState,
      label: "NCT ID",
      chipLabel: "NCT ID",
      type: "text" as const,
      value: "",
      placeholder: "Filter NCT ID",
    },
    {
      key: "recruitmentStatus" as keyof FilterState,
      label: "Recruitment Status",
      chipLabel: "Recruitment Status",
      type: "select" as const,
      value: "",
      options: [],
    },
    {
      key: "organizationId" as keyof FilterState,
      label: "Organization",
      chipLabel: "Organization",
      type: "select" as const,
      value: "",
      options: [],
    },
    {
      key: "siteGroups" as keyof FilterState,
      label: "Site Groups",
      chipLabel: "Site Groups",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "affiliatedGroups" as keyof FilterState,
      label: "Affiliated Groups",
      chipLabel: "Affiliated Groups",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "country" as keyof FilterState,
      label: "Country",
      chipLabel: "Country",
      type: "searchableautocomplete" as const,
      value: [],
      searchableOptions: [],
      charLimit: 2,
    },
  ];

  // Fetch organizations, site groups, countries, and recruitment statuses from site_finder module
  const hasFetchedFilterValues = useRef(false);
  const fetchFilterValues = useCallback(async () => {
    if (hasFetchedFilterValues.current) return;
    hasFetchedFilterValues.current = true;

    setIsLoadingOrgs(true);
    setIsLoadingSiteGroups(true);
    setIsLoadingAffiliatedGroups(true);
    setIsLoadingCountries(true);
    setIsLoadingRecruitmentStatuses(true);
    try {
      const response = await websiteGeneralFilterValues({
        module: "site_finder",
      });

      // Set organizations
      const orgsData = response?.organizations || [];
      const orgOptions: SelectOption[] = orgsData.map((org: any) => ({
        value: org.org_id,
        label: org.name,
      }));
      setOrganizations(orgOptions);

      // Set site groups
      const siteGroupsData = response?.site_tags || [];
      const siteGroupOptions: SelectOption[] = siteGroupsData.map(
        (group: string) => ({
          value: group,
          label: group,
        })
      );
      setSiteGroups(siteGroupOptions);

      // Set affiliated groups
      const affiliatedGroupsData = response?.affiliated_groups || [];
      const affiliatedGroupOptions: SelectOption[] = affiliatedGroupsData.map(
        (group: string) => ({
          value: group,
          label: group,
        })
      );
      setAffiliatedGroups(affiliatedGroupOptions);

      // Set countries
      const countriesData = response?.countries || [];
      setCountries(countriesData);

      // Set recruitment statuses
      const recruitmentStatusesData = response?.recruitment_statuses || [];
      setRecruitmentStatuses(recruitmentStatusesData);
    } catch (error) {
      // Reset the flag so a retry is possible if the fetch fails
      hasFetchedFilterValues.current = false;
      console.error("Failed to fetch filter values:", error);
    } finally {
      setIsLoadingOrgs(false);
      setIsLoadingSiteGroups(false);
      setIsLoadingAffiliatedGroups(false);
      setIsLoadingCountries(false);
      setIsLoadingRecruitmentStatuses(false);
    }
  }, []);


  // Load organizations, site groups, and countries on mount
  useEffect(() => {
    fetchFilterValues();
  }, [fetchFilterValues]);

  // Determine if active organization is kitsa
  const checkIsKitsa = useCallback(() => {
    try {
      const raw = localStorage.getItem("active-org");
      const obj = raw ? JSON.parse(raw) : null;
      setIsKitsa(obj?.org_type === "kitsa");
    } catch {
      setIsKitsa(false);
    }
  }, []);

  useEffect(() => {
    // Check on mount
    checkIsKitsa();

    // Listen for storage changes (cross-tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "active-org") {
        checkIsKitsa();
      }
    };

    // Listen for custom storage events (same-tab)
    const handleCustomStorageChange = (e: any) => {
      if (e.detail?.key === "active-org") {
        checkIsKitsa();
      }
    };

    // Listen for window focus (in case active-org changed while tab was inactive)
    const handleFocus = () => {
      checkIsKitsa();
    };

    if (typeof window !== "undefined") {
      window.addEventListener("storage", handleStorageChange);
      window.addEventListener("localStorageChange", handleCustomStorageChange);
      window.addEventListener("focus", handleFocus);

      return () => {
        window.removeEventListener("storage", handleStorageChange);
        window.removeEventListener("localStorageChange", handleCustomStorageChange);
        window.removeEventListener("focus", handleFocus);
      };
    }
  }, [checkIsKitsa]);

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

  // Memoized selected affiliated groups
  const selectedAffiliatedGroups = useMemo(
    () =>
      affiliatedGroups.filter((group) =>
        filterState.affiliatedGroups?.includes(group.value)
      ),
    [affiliatedGroups, filterState.affiliatedGroups]
  );

  // Memoized selected countries
  const selectedCountries = useMemo(() => {
    return (filterState.country || []).map((country) => ({
      value: country,
      label: country,
    }));
  }, [filterState.country]);

  // Memoized selected recruitment status
  const selectedRecruitmentStatus = useMemo(() => {
    return recruitmentStatuses.find((s) => s.value === filterState.recruitmentStatus) || null;
  }, [recruitmentStatuses, filterState.recruitmentStatus]);

  const getFieldValue = (fieldKey: string): string => {
    switch (fieldKey) {
      case "condition":
        return filterState.condition || "";
      case "sponsor":
        return filterState.sponsor || "";
      case "facility_name":
        return filterState.facilityName || "";
      case "nct_id":
        return filterState.nctID || "";
      case "organizationId":
        return "";
      case "siteGroups":
        return ""; // This will be handled by the Autocomplete component
      case "country":
        return ""; // This will be handled by the SearchableAutocomplete component
      case "recruitmentStatus":
        return ""; // This will be handled by the Select component
      default:
        return "";
    }
  };

  // Handle input changes with proper mapping - memoized to prevent recreation
  const handleInputChange = useCallback((fieldKey: string, value: string) => {
    const updates: Partial<FilterState> = {};

    switch (fieldKey) {
      case "condition":
        updates.condition = value;
        break;
      case "sponsor":
        updates.sponsor = value;
        break;
      case "facility_name":
        updates.facilityName = value;
        break;
      case "nct_id":
        updates.nctID = value;
        if (!value) updates.recruitmentStatus = "";
        break;
      case "organizationId":
        updates.organizationId = parseInt(value);
        break;
      case "siteGroups":
        // This will be handled by the Autocomplete component
        break;
    }

    updateFilterState(updates);
  }, [updateFilterState]);

  const handleSiteGroupsChange = (selectedOptions: any) => {
    const values = selectedOptions?.map((option: any) => option.value) || [];
    updateFilterState({ siteGroups: values });
  };

  const handleAffiliatedGroupsChange = (selectedOptions: any) => {
    const values = selectedOptions?.map((option: any) => option.value) || [];
    updateFilterState({ affiliatedGroups: values });
  };

  const handleCountryChange = (selectedOptions: any) => {
    const values = selectedOptions?.map((option: any) => option.value) || [];
    updateFilterState({ country: values });
  };

  // Update URL when filters change in map view
  useEffect(() => {
    if (isMapView) {
      updateUrlWithFilters(filterState, true);
    }
  }, [filterState, isMapView]);

  // Update map preview position when URL or localStorage changes
  useEffect(() => {
    if (isMapView) return;

    const updatePosition = () => {
      let latitude = 41.34;
      let longitude = -101.47;
      let zoom = 4;

      const mapPosition = getMapPositionFromUrl();
      if (mapPosition?.x && mapPosition?.y && mapPosition?.z) {
        longitude = mapPosition.x;
        latitude = mapPosition.y;
        zoom = mapPosition.z;
      } else if (typeof window !== "undefined") {
        const storedBounds = localStorage.getItem("map-bounds");
        if (storedBounds) {
          try {
            const bounds = JSON.parse(storedBounds);
            if (bounds.west && bounds.south && bounds.east && bounds.north) {
              longitude = (bounds.west + bounds.east) / 2;
              latitude = (bounds.south + bounds.north) / 2;
              zoom = bounds.zoom || 8;
            }
          } catch (error) {
            console.error("Error parsing stored map bounds:", error);
          }
        }
      }

      setMapPreviewPosition({ latitude, longitude, zoom });
    };

    updatePosition();

    // Listen for URL changes (popstate for back/forward, and custom events)
    if (typeof window !== "undefined") {
      window.addEventListener("popstate", updatePosition);
      // Also listen for hashchange if needed
      window.addEventListener("hashchange", updatePosition);

      return () => {
        window.removeEventListener("popstate", updatePosition);
        window.removeEventListener("hashchange", updatePosition);
      };
    }
  }, [isMapView]);

  // Handle "Show on Map" button click
  const handleShowOnMap = useCallback(() => {
    if (typeof window === "undefined") return;
    const currentSearchParams = new URLSearchParams(window.location.search);
    const searchParams = currentSearchParams.toString()
      ? `?${currentSearchParams.toString()}`
      : "";
    router.push(`/s${searchParams}`);
  }, [router]);

  // Toggle sidebar on mobile
  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => {
      const newState = !prev;
      // Dispatch event to notify parent components
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("filter-sidebar-state-changed", {
            detail: { isOpen: newState },
          })
        );
      }
      return newState;
    });
  }, []);

  // Listen for custom event to toggle sidebar from child components
  useEffect(() => {
    const handleToggleFilterSidebar = () => {
      if (isMobile) {
        toggleSidebar();
      }
    };

    window.addEventListener("toggle-filter-sidebar", handleToggleFilterSidebar);
    return () => {
      window.removeEventListener("toggle-filter-sidebar", handleToggleFilterSidebar);
    };
  }, [isMobile, toggleSidebar]);

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    if (!isMobile || !isSidebarOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const sidebar = document.querySelector('[data-filter-sidebar]');
      const toggleButton = document.querySelector('[data-filter-toggle]');
      const sheetOverlay = document.querySelector('[data-sheet-overlay]');

      if (
        sidebar &&
        !sidebar.contains(target) &&
        toggleButton &&
        !toggleButton.contains(target) &&
        !sheetOverlay?.contains(target)
      ) {
        setIsSidebarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobile, isSidebarOpen]);

  // Filter panel content component (reusable for both desktop and mobile)
  // Using useCallback to prevent recreation on every render
  const FilterPanelContent = useCallback(() => (
    <>
      <div className="bg-white w-full flex-1 overflow-y-auto scrollbar-hide-on-idle flex flex-col">
        <div className="p-4 flex-1">
          {/* Regular filter fields */}
          {DEFAULT_FILTERS.filter((f) => {
            // Exclude organizationId, siteGroups, and affiliatedGroups when not kitsa
            const excludeKeys: string[] = !isKitsa ? ["organizationId", "siteGroups"] : [];
            // Only show Recruitment Status when an NCT ID has been entered
            if (!filterState.nctID) excludeKeys.push("recruitmentStatus");
            return !excludeKeys.includes(f.key);
          }).map((field) => (
            <div key={field.key} className="mb-6">
              <label
                htmlFor={`${field.key}-input`}
                className="block text-sm font-medium text-[#3E3E3E] mb-2"
              >
                {field.label}
              </label>
              {field.key === "organizationId" && isKitsa ? (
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
                  placeholderFontSize="12px"
                />
              ) : field.key === "siteGroups" && isKitsa ? (
                <Autocomplete
                  value={selectedSiteGroups}
                  onChange={handleSiteGroupsChange}
                  options={siteGroups}
                  loading={isLoadingSiteGroups}
                  placeholder="Select Site Groups"
                  isMulti
                  placeholderFontSize="12px"
                  menuPortalTarget={typeof document !== "undefined" ? document.body : undefined}
                  menuPosition="fixed"
                />
              ) : field.key === "affiliatedGroups" ? (
                <Autocomplete
                  value={selectedAffiliatedGroups}
                  onChange={handleAffiliatedGroupsChange}
                  options={affiliatedGroups}
                  loading={isLoadingAffiliatedGroups}
                  placeholder="Select Affiliated Groups"
                  isMulti
                  placeholderFontSize="12px"
                  menuPortalTarget={typeof document !== "undefined" ? document.body : undefined}
                  menuPosition="fixed"
                />
              ) : field.key === "country" ? (
                <SearchableAutocomplete
                  isMulti
                  searchableOptions={countries}
                  charLimit={2}
                  value={selectedCountries}
                  onChange={handleCountryChange}
                  placeholder="Select Countries"
                  className="w-full"
                  isClearable={true}
                  isSearchable={true}
                />
              ) : field.key === "recruitmentStatus" ? (
                <Select
                  value={selectedRecruitmentStatus}
                  onChange={(option: any) =>
                    updateFilterState({
                      recruitmentStatus: option?.value || "",
                    })
                  }
                  options={recruitmentStatuses}
                  isLoading={isLoadingRecruitmentStatuses}
                  placeholder="Select Recruitment Status"
                  isClearable
                  placeholderFontSize="12px"
                />
              ) : (
                <input
                  key={`input-${field.key}`}
                  id={`${field.key}-input`}
                  name={field.key}
                  type="text"
                  placeholder={field.placeholder}
                  value={getFieldValue(field.key)}
                  onChange={(e) => handleInputChange(field.key, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      onApply?.();
                    }
                  }}
                  className="w-full px-3 py-2 text-base rounded-lg border-2 border-[#E2E2E2] bg-white text-gray-900 placeholder-gray-400 placeholder:text-sm hover:border-gray-400 focus:outline-none focus:border-[#3395FF] focus:ring-4 focus:ring-[#3395FF]/15 transition-colors"
                />
              )}
            </div>
          ))}

          {/* Action Buttons */}
          <div className="flex flex-row gap-3 mt-6">
            <button
              onClick={() => {
                onReset?.();
              }}
              className="flex-1 h-10 py-3 px-4 rounded-full border border-[#DDDDDD] shadow-[0px_6.51px_14.32px_0px_#0000001A,0px_1.3px_1.3px_0px_#0000001A] bg-white text-gray-700 font-inter font-normal text-[14px] leading-[1] text-center transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200"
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
              className={`flex-1 h-10 py-3 px-4 rounded-full border border-[#DDDDDD] shadow-[0px_6.51px_14.32px_0px_#0000001A,0px_1.3px_1.3px_0px_#0000001A] bg-[#1677FF] text-white font-inter font-normal text-[14px] leading-[1] text-center transition-colors hover:bg-[#1677FF] focus:outline-none focus:ring-2 focus:ring-blue-500 ${isFiltersLoading ? "opacity-80 cursor-wait" : ""
                }`}
              style={{
                letterSpacing: 0,
              }}
              type="button"
            >
              {isFiltersLoading ? "Applying..." : "Apply"}
            </button>
          </div>

          {/* Enhanced Register Site Section */}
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
      </div>
    </>
  ), [
    isKitsa,
    selectedOrgOption,
    organizations,
    isLoadingOrgs,
    selectedSiteGroups,
    siteGroups,
    isLoadingSiteGroups,
    selectedAffiliatedGroups,
    affiliatedGroups,
    isLoadingAffiliatedGroups,
    handleAffiliatedGroupsChange,
    selectedCountries,
    countries, selectedRecruitmentStatus,
    recruitmentStatuses,
    isLoadingRecruitmentStatuses, isFiltersLoading,
    onReset,
    onApply,
    updateFilterState,
    handleSiteGroupsChange,
    handleAffiliatedGroupsChange,
    handleCountryChange,
    handleInputChange,
    getFieldValue,
    router,
  ]);

  return (
    <div
      className="flex h-full relative"
      style={{ marginTop: isMobile ? "44px" : "64px" }}
    >
      {/* Desktop Sidebar - Always visible on desktop, hidden on mobile */}
      <aside
        data-filter-sidebar
        className={`hidden md:flex shrink-0 min-w-[260px] bg-white flex-col relative z-10 border-r border-gray-200 overflow-hidden`}
        style={{
          width: "260px",
          height: `calc(100dvh - 64px)`,
        }}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-4 h-[60px]">
          <h2 className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Filters
          </h2>
        </div>
        {FilterPanelContent()}
      </aside>

      {/* Mobile Sheet/Drawer - Only visible on mobile when open */}
      {isMobile && isSidebarOpen && (
        <>
          {/* Overlay backdrop */}
          <div
            data-sheet-overlay
            className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
            onClick={toggleSidebar}
          />
          {/* Drawer */}
          <aside
            data-filter-sidebar
            className="fixed left-0 top-0 bottom-0 bg-white flex flex-col z-50 w-[300px] md:hidden shadow-xl"
            style={{
              height: `calc(100dvh - ${isMobile ? "44px" : "64px"})`,
              marginTop: isMobile ? "44px" : "64px",
            }}
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-4 h-[60px]">
              <h2 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filters
              </h2>
              <button
                onClick={toggleSidebar}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
                aria-label="Close filters"
              >
                <X className="w-5 h-5 text-gray-700" />
              </button>
            </div>
            {FilterPanelContent()}
          </aside>
        </>
      )}

      {/* Main content */}
      <main className={`flex-1 min-w-0 overflow-x-hidden relative`} style={{ height: "calc(100dvh - 64px)" }}>
        {/* Mobile Toggle Button - Only visible on mobile when sidebar is closed */}
        {children}
      </main>
    </div>
  );
};

export default FilterSidebar;
