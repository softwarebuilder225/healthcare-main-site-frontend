import { FilterState } from "@/types/sites/site-finder";
import { FilterField } from "@/types";

// ========================================
// CONSTANTS
// ========================================

export const DEFAULT_FILTER_STATE: FilterState = {
  condition: "",
  sponsor: "",
  facilityName: "",
  nctID: "",
  organizationId: undefined,
  siteGroups: [],
  country: [],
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

// ================ MOCK LAYER DATA ================
export const DEFAULT_LAYERS = [
  { id: "2015-2019-acs-counties", name: "US County-Level Demographic" },
  {
    id: "2016-2020-county-cancer-profile",
    name: "2016 - 2020 County Cancer Profile",
  },
];

export const CANCER_TYPES = [
  "Breast",
  "Bladder",
  "Brain",
  "Cervix",
  "Childhood",
  "Colon",
  "Esophagus",
  "Kidney",
  "Leukemia",
  "Liver",
  "Lung",
  "Skin",
  "Oral",
  "Ovary",
  "Pancreas",
  "Prostate",
  "Stomach",
  "Thyroid",
  "Uterus",
];
// =================================================
