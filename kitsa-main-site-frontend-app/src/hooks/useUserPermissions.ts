import { useMemo } from "react";

export interface UserPermissions {
  isKitsaUser: boolean;
  canAccessManageSites: boolean;
  canAccessSiteAgent: boolean;
  canAccessMyProtocols: boolean;
  canAccessMyVolunteers: boolean;
  canAccessTrialFinder: boolean;
  canAccessKitsaAdmin: boolean;
  canAccessUserManagement: boolean;
  allowedRoutes: string[];
}

export const useUserPermissions = (): UserPermissions => {
  return useMemo(() => {
    // Get user's active organization from localStorage
    let activeOrg = null;

    if (typeof window !== "undefined") {
      try {
        const activeOrgStr = localStorage.getItem("active-org");
        if (activeOrgStr) {
          activeOrg = JSON.parse(activeOrgStr);
        }
      } catch (error) {
        console.error("Error parsing active organization:", error);
      }
    }

    const isKitsaUser = activeOrg?.org_uq_id === "kitsa";

    // Define allowed routes for non-Kitsa users
    const allowedRoutes = [
      "/saved-sites",
      "/s", // Site Finder
      "/l", // Site List
      "/settings/user-profile", // User profile
      "/settings/user-management", // User management
    ];

    return {
      isKitsaUser,
      canAccessManageSites: isKitsaUser,
      canAccessSiteAgent: isKitsaUser,
      canAccessMyProtocols: isKitsaUser,
      canAccessMyVolunteers: isKitsaUser,
      canAccessTrialFinder: isKitsaUser,
      canAccessKitsaAdmin: isKitsaUser,
      canAccessUserManagement: isKitsaUser,
      allowedRoutes,
    };
  }, []);
};
