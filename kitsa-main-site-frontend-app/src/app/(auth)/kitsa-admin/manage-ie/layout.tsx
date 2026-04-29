"use client";

import { usePathname } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export default function ManagePreScreeningsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const title = pathname?.includes("/source")
    ? "IE Source Management"
    : "Pre-Screening Management";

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
