"use client";

import { usePathname } from "next/navigation";
import MainCard from "@/components/ui/MainCard";

export default function PageLayout({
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
        <div className="w-full">{children}</div>
      </MainCard>
    </div>
  );
}
