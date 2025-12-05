"use client";
import React from "react";
import Link from "next/link";
import { CameraOutlined } from "@ant-design/icons";
import {
  MapPin,
  UserSearch,
  HeartHandshake,
  ReceiptText,
  Users,
} from "lucide-react";
import ProfileImage from "@/components/ui/ProfileImage";
import Spin from "@/components/ui/Spin";
import SiteLocationMap from "@/components/ui/SiteLocationMap";

interface Site {
  id: string | number;
  profile_id: string;
  name?: string;
  kitsa_id?: string;
  city?: string;
  state?: string;
  zip?: string;
  latitude?: number;
  longitude?: number;
  primary_photo_url?: string;
  statistics?: {
    recruiting_trials_count?: number;
    unique_sponsors_count?: number;
    unique_conditions_count?: number;
    total_trials_count?: number;
  };
}

interface SitesProps {
  sites: Site[];
  isLoading: boolean;
  getSiteHref: (profileId: string) => string;
  linkTarget?: "_blank" | "_self";
  linkRel?: string;
  showLoadingInSubtitle?: boolean;
  className?: string;
}

export default function Sites({
  sites,
  isLoading,
  getSiteHref,
  linkTarget = "_blank",
  linkRel,
  showLoadingInSubtitle = false,
  className = "",
}: SitesProps) {
  // Don't render if not loading and no sites
  if (!isLoading && sites.length === 0) {
    return null;
  }

  return (
    <div className={`w-full px-2 ${className}`}>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-800">Sites</h2>
        <p className="text-sm text-[#3E3E3E]">
          {showLoadingInSubtitle && isLoading ? (
            <Spin size="small" />
          ) : (
            !isLoading &&
            sites.length > 0 && (
              <>
                {sites.length} site{sites.length !== 1 ? "s" : ""} found
              </>
            )
          )}
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Spin size="large" />
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
          {sites.map((site) => {
            const addressParts = [site?.city, site?.state, site?.zip].filter(
              Boolean
            );
            const address = addressParts.join(", ");
            const siteName =
              site?.name ||
              site?.kitsa_id ||
              site?.profile_id ||
              "Unknown Facility";

            const linkProps: {
              href: string;
              target?: string;
              rel?: string;
              className: string;
              onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
            } = {
              href: getSiteHref(site.profile_id),
              className:
                "flex flex-col cursor-pointer rounded-2xl overflow-hidden bg-white shadow-lg transition-colors hover:bg-gray-50",
              onClick: (e) => {
                // Allow button clicks to work
                const target = e.target as HTMLElement;
                if (target.closest("button")) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              },
            };

            if (linkTarget) {
              linkProps.target = linkTarget;
            }
            if (linkRel) {
              linkProps.rel = linkRel;
            }

            return (
              <Link key={site.id} {...linkProps}>
                {/* Image/Map Header */}
                <div className="relative w-full h-32 overflow-hidden rounded-t-2xl">
                  {site?.primary_photo_url ? (
                    <div className="w-full h-full">
                      <ProfileImage
                        src={site.primary_photo_url}
                        alt={siteName}
                        fallbackSrc=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : site?.latitude !== undefined &&
                    site?.longitude !== undefined ? (
                    <div className="w-full h-full">
                      <SiteLocationMap
                        latitude={site.latitude}
                        longitude={site.longitude}
                        siteName={siteName}
                        useFullHeight={true}
                      />
                    </div>
                  ) : (
                    <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                      <CameraOutlined className="text-gray-400 text-2xl" />
                    </div>
                  )}
                </div>

                {/* Title */}
                <h2 className="text-sm font-bold text-secondary mx-3 mt-2 mb-2">
                  {siteName}
                </h2>

                {/* Address Section */}
                {address && (
                  <div className="flex items-center text-[10px] text-gray-600 gap-2 mx-3 mb-3">
                    <div className="flex-shrink-0">
                      <MapPin size={14} color="#6b7280" />
                    </div>
                    <span>{address}</span>
                  </div>
                )}

                {/* Stats Section */}
                <div className="flex flex-col gap-2 px-2 pb-4">
                  <div className="flex items-center pb-1.5 border-b border-secondary-50">
                    <div className="w-6 flex items-center justify-center mr-3">
                      <UserSearch size={16} color="#4299e1" />
                    </div>
                    <div className="flex-1 text-xs font-medium text-gray-600">
                      Currently Recruiting
                    </div>
                    <div className="text-xs font-medium text-gray-600 text-right">
                      {site?.statistics?.recruiting_trials_count ?? 0}
                    </div>
                  </div>

                  <div className="flex items-center pb-1.5 border-b border-secondary-50">
                    <div className="w-6 flex items-center justify-center mr-3">
                      <HeartHandshake size={16} color="#4299e1" />
                    </div>
                    <div className="flex-1 text-xs font-medium text-gray-600">
                      Sponsor Relationships
                    </div>
                    <div className="text-xs font-medium text-gray-600 text-right">
                      {site?.statistics?.unique_sponsors_count ?? 0}
                    </div>
                  </div>

                  <div className="flex items-center pb-1.5 border-b border-secondary-50">
                    <div className="w-6 flex items-center justify-center mr-3">
                      <ReceiptText size={16} color="#4299e1" />
                    </div>
                    <div className="flex-1 text-xs font-medium text-gray-600">
                      Conditions
                    </div>
                    <div className="text-xs font-medium text-gray-600 text-right">
                      {site?.statistics?.unique_conditions_count ?? 0}
                    </div>
                  </div>

                  <div className="flex items-center pb-1.5 border-b border-secondary-50">
                    <div className="w-6 flex items-center justify-center mr-3">
                      <Users size={16} color="#4299e1" />
                    </div>
                    <div className="flex-1 text-xs font-medium text-gray-600">
                      Total Trials
                    </div>
                    <div className="text-xs font-medium text-gray-600 text-right">
                      {site?.statistics?.total_trials_count ?? 0}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
