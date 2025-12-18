"use client";
import React from "react";
import { Icon } from "@iconify/react";
import { normalizeUrl, parseSocialProfileValue } from "@/utils/index";

interface SocialProfilesProps {
  socialProfiles: {
    facebook_page_url?: string;
    instagram_profile_url?: string;
    yelp_business_page_url?: string;
    twitter_profile_url?: string;
    linkedIn_page_url?: string;
    youtube_channel_url?: string;
  };
  className?: string;
  iconOnly?: boolean;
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
    key: "youtube_channel_url",
    label: "YouTube",
    icon: "simple-icons:youtube",
  },
];

export default function SocialProfiles({
  socialProfiles,
  className = "",
  iconOnly = false,
}: SocialProfilesProps) {
  if (iconOnly) {
    const iconLinks = socialProfileConfig
      .map((config) => {
        const value = socialProfiles[config.key as keyof typeof socialProfiles];
        const parsedValue = parseSocialProfileValue(value);
        if (!parsedValue) return null;
        return {
          key: config.key,
          icon: config.icon,
          url: normalizeUrl(parsedValue),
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

  // Full mode: display with labels
  const content = (
    <>
      <div className="flex flex-col gap-2 mt-2">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {socialProfileConfig.map((config) => {
            const value =
              socialProfiles[config.key as keyof typeof socialProfiles];
            const parsedValue = parseSocialProfileValue(value);

            if (!parsedValue) return null;

            return (
              <div
                key={config.key}
                className="flex items-center gap-3 text-gray-700"
              >
                <Icon
                  icon={config.icon}
                  className="w-5 h-5 text-[#007BFF] flex-shrink-0"
                />
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-sm text-[#3E3E3E] break-all">
                    {config.label}
                  </span>
                  <a
                    href={normalizeUrl(parsedValue)}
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
      </div>
    </>
  );

  return <div className={`flex flex-col ${className}`}>{content}</div>;
}

// Helper function to check if any social profile exists
export const hasAnySocialProfile = (
  socialProfiles: Record<string, any>
): boolean => {
  if (!socialProfiles) return false;
  const socialProfileKeys = [
    "facebook_page_url",
    "instagram_profile_url",
    "yelp_business_page_url",
    "twitter_profile_url",
    "linkedIn_page_url",
    "youtube_channel_url",
  ];
  return socialProfileKeys.some((key) => {
    const value = socialProfiles[key];
    if (!value) return false;
    const parsed = parseSocialProfileValue(value);
    return parsed && parsed.trim().length > 0;
  });
};
