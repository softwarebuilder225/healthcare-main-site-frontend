"use client";

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { TeamOutlined, SettingOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageHeader from "@/components/ui/PageHeader";

const tabs = [
  {
    name: "Organization Management",
    href: "/kitsa-admin/manage-orgs-users/manage-orgs",
    icon: <SettingOutlined />,
    shortName: "Organizations",
  },
  {
    name: "Users Management",
    href: "/kitsa-admin/manage-orgs-users/manage-users",
    icon: <TeamOutlined />,
    shortName: "Users",
  },
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const params = useParams();
  const { orgId } = params;

  // For dynamic [orgId] pages, let the page manage its own layout
  if (orgId) {
    return <>{children}</>;
  }

  const title = pathname?.endsWith("/manage-orgs-users/manage-orgs")
    ? "Organization Management"
    : "User Management";

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={[{ title }]} />
      <PageHeader label="Admin" title={title} />
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >

        {/* Only show tabs when activeOrganization exists */}
        {orgId ? null : (
          <div className="border-b border-border/70 mb-2 md:mb-4">
            <div className="flex min-w-0 items-end justify-center gap-8 overflow-x-auto">
              {tabs.map((tab) => (
                <Link key={tab.name} href={tab.href}>
                  <span
                    className={`relative inline-flex h-10 shrink-0 items-center px-1 text-sm transition-colors cursor-pointer ${
                      pathname?.startsWith(tab.href)
                        ? "border-b-2 border-primary font-bold text-primary"
                        : "font-semibold text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tab.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
        <div className="w-full">{children}</div>
      </MainCard>
    </div>
  );
}
