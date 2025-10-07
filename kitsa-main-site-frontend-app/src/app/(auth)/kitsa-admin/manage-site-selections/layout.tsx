"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TeamOutlined, SettingOutlined } from "@ant-design/icons";
import MainCard from "@/components/ui/MainCard";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <div className="mb-2 md:mb-4">
          <h1 className="text-xl font-medium text-[#262626]">
            Kitsa Management
          </h1>
          <p className="text-sm text-gray-500">Manage Site Selections</p>
        </div>
        <div className="w-full">{children}</div>
      </MainCard>
    </div>
  );
}
