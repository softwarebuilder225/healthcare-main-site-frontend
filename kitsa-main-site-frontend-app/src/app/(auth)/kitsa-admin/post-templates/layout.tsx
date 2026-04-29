"use client";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageHeader from "@/components/ui/PageHeader";

export default function PostTemplatesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={[{ title: "Post Templates" }]} />
      <PageHeader label="Admin" title="Post Templates" />
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <div className="w-full">{children}</div>
      </MainCard>
    </div>
  );
}
