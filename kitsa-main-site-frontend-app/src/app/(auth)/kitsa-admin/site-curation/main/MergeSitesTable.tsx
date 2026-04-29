import React, { useState } from "react";

import Chip from "@/components/ui/Chip";
import StatusCell from "@/components/ui/table/cell/StatusCell";

type SiteData = {
  site_id: number;
  kitsa_id: string;
  site_name: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  latitude?: string;
  longitude?: string;
  is_verified?: boolean;
  is_parent?: boolean;
  action_type?: string;
};

type MergeSitesTableProps = {
  sites: SiteData[];
  selectedSiteId: number | null;
  onSiteSelect: (siteId: number) => void;
};

export default function MergeSitesTable({
  sites,
  selectedSiteId,
  onSiteSelect,
}: MergeSitesTableProps) {
  // Sort sites so that parent sites (is_parent: true) appear first
  const sortedSites = [...sites].sort((a, b) => {
    if (a.is_parent && !b.is_parent) return -1;
    if (!a.is_parent && b.is_parent) return 1;
    return 0;
  });
  const columns = [
    {
      label: "Select Parent",
      accessor: "selection",
      width: "50px",
    },
    {
      label: "Site ID",
      accessor: "site_id",
      width: "100px",
    },
    {
      label: "Kitsa ID",
      accessor: "kitsa_id",
      width: "120px",
    },
    {
      label: "Site Name",
      accessor: "site_name",
      width: "200px",
    },
    {
      label: "Location",
      accessor: "location",
      width: "250px",
    },
    {
      label: "Coordinates",
      accessor: "coordinates",
      width: "150px",
    },
    {
      label: "Verified Status",
      accessor: "is_verified",
      width: "100px",
    },
    {
      label: "Parent",
      accessor: "is_parent",
      width: "50px",
    },
    {
      label: "Action Type",
      accessor: "action_type",
      width: "100px",
    },
  ];

  const renderLocation = (site: SiteData) => {
    const locationParts = [
      site.address,
      site.city,
      site.state,
      site.zip,
      site.country,
    ].filter(Boolean);
    return locationParts.length > 0 ? locationParts.join(", ") : "N/A";
  };

  const renderCoordinates = (site: SiteData) => {
    if (site.latitude && site.longitude) {
      return `${site.latitude}, ${site.longitude}`;
    }
    return "N/A";
  };

  const renderVerifiedStatus = (site: SiteData) => {
    return (
      <Chip
        label={site?.is_verified ? "Verified" : "Unverified"}
        status={site?.is_verified ? "verified" : "unverified"}
      />
    );
  };

  const renderParent = (site: SiteData) => {
    return (
      <Chip
        label={site?.is_parent ? "Yes" : "No"}
        status={site?.is_parent ? "yes" : "no"}
      />
    );
  };

  const renderActionType = (site: SiteData) => {
    return <Chip label={site.action_type} status={site.action_type} />;
  };

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      <table className="min-w-full divide-y divide-border">
        <thead>
          <tr className="bg-muted">
            {columns.map((col) => (
              <th
                key={col.accessor}
                className="px-4 py-3 text-left text-sm text-foreground font-bold select-none"
                style={col.width ? { width: col.width } : undefined}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="font-normal text-sm">
          {sortedSites.map((site) => (
            <tr
              key={site.site_id}
              className="hover:bg-background border-b border-border cursor-pointer"
              onClick={() => onSiteSelect(site.site_id)}
            >
              <td className="px-4 py-3">
                <input
                  type="radio"
                  name="merge-target-site"
                  checked={selectedSiteId === site.site_id}
                  onChange={() => onSiteSelect(site.site_id)}
                  className="w-4 h-4 text-primary bg-muted border-border focus:ring-ring focus:ring-2"
                />
              </td>
              <td className="px-4 py-3 border-b border-border">
                {site.site_id}
              </td>
              <td className="px-4 py-3 border-b border-border">
                {site.kitsa_id}
              </td>
              <td className="px-4 py-3 border-b border-border">
                {site.site_name}
              </td>
              <td className="px-4 py-3 border-b border-border">
                {renderLocation(site)}
              </td>
              <td className="px-4 py-3 border-b border-border">
                {renderCoordinates(site)}
              </td>
              <td className="px-4 py-3 border-b border-border">
                {renderVerifiedStatus(site)}
              </td>
              <td className="px-4 py-3 border-b border-border">
                {renderParent(site)}
              </td>
              <td className="px-4 py-3 border-b border-border">
                {renderActionType(site)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
