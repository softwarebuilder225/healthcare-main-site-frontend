"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { EditOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";

interface AssociatedOrganization {
  org_id: number;
  profile_id: string;
  name: string;
  org_type?: string;
}

interface OverviewCardProps {
  className?: string;
  title: string;
  onClick?: () => void;
  qaData?: any;
  onEdit?: () => void;
  affiliatedGroups?: string[];
  associatedOrganizations?: AssociatedOrganization[];
}

const OverviewCard: React.FC<OverviewCardProps> = ({
  className = "",
  onClick,
  title,
  qaData,
  onEdit,
  affiliatedGroups = [],
  associatedOrganizations = [],
}) => {
  const router = useRouter();

  const baseStyles =
    "flex flex-col rounded-[12px] bg-card relative border border-solid border-border shadow-md";

  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  // Get site overview from qa data - check multiple possible group names
  // Supports both nested (raw qaData) and flat (formData) structures
  const siteOverview =
    qaData?.basic_information?.site_overview ||
    qaData?.site_info?.site_overview ||
    qaData?.site_overview_group?.site_overview ||
    qaData?.site_information?.site_overview ||
    qaData?.site_overview;

  // In edit mode (when onEdit is provided), always show the card even if empty
  // This allows users to add overview content
  const isEditMode = !!onEdit;
  const hasContent = !!siteOverview;
  const hasAffiliatedGroups = affiliatedGroups.length > 0;
  const hasAssociatedOrgs = associatedOrganizations.length > 0;

  // Check if we have any content to show (or if we're in edit mode)
  if (!hasContent && !hasAffiliatedGroups && !hasAssociatedOrgs && !isEditMode) {
    return null;
  }

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${className}`}
      onClick={onClick}
    >
      <div className="px-4 pt-4 pb-3 flex items-center justify-between border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary/5 flex items-center justify-center flex-shrink-0">
            <Icon icon="tabler:layout-list" className="w-4 h-4" />
          </div>
          <h3 className="text-[14px] font-semibold text-foreground">{title}</h3>
        </div>
        {onEdit && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="p-1.5 text-muted-foreground hover:text-muted-foreground hover:bg-muted rounded-lg transition-colors"
            title="Edit overview"
          >
            <EditOutlined style={{ fontSize: "14px" }} />
          </button>
        )}
      </div>
      <div className="p-6">
        {/* Overview text content */}
        <div className="w-full">
          {hasContent ? (
            <div
              className="tiptap-editor"
              style={{
                fontFamily:
                  "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
                lineHeight: "1.6",
                fontSize: "16px",
                color: "#1f2937",
              }}
              dangerouslySetInnerHTML={{
                __html: siteOverview || "",
              }}
            />
          ) : (
            <div className="text-sm text-muted-foreground py-4">
              Click "Edit" to add overview content.
            </div>
          )}
        </div>

        {/* Affiliated Groups */}
        {(hasAffiliatedGroups || isEditMode) && (
          <div className="mt-4">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Affiliated Groups
            </h4>
            {hasAffiliatedGroups ? (
              <div className="flex flex-wrap gap-1">
                {affiliatedGroups.map((group, idx) => (
                  <a
                    key={idx}
                    href={`/l?ag=${encodeURIComponent(group)}`}
                    onClick={(e) => { e.stopPropagation(); e.preventDefault(); router.push(`/l?ag=${encodeURIComponent(group)}`); }}
                    className="inline-flex items-center rounded-full px-3 py-1 text-xs font-normal bg-muted text-foreground hover:bg-muted transition-colors cursor-pointer"
                  >
                    {group}
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">None</p>
            )}
          </div>
        )}

        {/* Associated Organizations */}
        {(hasAssociatedOrgs || isEditMode) && (
          <div className="mt-4">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Associated Organizations
            </h4>
            {hasAssociatedOrgs ? (
              <div className="flex flex-wrap gap-1">
                {associatedOrganizations.map((org, idx) => (
                  <a
                    key={idx}
                    href={`/o/${org.profile_id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      router.push(`/o/${org.profile_id}`);
                    }}
                    className="inline-flex items-center rounded-full px-3 py-1 text-xs font-normal bg-primary/5 text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                  >
                    {org.name}
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">None</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OverviewCard;
