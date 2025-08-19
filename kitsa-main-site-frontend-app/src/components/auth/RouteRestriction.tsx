"use client";

// This will be used to restrict access to routes based on user permissions
/********************************** PLEASE DO NOT REMOVE THIS /**********************************/
/********************************** PLEASE DO NOT REMOVE THIS /**********************************/
/********************************** PLEASE DO NOT REMOVE THIS /**********************************/

/********************************** Example Usage **********************************/
/* <RouteRestriction requiredPermission="canAccessKitsaAdmin">
<OrganizationSettingsSection />
</RouteRestriction> */

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUserPermissions } from "@/hooks/useUserPermissions";

interface RouteRestrictionProps {
  children: ReactNode;
  requiredPermission: keyof Omit<
    ReturnType<typeof useUserPermissions>,
    "isKitsaUser" | "allowedRoutes"
  >;
  fallbackRoute?: string;
}

export const RouteRestriction: React.FC<RouteRestrictionProps> = ({
  children,
  requiredPermission,
  fallbackRoute = "/saved-sites",
}) => {
  const permissions = useUserPermissions();
  const router = useRouter();

  useEffect(() => {
    if (!permissions[requiredPermission]) {
      router.push(fallbackRoute);
    }
  }, [permissions, requiredPermission, fallbackRoute, router]);

  // Don't render children if user doesn't have permission
  if (!permissions[requiredPermission]) {
    return null;
  }

  return <>{children}</>;
};

export default RouteRestriction;
