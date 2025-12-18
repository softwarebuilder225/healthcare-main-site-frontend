import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  EditOutlined,
  MailOutlined,
  PhoneOutlined,
  GlobalOutlined,
  EnvironmentOutlined,
  UserOutlined,
} from "@ant-design/icons";
import Button from "@/components/ui/Button";
import ContactInfo from "@/components/ui/ContactInfo";
import SocialProfiles from "@/components/ui/manage/common/SocialProfiles";
import { hasAnySocialProfile } from "@/components/ui/manage/common/SocialProfiles";

interface SiteInfoHeaderProps {
  siteName: string;
  profileId?: string | string[];
  locationLine?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  phone?: string;
  email?: string;
  websiteUrl?: string;
  socialProfiles?: Record<string, string>;
  primaryContactInfo?: {
    name?: string;
    role?: string;
    email?: string;
    phone?: string;
  };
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
  profileId,
  locationLine,
  address,
  city,
  state,
  zip,
  country,
  phone,
  email,
  websiteUrl,
  socialProfiles = {},
  primaryContactInfo,
  showViewProfile = false,
  onViewProfile,
  showEdit = false,
  onEdit,
  showBadges = false,
  isVerified = false,
  isAIEnabled = false,
}) => {
  const router = useRouter();

  // Build full address
  const fullAddress = [
    address,
    [city, state, zip].filter(Boolean).join(", "),
    country,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex-1 flex flex-col">
      {/* Site Name with View Profile and Edit buttons */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold text-[#133882]">{siteName}</h1>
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

      {/* Profile ID */}
      {profileId && (
        <p className="text-[#3E3E3E] text-sm mb-2">
          Profile ID: {String(profileId)}
        </p>
      )}

      {/* Badges or Claim Site */}
      {(isVerified || isAIEnabled) && (
        <div className="flex gap-2 mb-2">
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
      {!isVerified && !isAIEnabled && !showEdit && (
        <div className="flex gap-2 mb-2">
          <div className="flex flex-col md:flex-row gap-2 justify-between bg-[#F9FAFC] border border-[#DDDDDD] rounded-[16px] p-4">
            <div className="flex flex-col">
              <p className="text-sm text-[#133882] font-semibold">
                Claim This Site
              </p>
              <p className="text-xs text-[#3E3E3E]">
                Are you the site administrator? Claim this site to update
                information.
              </p>
            </div>
            <div className="flex flex-row gap-2 items-center">
              <Button
                title="Claim Ownership"
                variant="secondary"
                className="font-normal whitespace-nowrap"
                onClick={() => {
                  router.push(`/claim/s/${profileId}`);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Address */}
      {(fullAddress || locationLine) && (
        <p className="text-[#3E3E3E] text-sm mb-2">
          <EnvironmentOutlined className="text-gray-500 mr-2" />
          {fullAddress || locationLine}
        </p>
      )}

      {/* Contact Information */}
      <div className="flex flex-wrap mt-2 mb-2">
        {/* Email */}
        {email && (
          <div className="flex w-1/2 mb-2">
            <ContactInfo
              icon={<MailOutlined className="text-sm text-[#4A5565]" />}
              title="Email"
              value={email}
              linkType="mailto"
            />
          </div>
        )}

        {/* Phone */}
        {phone && (
          <div className="flex w-1/2 mb-2">
            <ContactInfo
              icon={<PhoneOutlined className="text-sm text-[#4A5565]" />}
              title="Phone"
              value={phone}
              linkType="tel"
            />
          </div>
        )}

        {/* Website */}
        {websiteUrl && (
          <div className="flex w-1/2 mb-2">
            <ContactInfo
              icon={<GlobalOutlined className="text-sm text-[#4A5565]" />}
              title="Website"
              value={websiteUrl}
              linkType="url"
            />
          </div>
        )}
      </div>

      {/* Social Profiles */}
      <div className="flex gap-3 items-center">
        <SocialProfiles
          socialProfiles={socialProfiles}
          iconOnly={true}
          className=""
        />
      </div>
    </div>
  );
};

export default SiteInfoHeader;
