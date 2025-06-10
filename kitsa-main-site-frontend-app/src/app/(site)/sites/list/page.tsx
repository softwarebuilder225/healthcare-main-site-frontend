"use client";

import { useState, useEffect } from "react";
import { getPositionStyles } from "../utils";
import FilterMenu from "@/components/Sites/FilterMenu";
import FilterSidebar from "@/components/Sites/FilterSidebar";
import ListView from "./ListView";

/**
 * Client component wrapper that creates a static height for the main content area
 * based on the header height
 */
export default function SiteFinderListView() {
  // Available states for FilterMenu integration
  const [availableConditions] = useState<string[]>([
    "All",
    "Breast Cancer",
    "Diabetes",
  ]);
  const [availableSponsors] = useState<string[]>(["All"]);

  // Filter states - managed at parent level for synchronization
  const [openFilterSidebar, setOpenFilterSidebar] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [condition, setCondition] = useState<string>("");
  const [sponsor, setSponsor] = useState<string>("");
  const [facilityName, setFacilityName] = useState<string>("");
  const [nctID, setNctID] = useState<string>("");
  const [locationType, setLocationType] = useState<"state" | "city" | "zip">(
    "state"
  );
  const [locationValue, setLocationValue] = useState<string>("");

  // NLQ search loading state
  // const [isNlqSearchLoading, setIsNlqSearchLoading] = useState<boolean>(false);

  // Other existing states
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [filterMetadata, setFilterMetadata] = useState<any>(null);
  const [isFiltersLoading, setIsFiltersLoading] = useState<boolean>(false);

  const positionStyles = getPositionStyles(isMobile);

  // Check if the screen is mobile-sized
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint in Tailwind
    };

    // Initial check
    checkIfMobile();

    // Add event listener for window resize
    window.addEventListener("resize", checkIfMobile);

    // Clean up
    return () => window.removeEventListener("resize", checkIfMobile);
  }, []);

  // Update condition and sponsor from filter metadata when it changes
  useEffect(() => {
    if (filterMetadata) {
      const url = new URL(window.location.href);

      // Update condition if it exists in applied filters
      if (
        filterMetadata?.conditions &&
        filterMetadata?.conditions?.length > 0
      ) {
        setCondition(filterMetadata.conditions[0]);
        url.searchParams.set("condition", filterMetadata.conditions[0]);
      } else {
        url.searchParams.delete("condition");
      }

      // Update sponsor if it exists in applied filters
      if (filterMetadata?.sponsors && filterMetadata?.sponsors.length > 0) {
        setSponsor(filterMetadata.sponsors[0]);
        url.searchParams.set("sponsor", filterMetadata.sponsors[0]);
      } else {
        url.searchParams.delete("sponsor");
      }

      // Update FacilityName if it exists in applied filters
      if (filterMetadata?.facility_name) {
        setFacilityName(filterMetadata.facility_name);
        url.searchParams.set("facility_name", filterMetadata.facility_name);
      } else {
        url.searchParams.delete("facility_name");
      }

      // Update NCT ID if it exists in applied filters
      if (filterMetadata?.nct_id) {
        setNctID(filterMetadata.nct_id);
        url.searchParams.set("nct_id", filterMetadata.nct_id);
      } else {
        url.searchParams.delete("nct_id");
      }

      if (filterMetadata?.state) {
        setLocationType("state");
        setLocationValue(filterMetadata.state);
      } else if (filterMetadata?.city) {
        setLocationType("city");
        setLocationValue(filterMetadata.city);
      } else if (filterMetadata?.zip) {
        setLocationType("zip");
        setLocationValue(filterMetadata.zip);
      }

      setTimeout(() => {
        if (locationType && locationValue) {
          url.searchParams.set("location-type", locationType);
          url.searchParams.set("location-value", locationValue);
        } else {
          url.searchParams.delete("location-type", locationType);
          url.searchParams.delete("location-value", locationValue);
        }
      }, 100);

      window.history.replaceState({}, "", url.toString());
    }
  }, [filterMetadata]);

  // Add a function to load filters from URL parameters on page load
  const loadFiltersFromURL = () => {
    // Get URL parameters
    const params = new URLSearchParams(window.location.search);

    console.log("Loading filters from URL parameters:", params.toString());

    // Get filter values from URL
    const conditionParam = params.get("condition");
    const sponsorParam = params.get("sponsor");
    const facilityNameParam = params.get("facility_name");
    const nctIDParam = params.get("nct_id");
    const locationTypeParam = params.get("location-type");
    const locationValueParam = params.get("location-value");

    if (conditionParam) {
      setCondition(conditionParam);
    }

    if (sponsorParam) {
      setSponsor(sponsorParam);
    }

    if (facilityNameParam) {
      setFacilityName(facilityNameParam);
    }

    if (nctIDParam) {
      setNctID(nctIDParam);
    }

    if (locationTypeParam) {
      setLocationType(locationTypeParam as "state" | "city" | "zip");
    }

    if (locationValueParam) {
      setLocationValue(locationValueParam);
    }

    window.dispatchEvent(new CustomEvent("apply-filters-list"));
  };

  // Add useEffect to load filters from URL on initial page load
  useEffect(() => {
    loadFiltersFromURL();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Add/modify this function to update URL with all filter parameters
  const updateURLWithFilters = () => {
    // Create a new URL object from the current location
    const url = new URL(window.location.href);

    // Update URL with condition if it exists
    if (condition.trim()) {
      url.searchParams.set("condition", condition);
    } else {
      url.searchParams.delete("condition");
    }

    // Update URL with sponsor if it exists
    if (sponsor.trim()) {
      url.searchParams.set("sponsor", sponsor);
    } else {
      url.searchParams.delete("sponsor");
    }

    // Update URL with facilityName if it exists
    if (facilityName.trim()) {
      url.searchParams.set("facility_name", facilityName);
    } else {
      url.searchParams.delete("facility_name");
    }

    // Update URL with NCT ID if it exists
    if (nctID.trim()) {
      url.searchParams.set("nct_id", nctID);
    } else {
      url.searchParams.delete("nct_id");
    }

    // Update URL with location information if it exists
    if (locationType.trim() && locationValue) {
      url.searchParams.set("location-type", locationType);
      url.searchParams.set("location-value", locationValue);
    } else {
      url.searchParams.delete("location-type");
      url.searchParams.delete("location-value");
    }

    // Update browser history without reloading the page
    window.history.replaceState({}, "", url.toString());

    console.log("Updated URL with filters:", url.toString());
  };

  // Modify the handleApplyFilters function to update URL parameters
  const handleApplyFilters = () => {
    // Create filter object
    const filterData: any = {};

    // Add condition filter if provided
    if (condition.trim()) {
      filterData.condition = condition.trim();
    }

    // Add sponsor filter if provided
    if (sponsor.trim()) {
      filterData.sponsor = sponsor.trim();
    }

    // Add facilityName filter if provided
    if (facilityName.trim()) {
      filterData.facilityName = facilityName.trim();
    }

    // Add NCT ID filter if provided
    if (nctID.trim()) {
      filterData.nctID = nctID.trim();
    }

    // Add location filter if provided
    if (locationValue.trim() && locationType) {
      filterData.locationType = locationType.trim();
      filterData.locationValue = locationValue.trim();
    }

    // Log the filters being applied
    console.log("Applying filters:", filterData);

    // Update URL with current filter values
    updateURLWithFilters();

    // Dispatch an event to apply all filters
    const filterEvent = new CustomEvent("apply-filters-list", {
      detail: filterData,
    });
    window.dispatchEvent(filterEvent);
  };

  const resetFilter = () => {
    // Clear all filter fields
    setCondition("");
    setSponsor("");
    setLocationType("state");
    setLocationValue("");

    // Clear URL parameters
    const url = new URL(window.location.href);
    url.searchParams.delete("condition");
    url.searchParams.delete("sponsor");
    url.searchParams.delete("facility_name");
    url.searchParams.delete("nct_id");
    url.searchParams.delete("location-type");
    url.searchParams.delete("location-value");
    url.searchParams.delete("west");
    url.searchParams.delete("south");
    url.searchParams.delete("east");
    url.searchParams.delete("north");
    window.history.replaceState({}, "", url.toString());

    // Dispatch an event to clear all filters
    window.dispatchEvent(new CustomEvent(`list-filters-cleared`));
  };

  return (
    <FilterSidebar
      showFilter={openFilterSidebar}
      setOpenFilterSidebar={setOpenFilterSidebar}
      availableConditions={availableConditions}
      availableSponsors={availableSponsors}
      selectedCondition={condition}
      selectedSponsor={sponsor}
      selectedFacilityName={facilityName}
      selectedNctID={nctID}
      selectedLocationType={locationType}
      selectedLocationValue={locationValue}
      onConditionChange={setCondition}
      onSponsorChange={setSponsor}
      onFacilityNameChange={setFacilityName}
      onNctIDChange={setNctID}
      onLocationTypeChange={(value: string) =>
        setLocationType(value as "state" | "city" | "zip")
      }
      onLocationValueChange={setLocationValue}
      onReset={resetFilter}
      onApply={handleApplyFilters}
      isFiltersLoading={isFiltersLoading}
    >
      {/* FilterMenu component with fixed position at the top and enhanced props */}
      <div
        className="w-full"
        style={{
          height: "72px", // Fixed height as specified
        }}
      >
        <FilterMenu
          selectedCondition={condition}
          selectedSponsor={sponsor}
          selectedFacilityName={facilityName}
          selectedNctID={nctID}
          selectedLocationValue={locationValue}
          isFiltersLoading={isFiltersLoading}
          openFilterSidebar={openFilterSidebar}
          setOpenFilterSidebar={setOpenFilterSidebar}
          isMapView={false}
          isListView={true}
        />
      </div>

      <div className="relative">
        <div
            className={`absolute left-0 right-0 top-0 z-30 bg-white dark:bg-gray-800 list-modal list-open"
            }`}
            style={{
              ...positionStyles,
            }}
          >
            <ListView
              searchQuery={searchQuery}
              condition={condition}
              sponsor={sponsor}
              facilityName={facilityName}
              nctID={nctID}
              locationType={locationType}
              locationValue={locationValue}
              setSearchQuery={setSearchQuery}
              setCondition={setCondition}
              setSponsor={setSponsor}
              setFacilityName={setFacilityName}
              setNctID={setNctID}
              setLocationType={(value) =>
                setLocationType(value as "state" | "city" | "zip")
              }
              setLocationValue={setLocationValue}
              setFilterMetadata={setFilterMetadata}
              setIsFiltersLoading={setIsFiltersLoading}
            />
          </div>
      </div>
    </FilterSidebar>
  );
}
