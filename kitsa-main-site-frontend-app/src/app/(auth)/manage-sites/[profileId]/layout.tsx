"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";

import {
  InfoCircleOutlined,
  InteractionOutlined,
  QuestionCircleOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getSiteDetailInfo } from "@/app/api/site/detail";

export default function ManageSiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const params = useParams();
  const profileId = params?.profileId as string;
  const [siteName, setSiteName] = useState<string>("");

  useEffect(() => {
    const fetchName = async () => {
      try {
        const response = await getSiteDetailInfo({
          profile_id: String(profileId),
        });
        const name = response?.data?.locations?.[0]?.name;
        if (name) setSiteName(name);
      } catch (e) {
        // silent fail; fallback to profileId
      }
    };
    if (profileId) fetchName();
  }, [profileId]);

  const tabs = [
    {
      name: "Information",
      href: `/manage-sites/${profileId}/information`,
      icon: <InfoCircleOutlined />,
      shortName: "Information",
    },
    {
      name: "Trial",
      href: `/manage-sites/${profileId}/trials`,
      icon: <InteractionOutlined />,
      shortName: "Trial",
    },
    {
      name: "QA",
      href: `/manage-sites/${profileId}/qa`,
      icon: <QuestionCircleOutlined />,
      shortName: "QA",
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs
          links={[
            { title: "Manage Sites", to: "/manage-sites" },
            { title: siteName },
          ]}
        />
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
