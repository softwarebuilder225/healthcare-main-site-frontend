import { Layer, FilterState } from "@/types/sites/site-finder";
import { FilterField } from "@/types";

// ========================================
// CONSTANTS
// ========================================

export const DEFAULT_FILTER_STATE: FilterState = {
  condition: "",
  sponsor: "",
  facilityName: "",
  nctID: "",
  locationType: "state",
  locationValue: "",
  searchQuery: "",
};

export const FILTERS_STORAGE_KEY = "list-view-table-filters";

export const DEFAULT_FILTERS: FilterField[] = [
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
    key: "state",
    label: "State",
    chipLabel: "State",
    type: "text" as const,
    value: "",
  },
  {
    key: "city",
    label: "City",
    chipLabel: "City",
    type: "text" as const,
    value: "",
  },
  {
    key: "zip",
    label: "Zip",
    chipLabel: "Zip",
    type: "text" as const,
    value: "",
  },
];
