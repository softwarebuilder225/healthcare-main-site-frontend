import { FilterState } from "@/types/sites/site-finder";

function isKitsaActiveOrg(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem("active-org");
    if (!raw) return false;
    const obj = JSON.parse(raw || "null");
    return obj?.org_type === "kitsa";
  } catch {
    return false;
  }
}

/**
 * Convert FilterState to URL search parameters
 */
export function filterStateToUrlParams(
  filterState: FilterState,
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

  // Include o/g parameters if: 1) org_type is kitsa, OR 2) they exist in filterState (from manual URL)
  if (isKitsaActiveOrg() || filterState.organizationId) {
    if (filterState.organizationId) {
      params.set("o", filterState.organizationId.toString());
    }
  }
  if (
    isKitsaActiveOrg() ||
    (filterState.siteGroups && filterState.siteGroups.length > 0)
  ) {
    if (filterState.siteGroups && filterState.siteGroups.length > 0) {
      params.set("g", filterState.siteGroups.join(","));
    }
  }
  if (
    isKitsaActiveOrg() ||
    (filterState.affiliatedGroups && filterState.affiliatedGroups.length > 0)
  ) {
    if (filterState.affiliatedGroups && filterState.affiliatedGroups.length > 0) {
      params.set("ag", filterState.affiliatedGroups.join(","));
    }
  }
  if (filterState.country && filterState.country.length > 0) {
    params.set("ct", filterState.country.join(","));
  }
  if (filterState.recruitmentStatus) {
    params.set("rs", filterState.recruitmentStatus);
  }

  return params;
}

/**
 * Convert URL search parameters to FilterState
 */
export function urlParamsToFilterState(
  searchParams: URLSearchParams,
): Partial<FilterState> {
  const updates: Partial<FilterState> = {};

  const facilityName = searchParams.get("f");
  const sponsor = searchParams.get("s");
  const condition = searchParams.get("c");
  const nctID = searchParams.get("t");
  const organizationId = searchParams.get("o");
  const siteGroups = searchParams.get("g");
  const affiliatedGroups = searchParams.get("ag");
  const country = searchParams.get("ct");
  const recruitmentStatus = searchParams.get("rs");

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
  if (organizationId) {
    updates.organizationId = Number(organizationId);
  }
  if (siteGroups) {
    updates.siteGroups = siteGroups.split(",").filter(Boolean);
  }
  if (affiliatedGroups) {
    updates.affiliatedGroups = affiliatedGroups.split(",").filter(Boolean);
  }
  if (country) {
    updates.country = country.split(",").filter(Boolean);
  }
  if (recruitmentStatus) {
    updates.recruitmentStatus = recruitmentStatus;
  }

  return updates;
}

/**
 * Update URL with current filter state (only for map view)
 */
export function updateUrlWithFilters(
  filterState: FilterState,
  isMapView: boolean = true,
  mapPosition?: { x?: number; y?: number; z?: number },
) {
  if (typeof window === "undefined" || !isMapView) return;

  const url = new URL(window.location.href);
  const currentPath = url.pathname;

  // Only update URL for map view (/s routes)
  if (!currentPath.startsWith("/s")) return;

  // Get current search params
  const currentParams = new URLSearchParams(url.search);

  // Remove existing filter params
  ["f", "s", "c", "t", "o", "g", "ag", "ct", "rs"].forEach((param) => {
    currentParams.delete(param);
  });

  // Add new filter params
  const filterParams = filterStateToUrlParams(filterState);
  filterParams.forEach((value, key) => {
    currentParams.set(key, value);
  });

  // Add map position params (x, y, z) if provided
  if (mapPosition) {
    if (mapPosition.x !== undefined) {
      currentParams.set("x", mapPosition.x.toString());
    }
    if (mapPosition.y !== undefined) {
      currentParams.set("y", mapPosition.y.toString());
    }
    if (mapPosition.z !== undefined) {
      currentParams.set("z", mapPosition.z.toString());
    }
  }

  // Update URL without page reload
  const newUrl = `${currentPath}${
    currentParams.toString() ? `?${currentParams.toString()}` : ""
  }`;
  window.history.replaceState({}, "", newUrl);
}

/**
 * Update URL with map position (x, y, z) only
 */
export function updateUrlWithMapPosition(mapPosition: {
  x: number;
  y: number;
  z: number;
}) {
  if (typeof window === "undefined") return;

  const url = new URL(window.location.href);
  const currentPath = url.pathname;

  // Only update URL for map view (/s routes)
  if (!currentPath.startsWith("/s")) return;

  // Get current search params (preserve existing filters)
  const currentParams = new URLSearchParams(url.search);

  // Update map position params
  currentParams.set("x", mapPosition.x.toString());
  currentParams.set("y", mapPosition.y.toString());
  currentParams.set("z", mapPosition.z.toString());

  // Update URL without page reload
  const newUrl = `${currentPath}${
    currentParams.toString() ? `?${currentParams.toString()}` : ""
  }`;
  window.history.replaceState({}, "", newUrl);
}

/**
 * Get map position from URL
 */
export function getMapPositionFromUrl(): {
  x?: number;
  y?: number;
  z?: number;
} | null {
  if (typeof window === "undefined") return null;

  const url = new URL(window.location.href);
  const x = url.searchParams.get("x");
  const y = url.searchParams.get("y");
  const z = url.searchParams.get("z");

  if (x && y && z) {
    return {
      x: parseFloat(x),
      y: parseFloat(y),
      z: parseFloat(z),
    };
  }

  return null;
}

/**
 * Check if URL has filter parameters
 */
export function hasUrlFilters(searchParams: URLSearchParams): boolean {
  return ["f", "s", "c", "t", "o", "g", "ag", "ct", "rs"].some((param) =>
    searchParams.has(param),
  );
}
