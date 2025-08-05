import { Layer, FilterState } from "@/types/sites/site-finder";

// ========================================
// CONSTANTS
// ========================================

export const DEFAULT_LAYERS: Layer[] = [
  { id: "2015-2019-acs-counties", name: "US County-Level Demographic" },
  { id: "2016-2020-county-cancer-profile", name: "2016 - 2020 County Cancer Profile" },
];

export const CANCER_TYPES = [
  "Breast", "Bladder", "Brain", "Cervix", "Childhood", "Colon",
  "Esophagus", "Kidney", "Leukemia", "Liver", "Lung", "Skin",
  "Oral", "Ovary", "Pancreas", "Prostate", "Stomach", "Thyroid", "Uterus",
];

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
