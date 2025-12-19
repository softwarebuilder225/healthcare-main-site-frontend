"use client";
import React from "react";
import { normalizeUrl } from "@/utils";

interface ContactInfoProps {
  icon: React.ReactNode;
  title?: string;
  showTitle?: boolean;
  value?: string | null;
  href?: string;
  linkType?: "mailto" | "url" | "tel" | null;
  emptyValue?: string;
  className?: string;
  inline?: boolean; // If true, shows icon + link inline (no title)
  stripProtocol?: boolean; // If true, strips https:// from URL display
}

const ContactInfo: React.FC<ContactInfoProps> = ({
  icon,
  title,
  showTitle = true,
  value,
  href,
  linkType,
  emptyValue = "",
  className = "",
  inline = false,
  stripProtocol = false,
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
    } else if (linkType === "tel" && displayValue) {
      finalHref = `tel:${displayValue}`;
    }
  }

  // Format display value (strip protocol if needed)
  let formattedDisplayValue = displayValue;
  if (stripProtocol && linkType === "url" && displayValue) {
    formattedDisplayValue = displayValue.replace(/^https?:\/\//, "");
  }

  // Inline mode: just icon + link
  if (inline) {
    if (!hasValue) return null;
    return (
      <div
        className={`flex items-center gap-2 text-sm text-gray-700 ${className}`}
      >
        {icon}
        {shouldShowAsLink && finalHref ? (
          <a
            href={finalHref}
            target={linkType === "url" ? "_blank" : undefined}
            rel={linkType === "url" ? "noopener noreferrer" : undefined}
            className="text-[#1677FF] hover:underline"
          >
            {formattedDisplayValue}
          </a>
        ) : (
          <span className="text-[#1677FF]">{formattedDisplayValue}</span>
        )}
      </div>
    );
  }

  // Default mode: icon + title + value
  return (
    <div className={`flex items-center gap-3 text-gray-700 ${className}`}>
      <span className="w-[16px] h-[16px] flex justify-center items-center">
        {icon}
      </span>
      <div className="flex flex-col min-w-0 flex-1">
        {showTitle && title && (
          <span className="text-sm text-[#3E3E3E]">{title}</span>
        )}
        {shouldShowAsLink && finalHref ? (
          <a
            href={finalHref}
            target={linkType === "url" ? "_blank" : undefined}
            rel={linkType === "url" ? "noopener noreferrer" : undefined}
            className="text-sm text-[#1677FF] hover:underline break-all"
          >
            {formattedDisplayValue}
          </a>
        ) : (
          <span className="text-sm text-[#101828] break-all">
            {formattedDisplayValue}
          </span>
        )}
      </div>
    </div>
  );
};

export default ContactInfo;
