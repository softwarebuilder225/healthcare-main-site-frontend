"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
// Use more appropriate Ant Design icons
import { ApartmentOutlined, NodeIndexOutlined } from "@ant-design/icons";
import MainCard from "@/components/ui/MainCard";

const tabs = [
  {
    name: "Pipelines",
    href: "/kitsa-admin/pipelines/definitions",
    icon: <ApartmentOutlined />,
    shortName: "Pipes",
  },
  {
    name: "Jobs",
    href: "/kitsa-admin/pipelines/runs",
    icon: <NodeIndexOutlined />,
    shortName: "Jobs",
  },
  {
    name: "Recurring Runs",
    href: "/kitsa-admin/pipelines/recurrings",
    icon: <NodeIndexOutlined />,
    shortName: "Recurring",
  },
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  // Redirect if user doesn't have active organization but is on organization pages
  useEffect(() => {
    if (!activeOrganization) {
      const organizationPaths = [
        "/settings/user-organizations",
        "/settings/organization-users",
      ];
      if (organizationPaths.includes(pathname)) {
        router.push("/settings/user-settings");
      }
    }
  }, [activeOrganization, pathname, router]);

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full h-full flex flex-col p-4 sm:p-6 lg:p-[20px]"
        border={true}
      >
        <div className="mb-2 md:mb-4">
          <h1 className="text-xl md:text-2xl lg:text-3xl font-semibold">
            Pipelines
          </h1>
          <p className="text-sm md:text-base text-gray-500">
            Manage your pipelines
          </p>
        </div>

        {/* Only show tabs when activeOrganization exists */}
        <div className="mb-2 md:mb-4">
          <div className="flex space-x-1 sm:space-x-2 overflow-x-auto scrollbar-hide pb-1">
            {tabs.map((tab) => (
              <Link key={tab.name} href={tab.href} legacyBehavior>
                <a
                  className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-md text-xs sm:text-sm font-medium flex items-center space-x-1.5 sm:space-x-2 transition-colors whitespace-nowrap flex-shrink-0 min-h-[40px] sm:min-h-[44px]
                    ${
                      pathname?.startsWith(tab.href)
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
        <div className="w-full">{children}</div>
      </MainCard>
    </div>
  );
}
