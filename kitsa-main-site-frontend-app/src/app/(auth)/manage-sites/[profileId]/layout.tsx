"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";

import {
  InfoCircleOutlined,
  InteractionOutlined,
  LockOutlined,
} from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import { getSiteDetailInfo } from "@/app/api/site/detail";

export default function ManageSiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const params = useParams();
  const profileId = params?.profileId as string;
  const [siteDetails, setSiteDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSiteDetails = async () => {
      try {
        setLoading(true);
        const response = await getSiteDetailInfo({
          profile_id: String(profileId),
        });
        setSiteDetails(response?.data);
      } catch (e) {
        // silent fail; fallback to profileId
      } finally {
        setLoading(false);
      }
    };
    if (profileId) fetchSiteDetails();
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
      name: "Private",
      href: `/manage-sites/${profileId}/private`,
      icon: <LockOutlined />,
      shortName: "Private",
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        {!loading && (
          <Breadcrumbs
            links={[
              { title: "Manage Sites", to: "/manage-sites" },
              { title: siteDetails?.kitsa_id },
            ]}
            heading={siteDetails?.locations[0]?.name}
            actions={
              <div className="flex gap-2">
                <div className="flex items-center text-sm text-secondary">
                  Profile ID: {siteDetails?.profile_id}
                </div>
                <Button
                  variant="quaternary"
                  size="small"
                  title="Site Detail"
                  onClick={() => {
                    window.open(`/s/${siteDetails?.profile_id}`, "_blank");
                  }}
                  className="whitespace-nowrap shadow-none"
                />
              </div>
            }
          />
        )}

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
