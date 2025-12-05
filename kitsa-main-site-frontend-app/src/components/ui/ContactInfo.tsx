"use client";
import React from "react";
import { normalizeUrl } from "@/utils";

interface ContactInfoProps {
  icon: React.ReactNode;
  title: string;
  value?: string | null;
  href?: string;
  linkType?: "mailto" | "url" | null;
  emptyValue?: string;
  className?: string;
}

const ContactInfo: React.FC<ContactInfoProps> = ({
  icon,
  title,
  value,
  href,
  linkType,
  emptyValue = "",
  className = "",
}) => {
  const displayValue = value && value !== "N/A" ? value : emptyValue;
  const hasValue = displayValue && displayValue.trim() !== "";

  // Determine if we should show as link
  const shouldShowAsLink = hasValue && (href || linkType);

  // Build href for links
  let finalHref: string | undefined;
  if (shouldShowAsLink) {
    if (href) {
      finalHref = href;
    } else if (linkType === "mailto" && displayValue) {
      finalHref = `mailto:${displayValue}`;
    } else if (linkType === "url" && displayValue) {
      finalHref = normalizeUrl(displayValue);
    }
  }

  return (
    <div className={`flex items-center gap-3 text-gray-700 ${className}`}>
      <span className="w-[16px] h-[16px] flex justify-center items-center">
        {icon}
      </span>
      <div className="flex flex-col min-w-0 flex-1">
        <span className="text-sm text-[#3E3E3E]">{title}</span>
        {shouldShowAsLink && finalHref ? (
          <a
            href={finalHref}
            target={linkType === "url" ? "_blank" : undefined}
            rel={linkType === "url" ? "noopener noreferrer" : undefined}
            className="text-sm text-[#1677FF] hover:underline break-all"
          >
            {displayValue}
          </a>
        ) : (
          <span className="text-sm text-[#101828] break-all">
            {displayValue}
          </span>
        )}
      </div>
    </div>
  );
};

export default ContactInfo;
