"use client";
import React from "react";
import { useRouter } from "next/navigation";

import Table from "@/components/ui/table/Table";
import { OrganizationData } from "@/types/org";

import ProfileImage from "@/components/ui/ProfileImage";
import Button from "@/components/ui/Button";

export default function OrganizationManagementSection({
  activeOrganization,
  organizationData,
}: {
  activeOrganization: any;
  organizationData: OrganizationData | null;
  setPageNotification: React.Dispatch<
    React.SetStateAction<{
      type: "success" | "error" | "info";
      text: string;
    } | null>
  >;
}) {
  const router = useRouter();

  const data: OrganizationData[] = organizationData ? [organizationData] : [];

  console.log("Active Org in Org Mgmt Section:", activeOrganization);

  const isEditingDisabled = (row: OrganizationData) => {
    if (!activeOrganization?.id) return true;

    const isKitsaOrg =
      activeOrganization.org_type === "kitsa" ||
      activeOrganization.profile_id === "kitsa";

    // Kitsa org admins can edit any org.
    if (isKitsaOrg) {
      return !["admin", "superadmin"].includes(activeOrganization.role);
    }

    // Non-kitsa org users can only edit their own org.
    return (
      row.org_uq_id !== activeOrganization.org_uq_id ||
      !["admin", "superadmin"].includes(activeOrganization.role)
    );
  };

  const columns = [
    {
      label: "",
      accessor: "logo_url",
      sortable: false,
      renderCell: (row: OrganizationData) => {
        const initial = (row?.name || "").trim().charAt(0).toUpperCase() || "";
        const hasThumb = Boolean((row as any)?.logo_url);
        if (hasThumb) {
          return (
            <ProfileImage
              src={(row as any)?.logo_url}
              fallbackSrc="/images/profile.png"
              alt={initial}
              className="w-10 h-10 rounded-full object-cover border"
            />
          );
        }
        return (
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-semibold text-sm border">
            {initial}
          </div>
        );
      },
    },
    {
      label: "Organization Name",
      accessor: "name",
      sortable: true,
    },
    {
      label: "Type",
      accessor: "org_type",
      sortable: true,
      renderCell: (row: OrganizationData) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${row.org_type === "kitsa"
              ? "bg-orange-100 text-orange-800"
              : row.org_type === "company"
                ? "bg-primary/10 text-kitsa-navy"
                : "bg-green-100 text-green-800"
            }`}
        >
          {row.org_type}
        </span>
      ),
    },
    {
      label: "Website",
      accessor: "website",
      sortable: true,
      renderCell: (row: OrganizationData) =>
        row.website ? (
          <a
            href={
              row.website.startsWith("http")
                ? row.website
                : `https://${row.website}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:text-kitsa-navy underline"
          >
            {row.website}
          </a>
        ) : (
          <span className="text-muted-foreground">No website</span>
        ),
    },
    {
      label: "Contact Email",
      accessor: "contact_email",
      sortable: false,
      renderCell: (row: OrganizationData) =>
        row.contact?.email ? (
          <a
            href={`mailto:${row.contact.email}`}
            className="text-primary hover:text-kitsa-navy underline"
          >
            {row.contact.email}
          </a>
        ) : (
          <span className="text-muted-foreground">No email</span>
        ),
    },
    {
      label: "Contact Phone",
      accessor: "contact_phone",
      sortable: false,
      renderCell: (row: OrganizationData) =>
        row.contact?.phone ? (
          <span>{row.contact.phone}</span>
        ) : (
          <span className="text-muted-foreground">No phone</span>
        ),
    },
    {
      label: "Location",
      accessor: "address",
      sortable: false,
      renderCell: (row: OrganizationData) => {
        const { address1, address2, city, state, country, postal_code } =
          row.address || {};
        const location = [address1, address2, city, state, country, postal_code]
          .filter(Boolean)
          .join(", ");
        return location || <span className="text-muted-foreground">No location</span>;
      },
    },
    {
      label: "",
      accessor: "action",
      renderCell: (row: OrganizationData) => (
        <Button
          variant="quaternary"
          size="small"
          title={"Edit Profile"}
          className="whitespace-nowrap shadow-md"
          disabled={isEditingDisabled(row)}
          onClick={(e) => {
            router.push(`/manage-org/${row.profile_id}`);
          }}
        />
      ),
    },
  ];

  return (
    <div className="flex-1 min-h-0">
      <div>
        <div className="mb-4 sm:mb-6 flex-shrink-0">
          <h2 className="text-lg font-medium text-foreground">
            Organization Settings
          </h2>
        </div>

        <div className="flex-1 min-h-0">
          <Table
            id={"organization-management-table"}
            columns={columns}
            data={data}
            loading={false}
            filters={[]}
            onFilterChange={() => { }}
            onApplyFilters={() => { }}
            onResetFilters={() => { }}
            onRemoveFilter={() => { }}
            isBasicTable={true}
          />
        </div>
      </div>
    </div>
  );
}
