"use client";

import { usePathname, useParams } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export default function ManageOrgsUsersLayout({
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

  const breadcrumbLinks = [
    { title: "Kitsa", to: "/" },
    { title },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      {children}
    </div>
  );
}
