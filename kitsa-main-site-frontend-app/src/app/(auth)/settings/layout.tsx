"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserOutlined, TeamOutlined, SettingOutlined } from "@ant-design/icons";

const tabs = [
  {
    name: "User Settings",
    href: "/settings/user-settings",
    icon: <UserOutlined />,
  },
  {
    name: "Organization Settings",
    href: "/settings/organization-settings",
    icon: <SettingOutlined />,
  },
  {
    name: "Organization Users",
    href: "/settings/organization-users",
    icon: <TeamOutlined />,
  },
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto py-8 px-16">
        <h1 className="text-3xl font-semibold mb-2">Settings</h1>
        <p className="text-gray-500 mb-6">
          Manage your account and organization preferences
        </p>
        <div className="flex space-x-2 mb-8">
          {tabs.map((tab) => (
            <Link key={tab.name} href={tab.href} legacyBehavior>
              <a
                className={`px-4 py-2 rounded-md text-sm font-medium flex items-center space-x-2 transition-colors
                  ${
                    pathname.startsWith(tab.href)
                      ? "bg-blue-100 text-blue-700"
                      : "bg-white text-gray-700 hover:bg-gray-100"
                  }
                `}
              >
                {tab.icon}
                <span>{tab.name}</span>
              </a>
            </Link>
          ))}
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}
