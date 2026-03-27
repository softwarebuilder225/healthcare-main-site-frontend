import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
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
import QRCodeModal from "@/components/ui/manage/common/QRCodeModal";
import ToggleSwitch from "@/components/ui/ToggleSwitch";

interface SiteInfoHeaderProps {
  orgName: string;
  profileId?: string;
  locationLine?: string;
  phone?: string;
  email?: string;
  websiteUrl?: string;
  socialProfiles?: Record<string, string>;
  // Optional props for manage version
  isManagePage?: boolean;
  viewProfileHref?: string;
  onEdit?: () => void;
  onEditProfileId?: () => void;
  isVerified?: boolean;
  isAIEnabled?: boolean;
  qrCodeUrl?: string;
  orgUqId?: string;
  isProfilePublic?: boolean;
  isProfilePublicToggling?: boolean;
  onToggleProfilePublic?: (value: boolean) => void;
}

const SiteInfoHeader: React.FC<SiteInfoHeaderProps> = ({
  orgName,
  profileId,
  locationLine,
  phone,
  email,
  websiteUrl,
  socialProfiles = {},
  isManagePage = false,
  viewProfileHref,
  onEdit,
  onEditProfileId,
  isVerified = false,
  isAIEnabled = false,
  qrCodeUrl,
  orgUqId,
  isProfilePublic = true,
  isProfilePublicToggling = false,
  onToggleProfilePublic,
}) => {
  const router = useRouter();
  const [isQRCodeModalOpen, setIsQRCodeModalOpen] = useState(false);
  return (
    <div className="flex-1">
      {/* Organization Name with View Profile and Edit buttons */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-gray-800">{orgName}</h1>
          {isManagePage && viewProfileHref && (
            <a
              href={viewProfileHref}
              rel="noopener noreferrer"
              onClick={(e) => { e.preventDefault(); router.push(viewProfileHref!); }}
              className="inline-flex items-center justify-center whitespace-nowrap px-3.5 py-[3px] text-xs font-normal rounded-full border border-gray-300 bg-white text-gray-900 shadow-sm hover:bg-gray-50 active:bg-gray-100 transition-all duration-500 ease-in-out"
            >
              View Profile
            </a>
          )}
          {isManagePage && onToggleProfilePublic && (
            <div className="flex items-center gap-1.5">
              <ToggleSwitch
                checked={isProfilePublic}
                onChange={onToggleProfilePublic}
                disabled={isProfilePublicToggling}
                className="h-5 w-9"
              />
              <span className="text-xs text-gray-500">
                {isProfilePublic ? "Public" : "Private"}
              </span>
            </div>
          )}
        </div>
        {isManagePage && onEdit && (
          <button
            onClick={onEdit}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
            title="Edit profile information"
          >
            <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
          </button>
        )}
      </div>

      {isManagePage && profileId && (
        <div className="flex items-center gap-2 mb-2">
          <p className="text-[#3E3E3E] text-sm">
            Profile ID: {String(profileId)}
          </p>
          {isManagePage && onEditProfileId && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEditProfileId();
              }}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
              title="Edit profile ID"
            >
              <EditOutlined style={{ fontSize: "14px", color: "#4A5565" }} />
            </button>
          )}
        </div>
      )}

      {/* Location, Contact, Social Profiles and Badges/QR Code */}
      <div className="flex items-start gap-4 pr-8">
        {/* Left: Location, Contact, Social Profiles */}
        <div className="flex-1">
          {/* Location */}
          {locationLine && (
            <p className="text-sm text-[#3E3E3E] mb-1">
              <EnvironmentOutlined className="text-[#3E3E3E] pr-2" />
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
                <div className="flex gap-2 mb-1">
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
                  <div className="flex gap-1 mb-4">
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

        {/* Right: Badges and QR Code */}
        {(isVerified || isAIEnabled || qrCodeUrl) && (
          <div className="flex flex-row gap-2 items-end flex-shrink-0">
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
            {qrCodeUrl && (
              <div
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsQRCodeModalOpen(true);
                }}
                className="cursor-pointer hover:opacity-80 transition-opacity"
                title="Click to view enlarged QR code"
              >
                <Image
                  src={qrCodeUrl}
                  alt="QR Code"
                  width={73}
                  height={73}
                  className="rounded"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* QR Code Modal */}
      {qrCodeUrl && (
        <QRCodeModal
          isOpen={isQRCodeModalOpen}
          onClose={() => setIsQRCodeModalOpen(false)}
          qrCodeUrl={qrCodeUrl}
          alt="Organization QR Code"
        />
      )}
    </div>
  );
};

export default SiteInfoHeader;
