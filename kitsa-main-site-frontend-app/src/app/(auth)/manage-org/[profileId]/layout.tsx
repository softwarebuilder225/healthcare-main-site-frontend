"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useParams, useRouter } from "next/navigation";

import { InfoCircleOutlined, EditOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { updateOrgProfile } from "@/app/api/manage-orgs";
import EditOrgProfileIdModal from "./EditOrgProfileIdModal";
import { getOrgDetailInfo } from "@/app/api/org";
import Button from "@/components/ui/Button";

export default function ManageSiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const params = useParams();
  const router = useRouter();
  const profileId = params?.profileId as string;

  const [orgDetails, setOrgDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSiteDetails = async () => {
      try {
        setLoading(true);
        const response = await getOrgDetailInfo({
          profile_id: String(profileId),
        });
        setOrgDetails(response?.data);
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
      href: `/manage-org/${profileId}`,
      icon: <InfoCircleOutlined />,
      shortName: "Information",
    },
  ];

  const [headerHeight, setHeaderHeight] = useState(0);
  const [isEditProfileIdModalOpen, setIsEditProfileIdModalOpen] =
    useState(false);
  const [isUpdatingProfileId, setIsUpdatingProfileId] = useState(false);

  useEffect(() => {
    // Get the header element and its height
    const headerElement = document.querySelector("header");
    if (headerElement) {
      const height = headerElement.offsetHeight;
      setHeaderHeight(height);
    }

    // Update on resize
    const handleResize = () => {
      const headerElement = document.querySelector("header");
      if (headerElement) {
        const height = headerElement.offsetHeight;
        setHeaderHeight(height);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleUpdateProfileId = async (newProfileId: string) => {
    try {
      setIsUpdatingProfileId(true);
      await updateOrgProfile({ profile_id: newProfileId.trim() });
      showSuccessToast("Profile ID updated successfully!");
      setIsEditProfileIdModalOpen(false);
      // Navigate to the new profile ID URL
      router.push(`/manage-org/${newProfileId.trim()}`);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to update profile ID");
    } finally {
      setIsUpdatingProfileId(false);
    }
  };

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <div className="flex gap-1 mb-2 flex-col">
          <div className="flex gap-2">
            <div className="text-xl font-medium text-[#262626]">
              {orgDetails?.name}
            </div>
          </div>

          <div className="flex text-lg font-medium items-center gap-2 text-sm text-secondary">
            <span>Profile ID: {profileId}</span>
            <button
              onClick={() => setIsEditProfileIdModalOpen(true)}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title="Edit profile ID"
            >
              <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
            </button>
            <Button
              variant="quaternary"
              size="small"
              title="Organization Detail"
              onClick={() => {
                window.open(`/o/${orgDetails?.profile_id}`, "_blank");
              }}
              className="whitespace-nowrap shadow-none"
            />
          </div>
        </div>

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
      <EditOrgProfileIdModal
        isOpen={isEditProfileIdModalOpen}
        onClose={() => setIsEditProfileIdModalOpen(false)}
        currentProfileId={profileId}
        loading={isUpdatingProfileId}
        onConfirm={handleUpdateProfileId}
      />
    </div>
  );
}
