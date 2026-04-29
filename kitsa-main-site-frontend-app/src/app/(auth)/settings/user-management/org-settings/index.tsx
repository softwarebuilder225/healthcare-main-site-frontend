"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2 } from "lucide-react";

import Table from "@/components/ui/table/Table";
import { OrganizationData } from "@/types/org";
import { getOrgInfo } from "@/app/api/organization";

import ProfileImage from "@/components/ui/ProfileImage";
import Button from "@/components/ui/Button";

export default function OrganizationManagementSection({
  activeOrganization,
  setPageNotification,
}: {
  activeOrganization: any;
  setPageNotification: React.Dispatch<
    React.SetStateAction<{
      type: "success" | "error" | "info";
      text: string;
    } | null>
  >;
}) {
  const router = useRouter();

  const [data, setData] = useState<OrganizationData[]>([]);

  const isEditingDisabled = (row: OrganizationData) => {
    if (!activeOrganization?.id) return true;

    if (activeOrganization.org_uq_id === "kitsa") {
      return !["admin", "superadmin"].includes(activeOrganization.role);
    } else {
      return (
        row.org_uq_id !== activeOrganization.org_uq_id ||
        !["admin", "superadmin"].includes(activeOrganization.role)
      );
    }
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
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            row.org_type === "kitsa"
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

  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await fetchOrganizationData(Number(activeOrganization?.id));
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
      }
    };
    initializeData();
  }, []);

  const fetchOrganizationData = async (orgId: number) => {
    setLoading(true);
    try {
      const responseData = await getOrgInfo({ org_id: Number(orgId) });

      if (responseData?.status === "success" && responseData?.data) {
        const orgData = responseData.data;
        // Map the response to match OrganizationData structure
        const mappedOrg: OrganizationData = {
          id: orgData.id,
          org_uq_id: orgData.org_uq_id,
          profile_id: orgData.profile_id || "",
          name: orgData.name,
          org_type: orgData.org_type,
          description: orgData.description || null,
          website: orgData.website || null,
          logo_url: orgData.logo_url || null,
          address: orgData.address || {
            address1: null,
            address2: null,
            city: null,
            state: null,
            postal_code: null,
            country: null,
          },
          contact: {
            phone: orgData.phone || null,
            email: orgData.email || null,
          },
          is_profile_visible: orgData.is_profile_visible || false,
        };
        setData([mappedOrg]);
      }
    } catch (err: any) {
      console.error("Error fetching organizations:", err);
      setPageNotification({
        type: "error",
        text: err?.message || "Failed to fetch organizations",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col rounded-xl bg-card border border-border shadow-md overflow-hidden">
      {/* Card header */}
      <div className="px-6 pt-5 pb-4 flex items-center gap-2 border-b border-border">
        <div className="w-7 h-7 rounded-lg bg-primary/5 flex items-center justify-center flex-shrink-0">
          <Building2 className="h-4 w-4 text-primary" />
        </div>
        <h2 className="text-[14px] font-semibold text-foreground">Organization Settings</h2>
      </div>

      {/* Card body */}
      <div className="p-6">
        <Table
          id={"organization-management-table"}
          columns={columns}
          data={data}
          loading={loading}
          filters={[]}
          onFilterChange={() => {}}
          onApplyFilters={() => {}}
          onResetFilters={() => {}}
          onRemoveFilter={() => {}}
          isBasicTable={true}
        />
      </div>
    </div>
  );
}
