"use client";

import { useParams } from "next/navigation";

export default function ManageOrgsUsersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const { orgId } = params;

  // For dynamic [orgId] pages, let the page manage its own layout
  if (orgId) {
    return <>{children}</>;
  }

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      {children}
    </div>
  );
}
