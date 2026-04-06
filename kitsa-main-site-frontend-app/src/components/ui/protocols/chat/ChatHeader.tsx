import React from "react";

import Breadcrumbs, { BreadcrumbLink } from "@/components/ui/Breadcrumbs";

interface ChatHeaderProps {
  links: BreadcrumbLink[];
  title?: string;
  /** Shown on the same row as the page title (e.g. workspace mode tabs). */
  headingActions?: React.ReactNode;
}

export default function ChatHeader({ links, title, headingActions }: ChatHeaderProps) {
  return (
    <div className="flex items-center justify-between bg-white">
      <div className="flex-1 min-w-0">
        <Breadcrumbs links={links} heading={title} headingActions={headingActions} />
      </div>
    </div>
  );
}
