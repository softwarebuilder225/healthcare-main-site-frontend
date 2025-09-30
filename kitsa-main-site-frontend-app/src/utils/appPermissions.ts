import { HeaderItem } from "@/types/header-menu";

// Apps that are always accessible regardless of organization type
const ALWAYS_ACCESSIBLE_APPS = ["site-finder", "saved-sites", "settings"];

/**
 * Get accessible apps from JWT token via API
 */
export const getAccessibleApps = async (): Promise<string[]> => {
  if (typeof window === "undefined") return [];

  try {
    const response = await fetch("/api/auth/user-data");
    const data = await response.json();

    if (data.success) {
      return data.accessibleApps || [];
    }

    return [];
  } catch (error) {
    console.error("Error getting apps from API:", error);
    return [];
  }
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
 * Check if a route is accessible based on app permissions
 */
export const isRouteAccessible = async (
  pathname: string,
  orgType?: string,
  accessibleApps?: string[]
): Promise<boolean> => {
  // Non-authenticated routes are always accessible
  const nonAuthRoutes = [
    "/",
    "/for-sites",
    "/for-sponsors",
    "/about-us",
    "/contact",
    "/blogs",
    "/resource",
    "/privacy-policy",
    "/terms-and-conditions",
    "/data-deletion",
    "/register-site",
    "/claim",
    "/s", // Site Finder
    "/l", // Site List
    "/ss", // Site Search
  ];

  // Check if it's a non-auth route
  if (
    nonAuthRoutes.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    )
  ) {
    return true;
  }

  // Check if it's a resource route
  if (pathname.startsWith("/resource/")) {
    return true;
  }

  // Check if it's a blog route
  if (pathname.startsWith("/blogs/")) {
    return true;
  }

  // Map paths to app IDs
  const pathToAppId: Record<string, string> = {
    "/saved-sites": "saved-sites",
    "/manage-sites": "manage-sites",
    "/site-agent": "site-agent",
    "/my-protocols": "my-protocols",
    "/my-volunteers": "my-volunteers",
    "/trial-finder": "trial-finder",
    "/prescreening": "my-volunteers",
    "/protocol-agent": "my-protocols",
    "/kitsa-admin": "kitsa-admin",
    "/settings": "settings",
    "/account-settings": "settings",
    "/site-selection": "site-selection",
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
  accessibleApps?: string[]
): Promise<boolean> => {
  // Always accessible apps
  if (ALWAYS_ACCESSIBLE_APPS.includes(appId)) {
    return true;
  }

  // Kitsa orgs can access everything
  if (orgType === "kitsa") {
    return true;
  }

  // For non-kitsa orgs, check if app is in accessible apps
  const apps = accessibleApps || (await getAccessibleApps());
  const isAccessible = apps.includes(appId);
  return isAccessible;
};

/**
 * Filter menu items based on app permissions
 */
export const filterMenuByApps = async (
  menuItems: HeaderItem[],
  orgType?: string,
  accessibleApps?: string[]
): Promise<HeaderItem[]> => {
  const apps = accessibleApps || (await getAccessibleApps());

  const filteredItems = await Promise.all(
    menuItems.map(async (item) => {
      // Always show items without an id (like separators)
      if (!item.id) return item;

      // Check if item is accessible
      if (await isAppAccessible(item.id, orgType, apps)) {
        // Item is accessible, filter its submenu if it has one
        if (item.submenu) {
          return {
            ...item,
            submenu: await filterSubmenuByApps(item.submenu, orgType, apps),
          };
        }
        return item;
      }

      // Item is not accessible, check if any submenu items are accessible
      if (item.submenu) {
        const filteredSubmenu = await filterSubmenuByApps(
          item.submenu,
          orgType,
          apps
        );
        if (filteredSubmenu && filteredSubmenu.length > 0) {
          // Some submenu items are accessible, show the item with filtered submenu
          return {
            ...item,
            submenu: filteredSubmenu,
          };
        }
      }

      // Item and its submenu are not accessible, return null to filter it out
      return null;
    })
  );

  return filteredItems.filter((item): item is HeaderItem => item !== null);
};

/**
 * Filter submenu items based on app permissions
 */
const filterSubmenuByApps = async (
  submenuItems: HeaderItem["submenu"],
  orgType?: string,
  accessibleApps?: string[]
): Promise<HeaderItem["submenu"]> => {
  if (!submenuItems) return undefined;

  const apps = accessibleApps || (await getAccessibleApps());

  const filteredItems = await Promise.all(
    submenuItems.map(async (item) => {
      // Always show items without an id (like separators)
      if (!item.id) return item;

      // Check if item is accessible
      if (await isAppAccessible(item.id, orgType, apps)) {
        return item;
      }

      // Check nested submenu items
      if (item.submenu) {
        const filteredSubmenu = await filterSubmenuByApps(
          item.submenu,
          orgType,
          apps
        );
        if (filteredSubmenu && filteredSubmenu.length > 0) {
          return {
            ...item,
            submenu: filteredSubmenu,
          };
        }
      }

      return null;
    })
  );

  const finalItems = await Promise.all(
    filteredItems
      .filter((item): item is HeaderItem => item !== null)
      .map(async (item) => {
        // Recursively filter nested submenus
        if (item.submenu) {
          return {
            ...item,
            submenu: await filterSubmenuByApps(item.submenu, orgType, apps),
          };
        }
        return item;
      })
  );

  return finalItems;
};
