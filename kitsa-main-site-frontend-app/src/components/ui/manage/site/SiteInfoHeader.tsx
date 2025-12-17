import React from "react";
import Image from "next/image";
import {
  EditOutlined,
  MailOutlined,
  PhoneOutlined,
  GlobalOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import Button from "@/components/ui/Button";
import ContactInfo from "@/components/ui/ContactInfo";
import SocialProfiles from "@/components/ui/manage/common/SocialProfiles";

interface SiteInfoHeaderProps {
  siteName: string;
  locationLine?: string;
  phone?: string;
  email?: string;
  websiteUrl?: string;
  socialProfiles?: Record<string, string>;
  // Optional props for manage version
  showViewProfile?: boolean;
  onViewProfile?: () => void;
  showEdit?: boolean;
  onEdit?: () => void;
  // Optional props for public view
  showBadges?: boolean;
  isVerified?: boolean;
  isAIEnabled?: boolean;
}

const SiteInfoHeader: React.FC<SiteInfoHeaderProps> = ({
  siteName,
  locationLine,
  phone,
  email,
  websiteUrl,
  socialProfiles = {},
  showViewProfile = false,
  onViewProfile,
  showEdit = false,
  onEdit,
  showBadges = false,
  isVerified = false,
  isAIEnabled = false,
}) => {
  return (
    <div className="flex-1">
      {/* Site Name with View Profile and Edit buttons */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-gray-800">{siteName}</h1>
          {showViewProfile && onViewProfile && (
            <Button
              variant="quaternary"
              size="small"
              title="View Profile"
              onClick={onViewProfile}
              className="whitespace-nowrap shadow-none"
            />
          )}
        </div>
        {showEdit && onEdit && (
          <button
            onClick={onEdit}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
            title="Edit profile information"
          >
            <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
          </button>
        )}
      </div>

      {/* Location, Contact, Social Profiles with Badges on Right */}
      <div className="flex items-start gap-4 pr-8">
        <div className="flex-1">
          {/* Location */}
          {locationLine && (
            <p className="text-sm text-gray-600 mb-1">
              <EnvironmentOutlined className="text-gray-500 pr-2" />
              {locationLine}
            </p>
          )}

          {/* Contact Information */}
          {(() => {
            const contactItems = [
              phone && { type: "phone", value: phone },
              email && { type: "email", value: email },
              websiteUrl && { type: "website", value: websiteUrl },
            ].filter(Boolean);
            const hasThreeItems = contactItems.length === 3;

            return (
              <>
                {/* First line: phone and email if 3 items, otherwise all items */}
                <div className="flex gap-3 mb-1">
                  {phone && (
                    <ContactInfo
                      icon={<PhoneOutlined className="text-[#4A5565]" />}
                      value={phone}
                      linkType="tel"
                      inline={true}
                    />
                  )}
                  {email && (
                    <ContactInfo
                      icon={<MailOutlined className="text-[#4A5565]" />}
                      value={email}
                      linkType="mailto"
                      inline={true}
                    />
                  )}
                  {websiteUrl && !hasThreeItems && (
                    <ContactInfo
                      icon={<GlobalOutlined className="text-[#4A5565]" />}
                      value={websiteUrl}
                      linkType="url"
                      inline={true}
                      stripProtocol={true}
                    />
                  )}
                </div>
                {/* Second line: website only if 3 items */}
                {hasThreeItems && websiteUrl && (
                  <div className="flex gap-3 mb-1">
                    <ContactInfo
                      icon={<GlobalOutlined className="text-[#4A5565]" />}
                      value={websiteUrl}
                      linkType="url"
                      inline={true}
                      stripProtocol={true}
                    />
                  </div>
                )}
              </>
            );
          })()}

          {/* Social Profiles */}
          <div className="flex gap-3 items-center">
            <SocialProfiles
              socialProfiles={socialProfiles}
              iconOnly={true}
              className=""
            />
          </div>
        </div>

        {/* Badges - Vertically Centered (only for public view) */}
        {showBadges && (
          <div className="flex items-center gap-2 flex-shrink-0">
            {isVerified && (
              <Image
                src="/images/Sites/verified_badge.svg"
                alt="Verified"
                width={73}
                height={73}
              />
            )}
            {isAIEnabled && (
              <Image
                src="/images/Sites/ai_enabled_badge.svg"
                alt="AI Enabled"
                width={73}
                height={73}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SiteInfoHeader;
