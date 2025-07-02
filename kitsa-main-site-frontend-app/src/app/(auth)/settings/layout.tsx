"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { UserOutlined, TeamOutlined, SettingOutlined } from "@ant-design/icons";
import { useAuth } from "@/components/Contexts/AuthContext";

const tabs = [
  {
    name: "User Settings",
    href: "/settings/user-settings",
    icon: <UserOutlined />,
    shortName: "User",
  },
  {
    name: "User Organizations",
    href: "/settings/user-organizations",
    icon: <SettingOutlined />,
    shortName: "Organizations",
  },
  {
    name: "Organization Users",
    href: "/settings/organization-users",
    icon: <TeamOutlined />,
    shortName: "Users",
  },
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();

  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  // Filter tabs based on whether user has an active organization
  const availableTabs = tabs.filter((tab, index) => {
    // Always show the first tab (User Settings)
    if (index === 0) return true;
    // Show organization-related tabs only if user has an active organization
    return activeOrganization;  
  });

  // Redirect if user doesn't have active organization but is on organization pages
  useEffect(() => {
    if (!activeOrganization) {
      const organizationPaths = ["/settings/user-organizations", "/settings/organization-users"];
      if (organizationPaths.includes(pathname)) {
        router.push("/s");
      }
    }
  }, [activeOrganization, pathname, router]);

  return (
    <div className="container mx-auto min-h-screen bg-gray-50">
      <div className="py-2 md:py-4 px-4 md:px-6">
        <div className="mb-2 md:mb-4">
          <h1 className="text-xl md:text-2xl lg:text-3xl font-semibold">
            Settings
          </h1>
          <p className="text-sm md:text-base text-gray-500">
            Manage your account and organization preferences
          </p>
        </div>

        {/* Mobile: Horizontal scrolling tabs */}
        <div className="mb-2 md:mb-4">
          <div className="flex space-x-1 sm:space-x-2 overflow-x-auto scrollbar-hide pb-1">
            {availableTabs.map((tab) => (
              <Link key={tab.name} href={tab.href} legacyBehavior>
                <a
                  className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-md text-xs sm:text-sm font-medium flex items-center space-x-1.5 sm:space-x-2 transition-colors whitespace-nowrap flex-shrink-0 min-h-[40px] sm:min-h-[44px]
                    ${pathname?.startsWith(tab.href)
                      ? "bg-blue-100 text-blue-700"
                      : "bg-white text-gray-700 hover:bg-gray-100 active:bg-gray-50"
                    }
                  `}
                >
                  <span className="text-sm sm:text-base">{tab.icon}</span>
                  {/* Show short name on mobile, full name on larger screens */}
                  <span className="block sm:hidden">{tab.shortName}</span>
                  <span className="hidden sm:block">{tab.name}</span>
                </a>
              </Link>
            ))}
          </div>
        </div>

        <div className="w-full">{children}</div>
      </div>
    </div>
  );
}