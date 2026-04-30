"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Globe, Mail, Phone, MapPin, EditIcon } from "lucide-react";

import { OrganizationData } from "@/types/org";
import { getOrgInfo } from "@/app/api/organization";

import ProfileImage from "@/components/ui/ProfileImage";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";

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
  const [org, setOrg] = useState<OrganizationData | null>(null);
  const [loading, setLoading] = useState(false);

  const isEditingDisabled = !activeOrganization?.id ||
    (activeOrganization.org_uq_id === "kitsa"
      ? !["admin", "superadmin"].includes(activeOrganization.role)
      : !["admin", "superadmin"].includes(activeOrganization.role));

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const responseData = await getOrgInfo({ org_id: Number(activeOrganization?.id) });
        if (responseData?.status === "success" && responseData?.data) {
          const d = responseData.data;
          setOrg({
            id: d.id,
            org_uq_id: d.org_uq_id,
            profile_id: d.profile_id || "",
            name: d.name,
            org_type: d.org_type,
            description: d.description || null,
            website: d.website || null,
            logo_url: d.logo_url || null,
            address: d.address || { address1: null, address2: null, city: null, state: null, postal_code: null, country: null },
            contact: { phone: d.phone || null, email: d.email || null },
            is_profile_visible: d.is_profile_visible || false,
          });
        }
      } catch (err: any) {
        setPageNotification({ type: "error", text: err?.message || "Failed to fetch organization" });
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const initial = (org?.name || "").trim().charAt(0).toUpperCase() || "O";
  const address = org?.address
    ? [org.address.address1, org.address.address2, org.address.city, org.address.state, org.address.postal_code, org.address.country].filter(Boolean).join(", ")
    : null;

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
        {loading ? (
          <div className="flex items-center justify-center py-10">
            <Spin size="medium" />
          </div>
        ) : org ? (
          <div className="flex flex-col sm:flex-row sm:items-start gap-5">
            {/* Logo */}
            <div className="flex-shrink-0">
              {org.logo_url ? (
                <ProfileImage
                  src={org.logo_url}
                  fallbackSrc="/images/profile.png"
                  alt={org.name}
                  className="w-16 h-16 rounded-2xl object-cover border border-border shadow-sm"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-white font-bold text-2xl shadow-sm select-none">
                  {initial}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-base font-semibold text-foreground">{org.name}</h3>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    org.org_type === "kitsa"
                      ? "bg-orange-100 text-orange-700"
                      : org.org_type === "company"
                      ? "bg-primary/10 text-primary"
                      : "bg-green-100 text-green-700"
                  }`}>
                    {org.org_type}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  title="Edit Profile"
                  className="h-7 px-3 text-xs shadow-none text-foreground hover:bg-secondary whitespace-nowrap self-start sm:self-auto"
                  disabled={isEditingDisabled}
                  onClick={() => router.push(`/manage-org/${org.profile_id}`)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
                <div className="flex items-start gap-2 min-w-0">
                  <Globe className="h-3.5 w-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] text-muted-foreground uppercase tracking-wide font-medium mb-0.5">Website</p>
                    {org.website ? (
                      <a href={org.website.startsWith("http") ? org.website : `https://${org.website}`} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline truncate block">
                        {org.website}
                      </a>
                    ) : (
                      <p className="text-sm text-muted-foreground">—</p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-2 min-w-0">
                  <Mail className="h-3.5 w-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] text-muted-foreground uppercase tracking-wide font-medium mb-0.5">Email</p>
                    {org.contact?.email ? (
                      <a href={`mailto:${org.contact.email}`} className="text-sm text-primary hover:underline truncate block">{org.contact.email}</a>
                    ) : (
                      <p className="text-sm text-muted-foreground">—</p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-2 min-w-0">
                  <Phone className="h-3.5 w-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] text-muted-foreground uppercase tracking-wide font-medium mb-0.5">Phone</p>
                    <p className="text-sm text-foreground">{org.contact?.phone || "—"}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2 min-w-0 sm:col-span-2 lg:col-span-3">
                  <MapPin className="h-3.5 w-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] text-muted-foreground uppercase tracking-wide font-medium mb-0.5">Location</p>
                    <p className="text-sm text-foreground">{address || "—"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No organization data found.</p>
        )}
      </div>
    </div>
  );
}
