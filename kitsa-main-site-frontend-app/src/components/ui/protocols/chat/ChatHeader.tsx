import React from "react";

import Breadcrumbs, { BreadcrumbLink } from "@/components/ui/Breadcrumbs";

interface ChatHeaderProps {
  links: BreadcrumbLink[];
  title?: string;
}

export default function ChatHeader({ links, title }: ChatHeaderProps) {
  return (
    <div className="flex items-center justify-between bg-white">
      <div className="flex-1">
        <Breadcrumbs links={links} heading={title} />
      </div>
    </div>
  );
}
