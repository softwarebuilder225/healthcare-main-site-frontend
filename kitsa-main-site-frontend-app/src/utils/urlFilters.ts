import { FilterState } from "@/types/sites/site-finder";

// URL parameter mapping
const URL_PARAM_MAP = {
  f: "facilityName",
  s: "sponsor",
  c: "condition",
  t: "nctID",
} as const;

const REVERSE_URL_PARAM_MAP = {
  facilityName: "f",
  sponsor: "s",
  condition: "c",
  nctID: "t",
} as const;

/**
 * Convert FilterState to URL search parameters
 */
export function filterStateToUrlParams(
  filterState: FilterState
): URLSearchParams {
  const params = new URLSearchParams();

  if (filterState.facilityName?.trim()) {
    params.set("f", filterState.facilityName.trim());
  }
  if (filterState.sponsor?.trim()) {
    params.set("s", filterState.sponsor.trim());
  }
  if (filterState.condition?.trim()) {
    params.set("c", filterState.condition.trim());
  }
  if (filterState.nctID?.trim()) {
    params.set("t", filterState.nctID.trim());
  }

  return params;
}

/**
 * Convert URL search parameters to FilterState
 */
export function urlParamsToFilterState(
  searchParams: URLSearchParams
): Partial<FilterState> {
  const updates: Partial<FilterState> = {};

  const facilityName = searchParams.get("f");
  const sponsor = searchParams.get("s");
  const condition = searchParams.get("c");
  const nctID = searchParams.get("t");

  if (facilityName) {
    updates.facilityName = facilityName;
  }
  if (sponsor) {
    updates.sponsor = sponsor;
  }
  if (condition) {
    updates.condition = condition;
  }
  if (nctID) {
    updates.nctID = nctID;
  }

  return updates;
}

/**
 * Update URL with current filter state (only for map view)
 */
export function updateUrlWithFilters(
  filterState: FilterState,
  isMapView: boolean = true
) {
  if (typeof window === "undefined" || !isMapView) return;

  const url = new URL(window.location.href);
  const currentPath = url.pathname;

  // Only update URL for map view (/s routes)
  if (!currentPath.startsWith("/s")) return;

  // Get current search params
  const currentParams = new URLSearchParams(url.search);

  // Remove existing filter params
  ["f", "s", "c", "t"].forEach((param) => {
    currentParams.delete(param);
  });

  // Add new filter params
  const filterParams = filterStateToUrlParams(filterState);
  filterParams.forEach((value, key) => {
    currentParams.set(key, value);
  });

  // Update URL without page reload
  const newUrl = `${currentPath}${
    currentParams.toString() ? `?${currentParams.toString()}` : ""
  }`;
  window.history.replaceState({}, "", newUrl);
}

/**
 * Check if URL has filter parameters
 */
export function hasUrlFilters(searchParams: URLSearchParams): boolean {
  return ["f", "s", "c", "t"].some((param) => searchParams.has(param));
}

/**
 * Clear URL filter parameters
 */
export function clearUrlFilters() {
  if (typeof window === "undefined") return;

  const url = new URL(window.location.href);
  const currentPath = url.pathname;

  // Only clear for map view (/s routes)
  if (!currentPath.startsWith("/s")) return;

  // Remove filter params
  ["f", "s", "c", "t"].forEach((param) => {
    url.searchParams.delete(param);
  });

  // Update URL
  const newUrl = `${currentPath}${url.search}`;
  window.history.replaceState({}, "", newUrl);
}
