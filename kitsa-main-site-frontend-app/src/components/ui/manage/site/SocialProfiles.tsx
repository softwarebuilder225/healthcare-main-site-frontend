"use client";
import React from "react";
import { EditOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";
import { normalizeUrl, parseSocialProfileValue } from "@/utils/index";

// Helper function to check if any social profiles exist
export const hasAnySocialProfile = (socialProfiles: {
  facebook_page_url?: string;
  instagram_profile_url?: string;
  yelp_business_page_url?: string;
  tiktok_profile_url?: string;
  snapchat_profile_url?: string;
  twitter_profile_url?: string;
  linkedIn_page_url?: string;
  gitHub_profile_url?: string;
  youtube_channel_url?: string;
  pinterest_profile_url?: string;
}): boolean => {
  return socialProfileConfig.some((config) => {
    const value = socialProfiles[config.key as keyof typeof socialProfiles];
    return parseSocialProfileValue(value);
  });
};

interface SocialProfilesProps {
  socialProfiles: {
    facebook_page_url?: string;
    instagram_profile_url?: string;
    yelp_business_page_url?: string;
    tiktok_profile_url?: string;
    snapchat_profile_url?: string;
    twitter_profile_url?: string;
    linkedIn_page_url?: string;
    gitHub_profile_url?: string;
    youtube_channel_url?: string;
    pinterest_profile_url?: string;
  };
  isEditable?: boolean;
  onEditClick?: () => void;
  className?: string;
  showHeader?: boolean;
  headerTitle?: string;
  headerClassName?: string;
  gridCols?: string; // e.g., "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
  labelAsLink?: boolean; // If true, label is a link; if false, label is text
  useNormalizeUrl?: boolean; // If true, uses normalizeUrl; if false, uses parsed value directly
  iconOnly?: boolean; // If true, shows only icons in a row
}

const socialProfileConfig = [
  {
    key: "facebook_page_url",
    label: "Facebook",
    icon: "simple-icons:facebook",
  },
  {
    key: "instagram_profile_url",
    label: "Instagram",
    icon: "simple-icons:instagram",
  },
  {
    key: "yelp_business_page_url",
    label: "Yelp",
    icon: "simple-icons:yelp",
  },
  {
    key: "tiktok_profile_url",
    label: "TikTok",
    icon: "simple-icons:tiktok",
  },
  {
    key: "snapchat_profile_url",
    label: "Snapchat",
    icon: "simple-icons:snapchat",
  },
  {
    key: "twitter_profile_url",
    label: "Twitter",
    icon: "simple-icons:twitter",
  },
  {
    key: "linkedIn_page_url",
    label: "LinkedIn",
    icon: "simple-icons:linkedin",
  },
  {
    key: "gitHub_profile_url",
    label: "GitHub",
    icon: "simple-icons:github",
  },
  {
    key: "youtube_channel_url",
    label: "YouTube",
    icon: "simple-icons:youtube",
  },
  {
    key: "pinterest_profile_url",
    label: "Pinterest",
    icon: "simple-icons:pinterest",
  },
];

export default function SocialProfiles({
  socialProfiles,
  isEditable = false,
  onEditClick,
  className = "",
  showHeader = true,
  headerTitle = "Social Profiles",
  headerClassName = "",
  gridCols = "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  labelAsLink = false,
  useNormalizeUrl = true,
  iconOnly = false,
}: SocialProfilesProps) {
  const hasAnyProfile = socialProfileConfig.some((config) => {
    const value = socialProfiles[config.key as keyof typeof socialProfiles];
    return parseSocialProfileValue(value);
  });

  if (iconOnly) {
    const iconLinks = socialProfileConfig
      .map((config) => {
        const value = socialProfiles[config.key as keyof typeof socialProfiles];
        const parsedValue = parseSocialProfileValue(value);
        if (!parsedValue) return null;
        return {
          key: config.key,
          icon: config.icon,
          url: useNormalizeUrl ? normalizeUrl(parsedValue) : parsedValue,
        };
      })
      .filter((link): link is NonNullable<typeof link> => link !== null);

    if (iconLinks.length === 0) return null;

    return (
      <div className={`flex gap-3 items-center ${className}`}>
        {iconLinks.map((link) => (
          <a
            key={link.key}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#007BFF] hover:text-blue-700 transition-colors"
            title={socialProfileConfig.find((c) => c.key === link.key)?.label}
          >
            <Icon icon={link.icon} className="w-5 h-5" />
          </a>
        ))}
      </div>
    );
  }

  const renderLabel = (label: string, url: string) => {
    if (labelAsLink) {
      const labelHref = useNormalizeUrl ? normalizeUrl(url) : url;
      return (
        <a
          href={labelHref}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-[#3E3E3E] hover:underline break-all"
        >
          {label}
        </a>
      );
    }
    return <span className="text-sm text-[#3E3E3E] break-all">{label}</span>;
  };

  return (
    <div className={`flex flex-col ${className}`}>
      {showHeader && (
        <div className={`flex items-center gap-2 pb-2 ${headerClassName}`}>
          <h2 className="text-base font-medium text-gray-800">{headerTitle}</h2>
          {isEditable && onEditClick && (
            <button
              onClick={onEditClick}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title="Edit social profiles"
            >
              <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
            </button>
          )}
        </div>
      )}
      <div className="flex flex-col gap-2 mt-2">
        <div className={`grid ${gridCols} gap-4`}>
          {socialProfileConfig.map((config) => {
            const value =
              socialProfiles[config.key as keyof typeof socialProfiles];
            const parsedValue = parseSocialProfileValue(value);

            if (!parsedValue) return null;

            const href = useNormalizeUrl
              ? normalizeUrl(parsedValue)
              : parsedValue;

            return (
              <div
                key={config.key}
                className="flex items-center gap-3 text-gray-700"
              >
                <Icon
                  icon={config.icon}
                  className="w-5 h-5 text-[#4A5565] flex-shrink-0"
                />
                <div className="flex flex-col min-w-0 flex-1">
                  {renderLabel(config.label, parsedValue)}
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline break-all"
                  >
                    {parsedValue}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
        {!hasAnyProfile && (
          <p className="text-sm text-gray-500">No social profiles added</p>
        )}
      </div>
    </div>
  );
}
