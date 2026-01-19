"use client";

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { TeamOutlined, SettingOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";

const tabs = [
  {
    name: "Organization Management",
    href: "/kitsa-admin/manage-orgs-users/manage-orgs",
    icon: <SettingOutlined />,
    shortName: "Organizations",
  },
  {
    name: "Users Management",
    href: "/kitsa-admin/manage-orgs-users/manage-users",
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
  const params = useParams();
  const { orgId } = params;

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        {orgId ? (
          <div className="mb-2 md:mb-4">
            <h1 className="text-xl font-medium text-[#262626]">
              Organization Details
            </h1>
            <p className="text-sm text-gray-500">
              View and manage organization details.
            </p>
          </div>
        ) : pathname.endsWith("/manage-orgs-users/manage-orgs") ? (
          <div className="mb-2 md:mb-4">
            <h1 className="text-xl font-medium text-[#262626]">
              Organization Management
            </h1>
            <p className="text-sm text-gray-500">
              Browse and manage organizations in the system.
            </p>
          </div>
        ) : (
          <div className="mb-2 md:mb-4">
            <h1 className="text-xl font-medium text-[#262626]">
              User Management
            </h1>
            <p className="text-sm text-gray-500">
              Browse and manage all users across organizations in the system.
            </p>
          </div>)}

        {/* Only show tabs when activeOrganization exists */}
        {orgId ? null : (
          <div className="mb-2 md:mb-4">
            <div className="flex space-x-1 sm:space-x-2 overflow-x-auto scrollbar-hide pb-1">
              {tabs.map((tab) => (
                <Link key={tab.name} href={tab.href} legacyBehavior>
                  <a
                    className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-md text-xs sm:text-sm font-medium flex items-center space-x-1.5 sm:space-x-2 transition-colors whitespace-nowrap flex-shrink-0 min-h-[40px] sm:min-h-[44px]
                    ${pathname?.startsWith(tab.href)
                        ? "bg-blue-100 text-blue-700"
                        : "text-gray-700 bg-gray-100 hover:bg-blue-100 active:bg-gray-50"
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
        )}
        <div className="w-full">{children}</div>
      </MainCard>
    </div>
  );
}
