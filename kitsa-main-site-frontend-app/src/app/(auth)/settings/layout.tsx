"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { UserOutlined, SolutionOutlined } from "@ant-design/icons";


const tabs = [
  {
    name: "User Profile",
    href: "/settings/user-profile",
    icon: <UserOutlined />,
    shortName: "User",
  },
  {
    name: "Organization Management",
    href: "/settings/user-management",
    icon: <SolutionOutlined />,
    shortName: "Organization",
  },
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  // Redirect if user doesn't have active organization but is on organization pages
  useEffect(() => {
    if (!activeOrganization?.id) {
      const organizationPaths = ["/settings/user-management"];
      if (organizationPaths.includes(pathname)) {
        router.push("/settings/user-profile");
      }
    }
  }, [activeOrganization, pathname, router]);

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <div
        className="relative w-full max-w-5xl mx-auto p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
      >
        <div className="mb-2 md:mb-4">
          <h1 className="text-xl font-medium text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Manage your account
            {activeOrganization?.id ? " and organization" : ""} preferences
          </p>
        </div>

        {/* Only show tabs when activeOrganization exists */}
        {activeOrganization?.id && (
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
      </div>
    </div>
  );
}
