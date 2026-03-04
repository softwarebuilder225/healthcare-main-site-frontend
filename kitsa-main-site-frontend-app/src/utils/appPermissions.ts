import { HeaderItem } from "@/types/header-menu";

// Apps that are always accessible regardless of organization type
const ALWAYS_ACCESSIBLE_APPS = ["site-finder", "saved-sites", "settings"];

// Non-authenticated routes that are always accessible
export const NON_AUTH_ROUTES = [
  "/",
  "/for-sites",
  "/for-sponsors",
  "/about-us",
  "/contact",
  "/blogs",
  "/resources",
  "/privacy-policy",
  "/terms-and-conditions",
  "/data-deletion",
  "/register-site",
  "/claim",
  "/s", // Site Finder
  "/l", // Site List
  "/ss", // Site Search,
  "/o", // Organization
];

/**
 * Check if a route is a public/non-authenticated route
 */
export const isPublicRoute = (pathname: string): boolean => {
  return NON_AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
};

// Cache for accessible apps
interface AccessibleAppsCache {
  apps: string[];
  timestamp: number;
}

const CACHE_TTL = 30000; // 30 seconds
let accessibleAppsCache: AccessibleAppsCache | null = null;
let activeFetchPromise: Promise<string[]> | null = null;

/**
 * Clear the accessible apps cache (useful on logout or org switch)
 */
export const clearAccessibleAppsCache = () => {
  accessibleAppsCache = null;
  activeFetchPromise = null;
};

/**
 * Get accessible apps from JWT token via API with caching
 */
export const getAccessibleApps = async (): Promise<string[]> => {
  if (typeof window === "undefined") return [];

  // Check cache validity
  const now = Date.now();
  if (accessibleAppsCache && now - accessibleAppsCache.timestamp < CACHE_TTL) {
    return accessibleAppsCache.apps;
  }

  // If there's already a fetch in progress, return that promise
  if (activeFetchPromise) {
    return activeFetchPromise;
  }

  // Create new fetch promise
  activeFetchPromise = (async () => {
    try {
      const response = await fetch("/api/auth/user-data");
      const data = await response.json();

      if (data.success) {
        const apps = data.accessibleApps || [];
        // Update cache
        accessibleAppsCache = {
          apps,
          timestamp: now,
        };
        return apps;
      }

      return [];
    } catch (error) {
      console.error("Error getting apps from API:", error);
      return [];
    } finally {
      // Clear the active fetch promise after completion
      activeFetchPromise = null;
    }
  })();

  return activeFetchPromise;
};

/**
 * Get the active organization type from localStorage
 */
export const getActiveOrgType = (): string | undefined => {
  if (typeof window === "undefined") return undefined;

  try {
    const activeOrg = localStorage.getItem("active-org");
    return activeOrg ? JSON.parse(activeOrg)?.org_type : undefined;
  } catch (error) {
    console.error("Error parsing active-org from localStorage:", error);
    return undefined;
  }
};

/**
 * Get the active organization type from localStorage
 */
export const getActiveOrgRole = (): string | undefined => {
  if (typeof window === "undefined") return undefined;

  try {
    const activeOrg = localStorage.getItem("active-org");
    return activeOrg ? JSON.parse(activeOrg)?.role : undefined;
  } catch (error) {
    console.error("Error parsing active-org from localStorage:", error);
    return undefined;
  }
};

/**
 * Get the active organization type from localStorage
 */
export const getActiveOrgProfileId = (): string | undefined => {
  if (typeof window === "undefined") return undefined;

  try {
    const activeOrg = localStorage.getItem("active-org");
    return activeOrg ? JSON.parse(activeOrg)?.profile_id : undefined;
  } catch (error) {
    console.error("Error parsing active-org from localStorage:", error);
    return undefined;
  }
};

/**
 * Check if a route is accessible based on app permissions
 */
export const isRouteAccessible = async (
  pathname: string,
  orgType?: string,
  accessibleApps?: string[],
): Promise<boolean> => {
  // Check if it's a non-auth route
  if (isPublicRoute(pathname)) {
    return true;
  }

  const activeOrgRole = getActiveOrgRole();

  // Special handling for /manage-org/{profile_id}/ routes
  // Only admin/superadmin of the org with matching profile_id can access
  // Kitsa admin/superadmin can access everything
  const manageOrgMatch = pathname.match(/^\/manage-org\/([^\/]+)/);
  if (manageOrgMatch) {
    const routeProfileId = manageOrgMatch[1];

    // Kitsa orgs can access everything
    if (orgType === "kitsa") {
      // No need to check app accessibility
      if (activeOrgRole === "admin" || activeOrgRole === "superadmin") {
        return true;
      }
    } else {
      // For non-kitsa orgs, check if user is admin/superadmin of the matching org
      const activeOrgProfileId = getActiveOrgProfileId();

      // Must match profile_id and be admin or superadmin
      if (
        routeProfileId !== activeOrgProfileId ||
        (activeOrgRole !== "admin" && activeOrgRole !== "superadmin")
      ) {
        return false;
      } else {
        return true;
      }
    }
  }

  if (orgType === "kitsa") {
    if (activeOrgRole === "admin" || activeOrgRole === "superadmin") {
      return true;
    } else {
      if (
        pathname.startsWith("/kitsa-admin/manage-orgs-users") ||
        pathname.startsWith("/kitsa-admin/manage-apps") ||
        pathname.startsWith("/kitsa-admin/claim-request-site") ||
        pathname.startsWith("/kitsa-admin/manage-layers") ||
        pathname.startsWith("/kitsa-admin/manage-ie") ||
        pathname.startsWith("/kitsa-admin/manage-my-trials") ||
        pathname.startsWith("/kitsa-admin/pipelines")
      ) {
        return false;
      }
      if (pathname.startsWith("/kitsa-admin/site-curation")) {
        return true;
      }
    }
  }

  // Map paths to app IDs
  const pathToAppId: Record<string, string> = {
    "/manage-sites": "masi",
    "/manage-org": "maor",
    "/site-agent": "site-agent",
    "/my-protocols": "mypr",
    "/kscribe": "kscr",
    "/my-volunteers": "myvo",
    "/trial-finder": "trfi",
    "/kitsa-admin": "ksad",
    "/site-selection": "sise",
    "/trial-watch": "twat",
    "/settings": "settings",
    "/saved-sites": "saved-sites",
    "/prescreening": "myps",
    "/site-feasibility": "sife",
  };

  // Find the app ID for this path
  let appId: string | undefined;
  for (const [path, id] of Object.entries(pathToAppId)) {
    if (pathname === path || pathname.startsWith(`${path}/`)) {
      appId = id;
      break;
    }
  }

  // If no app ID found, deny access
  if (!appId) {
    return false;
  }

  // Check if the app is accessible
  return await isAppAccessible(appId, orgType, accessibleApps);
};

/**
 * Check if a specific app is accessible
 */
export const isAppAccessible = async (
  appId: string,
  orgType?: string,
  accessibleApps?: string[],
): Promise<boolean> => {
  // Always accessible apps
  if (ALWAYS_ACCESSIBLE_APPS.includes(appId)) {
    return true;
  }

  // Kitsa orgs can access everything
  if (orgType === "kitsa") {
    const activeOrgRole = getActiveOrgRole();
    if (activeOrgRole === "admin" || activeOrgRole === "superadmin") {
      return true;
    } else {
      if (appId === "ksad" || appId === "trfi" || appId === "twat") {
        return true;
      }
      return false;
    }
  }

  // For non-kitsa orgs, check if app is in accessible apps
  const apps = accessibleApps || (await getAccessibleApps());
  const isAccessible = apps.includes(appId);
  return isAccessible;
};

/** Id of the Site Curation submenu item under Kitsa Management */
const KITSA_ADMIN_SITE_CURATION_ID = "kitsa-admin-site-curation";

/**
 * Filter menu items based on app permissions
 */
export const filterMenuByApps = async (
  menuItems: HeaderItem[],
  orgType?: string,
  accessibleApps?: string[],
): Promise<HeaderItem[]> => {
  const apps = accessibleApps || (await getAccessibleApps());
  const activeRole = getActiveOrgRole();

  const filteredItems = await Promise.all(
    menuItems.map(async (item) => {
      // Always show items without an id (like separators)
      if (!item.id) return item;

      // Check if item is accessible
      if (!(await isAppAccessible(item.id, orgType, apps))) {
        return null;
      }

      // Kitsa Management: for kitsa user with member/viewer role, show only Site Curation submenu
      if (
        item.id === "ksad" &&
        item.submenu?.length &&
        orgType === "kitsa" &&
        (activeRole === "member" || activeRole === "viewer")
      ) {
        const siteCurationOnly = item.submenu.filter(
          (sub) => sub.id === KITSA_ADMIN_SITE_CURATION_ID,
        );
        return { ...item, submenu: siteCurationOnly };
      }

      return item;
    }),
  );

  return filteredItems.filter((item): item is HeaderItem => item !== null);
};
