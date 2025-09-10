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
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead>
          <tr className="bg-[#f5f5f5]">
            {columns.map((col) => (
              <th
                key={col.accessor}
                className="px-4 py-3 text-left text-sm text-[#262626] font-bold select-none"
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
              className="hover:bg-gray-50 border-b border-[#E0E0E0] cursor-pointer"
              onClick={() => onSiteSelect(site.site_id)}
            >
              <td className="px-4 py-3">
                <input
                  type="radio"
                  name="merge-target-site"
                  checked={selectedSiteId === site.site_id}
                  onChange={() => onSiteSelect(site.site_id)}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 focus:ring-2"
                />
              </td>
              <td className="px-4 py-3 border-b border-[#E0E0E0]">
                {site.site_id}
              </td>
              <td className="px-4 py-3 border-b border-[#E0E0E0]">
                {site.kitsa_id}
              </td>
              <td className="px-4 py-3 border-b border-[#E0E0E0]">
                {site.site_name}
              </td>
              <td className="px-4 py-3 border-b border-[#E0E0E0]">
                {renderLocation(site)}
              </td>
              <td className="px-4 py-3 border-b border-[#E0E0E0]">
                {renderCoordinates(site)}
              </td>
              <td className="px-4 py-3 border-b border-[#E0E0E0]">
                {renderVerifiedStatus(site)}
              </td>
              <td className="px-4 py-3 border-b border-[#E0E0E0]">
                {renderParent(site)}
              </td>
              <td className="px-4 py-3 border-b border-[#E0E0E0]">
                {renderActionType(site)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
