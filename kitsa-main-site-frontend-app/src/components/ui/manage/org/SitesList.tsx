"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
  organization_association?: {
    is_public?: boolean;
    tags?: string[];
    notes?: string | null;
  };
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
  const router = useRouter();
  const [togglingSites, setTogglingSites] = useState<Set<string>>(new Set());
  const [sitesVisibility, setSitesVisibility] = useState<
    Record<string, boolean>
  >(() => {
    const initial: Record<string, boolean> = {};
    sites.forEach((site) => {
      initial[site.profile_id] = site.organization_association?.is_public ?? site.is_visible ?? true;
    });
    return initial;
  });

  // Update visibility state when sites prop changes
  useEffect(() => {
    const newVisibility: Record<string, boolean> = {};
    sites.forEach((site) => {
      newVisibility[site.profile_id] = site.organization_association?.is_public ?? site.is_visible ?? true;
    });
    setSitesVisibility((prev) => ({ ...prev, ...newVisibility }));
  }, [sites]);

  const handleToggleVisibility = async (site: Site) => {
    if (!onToggleVisibility) return;

    const siteId = site.profile_id;
    const currentVisibility =
      sitesVisibility[siteId] ?? site.organization_association?.is_public ?? site.is_visible ?? true;
    const newVisibility = !currentVisibility;

    // Optimistic update
    setSitesVisibility((prev) => ({ ...prev, [siteId]: newVisibility }));
    setTogglingSites((prev) => new Set(prev).add(siteId));

    try {
      // Call the actual API via the prop
      await onToggleVisibility(siteId, newVisibility);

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
        <p className="text-sm text-muted-foreground text-center py-8">No sites found</p>
      </MainCard>
    );
  }

  return (
    <MainCard className={`p-6 ${className}`} border={true}>
      <div className="mb-4">
        <h2 className="text-lg font-medium text-[#212121]">Associated Sites</h2>
        <p className="text-sm text-muted-foreground mt-1">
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
            <a
              key={site.id}
              href={getSiteHref(site.profile_id)}
              onClick={(e) => {
                e.preventDefault();
                router.push(getSiteHref(site.profile_id));
              }}
              className="relative flex items-center gap-4 py-4 px-2 hover:bg-background transition-colors rounded-xl cursor-pointer"
            >
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Building2 size={20} className="text-primary" />
                </div>
              </div>

              {/* Site Name */}
              <div className="flex-1 min-w-0">
                <p className="text-base font-medium text-foreground">
                  {siteName}
                </p>
                {/* Location */}
                {address ? (
                  <p className="text-sm text-muted-foreground">
                    <EnvironmentOutlined className="text-muted-foreground pr-2" />
                    {address}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">No location</p>
                )}
              </div>

              {/* Trial Count */}
              <div className="flex flex-col items-end gap-0.5 flex-shrink-0 text-sm text-muted-foreground">
                <span>
                  {totalTrialsCount} total trial{totalTrialsCount !== 1 ? "s" : ""}
                </span>
                <span className="flex items-center gap-1">
                  <span className={`w-2 h-2 rounded-full ${recruitingTrialsCount > 0 ? "bg-green-500" : "bg-muted-foreground/30"}`}></span>
                  {recruitingTrialsCount} active
                </span>
              </div>

              {/* Visibility Toggle */}
              {showVisibilityToggle && (
                <div
                  className="flex-shrink-0 flex items-center gap-2"
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                >
                  <ToggleSwitch
                    checked={
                      sitesVisibility[site.profile_id] ??
                      site.organization_association?.is_public ??
                      site.is_visible ??
                      true
                    }
                    onChange={() => handleToggleVisibility(site)}
                    disabled={isToggling}
                    className="h-5 w-9"
                  />
                  {isToggling && <Spin size="small" />}
                </div>
              )}
            </a>
          );
        })}
      </div>
    </MainCard>
  );
}
