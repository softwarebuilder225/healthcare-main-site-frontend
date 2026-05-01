"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Filter,
  X,
  ChevronDown,
  FlaskConical,
  Building2,
  MapPin,
  Hash,
  Users,
  Layers,
  Globe,
  Network,
  Activity,
} from "lucide-react";
import { websiteGeneralFilterValues } from "@/app/api/common";
import {
  FilterSidebarProps,
  FilterState,
  SelectOption,
} from "@/types/sites/site-finder";
import { updateUrlWithFilters } from "@/utils/urlFilters";
import Button from "@/components/ui/Button";
import FilterTextField from "@/components/ui/table/filter/FilterTextField";
import FilterSelect from "@/components/ui/table/filter/FilterSelect";
import FilterAutocomplete from "@/components/ui/table/filter/FilterAutocomplete";
import FilterSearchableAutocomplete from "@/components/ui/table/filter/FilterSearchableAutocomplete";

// ─── Accordion filter field definitions ────────────────────────────────────
interface FilterFieldDef {
  key: string;
  label: string;
  icon: React.ElementType;
  type: "text" | "text-prefix" | "select" | "autocomplete" | "searchableautocomplete";
  placeholder?: string;
  prefix?: string;
  kitsaOnly?: boolean;
  conditionalOn?: string; // only show when another field has a value
}

const FILTER_FIELD_DEFS: FilterFieldDef[] = [
  {
    key: "condition",
    label: "Condition",
    icon: FlaskConical,
    type: "text",
    placeholder: "Search conditions",
  },
  {
    key: "sponsor",
    label: "Sponsor",
    icon: Building2,
    type: "text",
    placeholder: "Search sponsors",
  },
  {
    key: "facility_name",
    label: "Facility Name",
    icon: MapPin,
    type: "text",
    placeholder: "Search facility name",
  },
  {
    key: "nct_id",
    label: "NCT ID",
    icon: Hash,
    type: "text-prefix",
    placeholder: "e.g. NCT01234567",
    prefix: "#",
  },
  {
    key: "recruitmentStatus",
    label: "Recruitment Status",
    icon: Activity,
    type: "select",
    conditionalOn: "nctID",
  },
  {
    key: "organizationId",
    label: "Organization",
    icon: Users,
    type: "select",
    kitsaOnly: true,
  },
  {
    key: "siteGroups",
    label: "Site Groups",
    icon: Layers,
    type: "autocomplete",
    kitsaOnly: true,
  },
  {
    key: "affiliatedGroups",
    label: "Affiliated Groups",
    icon: Network,
    type: "autocomplete",
  },
  {
    key: "country",
    label: "Country",
    icon: Globe,
    type: "searchableautocomplete",
  },
];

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
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [expandedFilters, setExpandedFilters] = useState<Record<string, boolean>>({});

  // ─── Filter option data ──────────────────────────────────────────────────
  const [organizations, setOrganizations] = useState<SelectOption[]>([]);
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


  // ─── Fetch filter option data ────────────────────────────────────────────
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
      const response = await websiteGeneralFilterValues({ module: "site_finder" });

      const orgOptions: SelectOption[] = (response?.organizations || []).map((org: any) => ({
        value: org.org_id,
        label: org.name,
      }));
      setOrganizations(orgOptions);

      const siteGroupOptions: SelectOption[] = (response?.site_tags || []).map((g: string) => ({
        value: g,
        label: g,
      }));
      setSiteGroups(siteGroupOptions);

      const affiliatedGroupOptions: SelectOption[] = (response?.affiliated_groups || []).map(
        (g: string) => ({ value: g, label: g })
      );
      setAffiliatedGroups(affiliatedGroupOptions);

      setCountries(response?.countries || []);
      setRecruitmentStatuses(response?.recruitment_statuses || []);
    } catch (error) {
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

  useEffect(() => {
    fetchFilterValues();
  }, [fetchFilterValues]);

  // ─── Active org check ────────────────────────────────────────────────────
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
    checkIsKitsa();
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "active-org") checkIsKitsa();
    };
    const handleCustomStorageChange = (e: any) => {
      if (e.detail?.key === "active-org") checkIsKitsa();
    };
    const handleFocus = () => checkIsKitsa();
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

  // ─── Mobile detection ────────────────────────────────────────────────────
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ─── Memoized select values ──────────────────────────────────────────────
  const selectedOrgOption = useMemo(
    () => organizations.find((org) => String(org.value) === String(filterState.organizationId)) || null,
    [organizations, filterState.organizationId]
  );

  const selectedSiteGroups = useMemo(
    () => siteGroups.filter((g) => filterState.siteGroups?.includes(g.value)),
    [siteGroups, filterState.siteGroups]
  );

  const selectedAffiliatedGroups = useMemo(
    () => affiliatedGroups.filter((g) => filterState.affiliatedGroups?.includes(g.value)),
    [affiliatedGroups, filterState.affiliatedGroups]
  );

  const selectedCountries = useMemo(
    () => (filterState.country || []).map((c) => ({ value: c, label: c })),
    [filterState.country]
  );

  const selectedRecruitmentStatus = useMemo(
    () => recruitmentStatuses.find((s) => s.value === filterState.recruitmentStatus) || null,
    [recruitmentStatuses, filterState.recruitmentStatus]
  );

  // ─── Input handlers ──────────────────────────────────────────────────────
  const getTextValue = useCallback(
    (key: string): string => {
      switch (key) {
        case "condition": return filterState.condition || "";
        case "sponsor": return filterState.sponsor || "";
        case "facility_name": return filterState.facilityName || "";
        case "nct_id": return filterState.nctID || "";
        default: return "";
      }
    },
    [filterState]
  );

  const handleTextChange = useCallback(
    (key: string, value: string) => {
      const updates: Partial<FilterState> = {};
      switch (key) {
        case "condition": updates.condition = value; break;
        case "sponsor": updates.sponsor = value; break;
        case "facility_name": updates.facilityName = value; break;
        case "nct_id":
          updates.nctID = value;
          if (!value) updates.recruitmentStatus = "";
          break;
      }
      updateFilterState(updates);
    },
    [updateFilterState]
  );

  const handleSiteGroupsChange = useCallback(
    (selected: any) => updateFilterState({ siteGroups: selected?.map((o: any) => o.value) || [] }),
    [updateFilterState]
  );

  const handleAffiliatedGroupsChange = useCallback(
    (selected: any) => updateFilterState({ affiliatedGroups: selected?.map((o: any) => o.value) || [] }),
    [updateFilterState]
  );

  const handleCountryChange = useCallback(
    (selected: any) => updateFilterState({ country: selected?.map((o: any) => o.value) || [] }),
    [updateFilterState]
  );

  // ─── URL sync ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (isMapView) updateUrlWithFilters(filterState, true);
  }, [filterState, isMapView]);


  // ─── Mobile sidebar toggle ───────────────────────────────────────────────

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => {
      const newState = !prev;
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("filter-sidebar-state-changed", { detail: { isOpen: newState } })
        );
      }
      return newState;
    });
  }, []);

  useEffect(() => {
    const handleToggleFilterSidebar = () => {
      if (isMobile) toggleSidebar();
    };
    window.addEventListener("toggle-filter-sidebar", handleToggleFilterSidebar);
    return () => window.removeEventListener("toggle-filter-sidebar", handleToggleFilterSidebar);
  }, [isMobile, toggleSidebar]);

  useEffect(() => {
    if (!isMobile || !isSidebarOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const sidebar = document.querySelector("[data-filter-sidebar]");
      const toggleButton = document.querySelector("[data-filter-toggle]");
      const sheetOverlay = document.querySelector("[data-sheet-overlay]");
      if (
        sidebar && !sidebar.contains(target) &&
        toggleButton && !toggleButton.contains(target) &&
        !sheetOverlay?.contains(target)
      ) {
        setIsSidebarOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobile, isSidebarOpen]);

  // ─── Accordion toggle ────────────────────────────────────────────────────
  const toggleFilter = useCallback((key: string) => {
    setExpandedFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  // ─── Visible fields ──────────────────────────────────────────────────────
  const visibleFields = useMemo(
    () =>
      FILTER_FIELD_DEFS.filter((field) => {
        if (field.kitsaOnly && !isKitsa) return false;
        if (field.conditionalOn === "nctID" && !filterState.nctID) return false;
        return true;
      }),
    [isKitsa, filterState.nctID]
  );

  // ─── Render individual filter input ──────────────────────────────────────
  const renderFilterInput = (field: FilterFieldDef) => {
    const menuPortalTarget =
      typeof document !== "undefined" ? document.body : undefined;

    if (field.type === "text" || field.type === "text-prefix") {
      return (
        <FilterTextField
          value={getTextValue(field.key)}
          onChange={(val) => handleTextChange(field.key, val)}
          placeholder={field.placeholder}
          prefix={field.type === "text-prefix" ? field.prefix : undefined}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onApply?.();
            }
          }}
        />
      );
    }

    if (field.key === "organizationId") {
      return (
        <FilterSelect
          value={selectedOrgOption}
          onChange={(option: any) =>
            updateFilterState({ organizationId: option?.value || undefined })
          }
          options={organizations}
          isLoading={isLoadingOrgs}
          placeholder="Select Organization"
          isClearable
        />
      );
    }

    if (field.key === "recruitmentStatus") {
      return (
        <FilterSelect
          value={selectedRecruitmentStatus}
          onChange={(option: any) =>
            updateFilterState({ recruitmentStatus: option?.value || "" })
          }
          options={recruitmentStatuses}
          isLoading={isLoadingRecruitmentStatuses}
          placeholder="Select Recruitment Status"
          isClearable
        />
      );
    }

    if (field.key === "siteGroups") {
      return (
        <FilterAutocomplete
          value={selectedSiteGroups}
          onChange={handleSiteGroupsChange}
          options={siteGroups}
          loading={isLoadingSiteGroups}
          placeholder="Select Site Groups"
          isMulti
          menuPortalTarget={menuPortalTarget}
          menuPosition="fixed"
        />
      );
    }

    if (field.key === "affiliatedGroups") {
      return (
        <FilterAutocomplete
          value={selectedAffiliatedGroups}
          onChange={handleAffiliatedGroupsChange}
          options={affiliatedGroups}
          loading={isLoadingAffiliatedGroups}
          placeholder="Select Affiliated Groups"
          isMulti
          menuPortalTarget={menuPortalTarget}
          menuPosition="fixed"
        />
      );
    }

    if (field.key === "country") {
      return (
        <FilterSearchableAutocomplete
          isMulti
          searchableOptions={countries}
          charLimit={2}
          value={selectedCountries}
          onChange={handleCountryChange}
          placeholder="Select Countries"
          isClearable
          isSearchable
        />
      );
    }

    return null;
  };

  // ─── Filter panel content (accordion + bottom) ───────────────────────────
  const FilterPanelContent = () => (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Scrollable accordion — divide-y creates hairline dividers between groups */}
      <div className="flex-1 overflow-y-auto scrollbar-hide-on-idle px-4 py-2 divide-y divide-border/40">
        {visibleFields.map((field) => {
          const isOpen = !!expandedFilters[field.key];
          const IconComp = field.icon;
          return (
            <div key={field.key} className="py-2">
              <button
                onClick={() => toggleFilter(field.key)}
                className="group flex items-center justify-between w-full py-1.5 px-2 -mx-2 rounded-md hover:bg-secondary/50 transition-colors text-left"
              >
                <div className="flex items-center gap-2 text-[12px] font-semibold text-foreground tracking-tight">
                  <span className="text-primary/70 group-hover:text-primary transition-colors">
                    <IconComp className="h-3.5 w-3.5" />
                  </span>
                  {field.label}
                </div>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-muted-foreground/50 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="pt-2 pb-0.5 px-0.5">
                  {renderFilterInput(field)}
                </div>
              )}
            </div>
          );
        })}

        {/* Reset / Apply — sit at the end of the scrollable list */}
        <div className="pt-3 pb-1 flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="flex-1 text-[13px] font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/60"
          >
            Reset
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={isFiltersLoading ? undefined : onApply}
            disabled={isFiltersLoading}
            className={`flex-[1.4] text-[13px] font-semibold tracking-tight px-6 shadow-sm hover:shadow-md ${
              isFiltersLoading ? "opacity-70 cursor-wait" : ""
            }`}
          >
            {isFiltersLoading ? "Applying…" : "Apply Filters"}
          </Button>
        </div>
      </div>

      {/* Register your site — pinned below scroll area */}
      <div className="flex-shrink-0 px-4 py-4 border-t border-border/60 bg-card">
        <div className="text-[13px] font-display font-semibold text-foreground mb-1 tracking-tight">
          Register your site
        </div>
        <p className="text-[11px] text-muted-foreground mb-3 leading-relaxed">
          Can't find your site in our network?
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/register-site")}
          className="w-full h-9 gap-1.5 rounded-full border-0 bg-primary/10 px-4 text-[12px] font-semibold text-primary shadow-none hover:bg-primary/15"
        >
          Register Site
        </Button>
      </div>
    </div>
  );

  // ─── Desktop header ──────────────────────────────────────────────────────
  const SidebarHeader = ({ onClose }: { onClose?: () => void }) => (
    <div className="px-4 py-3 border-b border-border/60 flex items-center justify-between flex-shrink-0">
      <h2 className="font-display font-semibold text-sm text-foreground flex items-center gap-2 tracking-tight">
        <div className="p-1 rounded-md bg-primary/10">
          <Filter className="h-3.5 w-3.5 text-primary" />
        </div>
        Filter Sites
      </h2>
      <div className="flex items-center gap-2">
        <button
          onClick={onReset}
          className="text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          Clear all
        </button>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 hover:bg-muted rounded transition-colors"
            aria-label="Close filters"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div
      className="flex h-full relative"
      style={{ marginTop: isMobile ? "44px" : "64px" }}
    >
      {/* ── Desktop sidebar ─────────────────────────────────────────────── */}
      <aside
        data-filter-sidebar
        className="hidden md:flex shrink-0 bg-card flex-col relative z-10 border-r border-border/60 overflow-hidden"
        style={{ width: "280px", height: "calc(100dvh - 64px)" }}
      >
        {SidebarHeader({})}
        {FilterPanelContent()}
      </aside>

      {/* ── Mobile drawer ───────────────────────────────────────────────── */}
      {isMobile && isSidebarOpen && (
        <>
          <div
            data-sheet-overlay
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={toggleSidebar}
          />
          <aside
            data-filter-sidebar
            className="fixed left-0 top-0 bottom-0 bg-card flex flex-col z-50 w-[300px] md:hidden shadow-xl overflow-hidden"
            style={{
              height: `calc(100dvh - ${isMobile ? "44px" : "64px"})`,
              marginTop: isMobile ? "44px" : "64px",
            }}
          >
            {SidebarHeader({ onClose: toggleSidebar })}
            {FilterPanelContent()}
          </aside>
        </>
      )}

      {/* ── Main content ────────────────────────────────────────────────── */}
      <main
        className="flex-1 min-w-0 overflow-x-hidden relative"
        style={{ height: "calc(100dvh - 64px)" }}
      >
        {children}
      </main>
    </div>
  );
};

export default FilterSidebar;
