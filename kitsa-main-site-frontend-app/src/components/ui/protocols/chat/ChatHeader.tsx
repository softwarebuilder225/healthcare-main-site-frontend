import React from "react";

import Breadcrumbs, { BreadcrumbLink } from "@/components/ui/Breadcrumbs";
import WorkflowStatus from "./WorkflowStatus";

interface ChatHeaderProps {
  links: BreadcrumbLink[];
  title?: string;
  status?: string;
}

export default function ChatHeader({ links, title, status }: ChatHeaderProps) {
  return (
    <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
      <div className="flex-1">
        <Breadcrumbs links={links} heading={title} />
      </div>
      <WorkflowStatus status={status} />
    </div>
  );
}
