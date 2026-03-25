"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Building2 } from "lucide-react";
import { EnvironmentOutlined } from "@ant-design/icons";

import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import MainCard from "@/components/ui/MainCard";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import Spin from "@/components/ui/Spin";

interface Site {
  id: string | number;
  profile_id: string;
  name?: string;
  kitsa_id?: string;
  // Counts may be returned either at top-level (current API)
  // or nested under statistics (legacy shape)
  recruiting_trials_count?: number;
  unique_sponsors_count?: number;
  unique_conditions_count?: number;
  total_trials_count?: number;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  primary_photo_url?: string;
  is_visible?: boolean;
  statistics?: {
    recruiting_trials_count?: number;
    unique_sponsors_count?: number;
    unique_conditions_count?: number;
    total_trials_count?: number;
  };
}

interface SitesListProps {
  sites: Site[];
  isLoading: boolean;
  getSiteHref: (profileId: string) => string;
  linkTarget?: "_blank" | "_self";
  linkRel?: string;
  onToggleVisibility?: (profileId: string, isVisible: boolean) => Promise<void>;
  className?: string;
  showVisibilityToggle?: boolean; // If false, hides the visibility toggle column
}

export default function SitesList({
  sites,
  isLoading,
  getSiteHref,
  linkTarget = "_blank",
  linkRel,
  onToggleVisibility,
  className = "",
  showVisibilityToggle = true,
}: SitesListProps) {
  const [togglingSites, setTogglingSites] = useState<Set<string>>(new Set());
  const [sitesVisibility, setSitesVisibility] = useState<
    Record<string, boolean>
  >(() => {
    const initial: Record<string, boolean> = {};
    sites.forEach((site) => {
      initial[site.profile_id] = site.is_visible !== false;
    });
    return initial;
  });

  // Update visibility state when sites prop changes
  useEffect(() => {
    const newVisibility: Record<string, boolean> = {};
    sites.forEach((site) => {
      newVisibility[site.profile_id] = site.is_visible !== false;
    });
    setSitesVisibility((prev) => ({ ...prev, ...newVisibility }));
  }, [sites]);

  const handleToggleVisibility = async (site: Site) => {
    if (!onToggleVisibility) return;

    const siteId = site.profile_id;
    const currentVisibility =
      sitesVisibility[siteId] ?? site.is_visible !== false;
    const newVisibility = !currentVisibility;

    // Optimistic update
    setSitesVisibility((prev) => ({ ...prev, [siteId]: newVisibility }));
    setTogglingSites((prev) => new Set(prev).add(siteId));

    try {
      // Placeholder API call - to be replaced with actual API
      // await onToggleVisibility(siteId, newVisibility);
      console.log("Toggle visibility - Placeholder:", siteId, newVisibility);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 300));

      showSuccessToast(
        `Site visibility ${newVisibility ? "enabled" : "disabled"
        } successfully!`
      );
    } catch (error: any) {
      // Revert on error
      setSitesVisibility((prev) => ({ ...prev, [siteId]: currentVisibility }));
      showErrorToast(
        error?.message || "Failed to update site visibility. Please try again."
      );
    } finally {
      setTogglingSites((prev) => {
        const next = new Set(prev);
        next.delete(siteId);
        return next;
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Spin size="large" />
      </div>
    );
  }

  if (sites.length === 0) {
    return (
      <MainCard className="p-6" border={true}>
        <p className="text-sm text-gray-500 text-center py-8">No sites found</p>
      </MainCard>
    );
  }

  return (
    <MainCard className={`p-6 ${className}`} border={true}>
      <div className="mb-4">
        <h2 className="text-lg font-medium text-[#212121]">Associated Sites</h2>
        <p className="text-sm text-gray-500 mt-1">
          {sites.length} site{sites.length !== 1 ? "s" : ""} in network
        </p>
      </div>

      <div className="space-y-0">
        {sites.map((site) => {
          const addressParts = [
            site?.city,
            site?.state,
            site?.zip,
            site?.country,
          ].filter(Boolean);
          const address = addressParts.join(", ");
          const siteName =
            site?.name ||
            site?.kitsa_id ||
            site?.profile_id ||
            "Unknown Facility";
          const totalTrialsCount =
            site?.total_trials_count ?? site?.statistics?.total_trials_count ?? 0;
          const recruitingTrialsCount =
            site?.recruiting_trials_count ??
            site?.statistics?.recruiting_trials_count ??
            0;
          const hasActiveTrials = recruitingTrialsCount > 0;
          const isToggling = togglingSites.has(site.profile_id);

          return (
            <div
              key={site.id}
              className="flex items-center gap-4 py-4 px-2 hover:bg-gray-50 transition-colors rounded-xl cursor-pointer"
            >
              <div className="flex-shrink-0">
                <Link
                  href={getSiteHref(site.profile_id)}
                  target={linkTarget}
                  rel={linkRel}
                  className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center hover:bg-blue-200 transition-colors"
                >
                  <Building2 size={20} className="text-blue-600" />
                </Link>
              </div>

              {/* Site Name */}
              <div className="flex-1 min-w-0">
                <Link
                  href={getSiteHref(site.profile_id)}
                  target={linkTarget}
                  rel={linkRel}
                  className="text-base font-medium text-gray-800 hover:text-blue-600 hover:underline"
                >
                  {siteName}
                </Link>
                {/* Location */}
                <div className="flex-1 min-w-0">
                  {address ? (
                    <p className="text-sm text-gray-500">
                      <EnvironmentOutlined className="text-gray-500 pr-2" />
                      {address}
                    </p>
                  ) : (
                    <p className="text-sm text-gray-500">No location</p>
                  )}
                </div>
              </div>

              {/* Trial Count */}
              <div className="flex flex-col items-end gap-0.5 flex-shrink-0 text-sm text-gray-500">
                <span>
                  {totalTrialsCount} total trial{totalTrialsCount !== 1 ? "s" : ""}
                </span>
                <span className="flex items-center gap-1">
                  <span className={`w-2 h-2 rounded-full ${recruitingTrialsCount > 0 ? "bg-green-500" : "bg-gray-300"}`}></span>
                  {recruitingTrialsCount} active
                </span>
              </div>

              {/* Visibility Toggle */}
              {showVisibilityToggle && (
                <div className="flex-shrink-0">
                  <ToggleSwitch
                    checked={
                      sitesVisibility[site.profile_id] ??
                      site.is_visible !== false
                    }
                    onChange={() => handleToggleVisibility(site)}
                    disabled={isToggling}
                    className="h-5 w-9"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </MainCard>
  );
}
