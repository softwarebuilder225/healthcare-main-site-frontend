import React, { useState } from "react";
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
import QRCodeModal from "@/components/ui/manage/common/QRCodeModal";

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
  // Optional props for manage version
  isManagePage?: boolean;
  onViewProfile?: () => void;
  onEdit?: () => void;
  onEditProfileId?: () => void;
  isVerified?: boolean;
  isAIEnabled?: boolean;
  qrCodeUrl?: string;
  kitsaId?: string;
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
  isManagePage = false,
  onViewProfile,
  onEdit,
  onEditProfileId,
  isVerified = false,
  isAIEnabled = false,
  qrCodeUrl,
  kitsaId,
}) => {
  const router = useRouter();
  const [isAddressExpanded, setIsAddressExpanded] = useState(false);
  const [isQRCodeModalOpen, setIsQRCodeModalOpen] = useState(false);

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
          <h1 className="text-xl font-semibold text-foreground">{siteName}</h1>
          {isManagePage && onViewProfile && (
            <button
              type="button"
              onClick={onViewProfile}
              className="inline-flex items-center gap-1 px-3 py-[3px] text-xs font-medium rounded-full border border-border bg-card text-foreground shadow-sm hover:bg-background transition-colors whitespace-nowrap"
            >
              View Profile
            </button>
          )}
        </div>
        {isManagePage && onEdit && (
          <button
            onClick={onEdit}
            className="p-1 text-muted-foreground hover:text-muted-foreground transition-colors flex-shrink-0"
            title="Edit profile information"
          >
            <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
          </button>
        )}
      </div>

      {/* Profile ID */}
      {isManagePage && profileId && (
        <div className="flex items-center gap-2 mb-2">
          <p className="text-foreground text-sm">
            Profile ID: {String(profileId)}
          </p>
          {isManagePage && onEditProfileId && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEditProfileId();
              }}
              className="p-1 text-muted-foreground hover:text-muted-foreground transition-colors flex-shrink-0"
              title="Edit profile ID"
            >
              <EditOutlined style={{ fontSize: "14px", color: "#4A5565" }} />
            </button>
          )}
        </div>
      )}

      {/* Address */}
      {(fullAddress || locationLine) && (
        <div className="text-foreground text-sm mb-2 flex items-start gap-2">
          <EnvironmentOutlined className="text-foreground mt-0.5 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <span
              className={`break-words leading-relaxed ${
                !isAddressExpanded ? "line-clamp-1" : ""
              } ${fullAddress || locationLine ? "cursor-pointer" : ""}`}
              onClick={() => {
                if (fullAddress || locationLine) {
                  setIsAddressExpanded(!isAddressExpanded);
                }
              }}
              title={
                isAddressExpanded
                  ? "Click to collapse"
                  : "Click to see full address"
              }
            >
              {fullAddress || locationLine}
            </span>
          </div>
        </div>
      )}

      {/* Badges and QR Code - Show in one line */}
      {(isVerified || isAIEnabled || qrCodeUrl) && (
        <div className="flex gap-2 mb-2 items-center">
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

      {/* Contact Information */}
      {(() => {
        const contactItems = [
          phone && { type: "phone", value: phone },
          email && { type: "email", value: email },
          websiteUrl && { type: "website", value: websiteUrl },
        ].filter(Boolean);
        const hasThreeItems = contactItems.length === 3;

        return (
          <div className="mb-2">
            {/* First line: phone and email if 3 items, otherwise all items */}
            <div className="flex gap-3 mb-2">
              {phone && (
                <ContactInfo
                  icon={<PhoneOutlined className="text-sm text-[#4A5565]" />}
                  title="Phone"
                  value={phone}
                  linkType="tel"
                  showTitle={false}
                />
              )}
              {email && (
                <ContactInfo
                  icon={<MailOutlined className="text-sm text-[#4A5565]" />}
                  title="Email"
                  value={email}
                  linkType="mailto"
                  showTitle={false}
                />
              )}
              {websiteUrl && !hasThreeItems && (
                <ContactInfo
                  icon={<GlobalOutlined className="text-sm text-[#4A5565]" />}
                  title="Website"
                  value={websiteUrl}
                  linkType="url"
                  showTitle={false}
                />
              )}
            </div>
            {/* Second line: website only if 3 items */}
            {hasThreeItems && websiteUrl && (
              <div className="flex gap-3 mb-2">
                <ContactInfo
                  icon={<GlobalOutlined className="text-sm text-[#4A5565]" />}
                  title="Website"
                  value={websiteUrl}
                  linkType="url"
                  showTitle={false}
                />
              </div>
            )}
          </div>
        );
      })()}

      {/* Social Profiles */}
      <div className="flex gap-3 items-center mb-2">
        <SocialProfiles
          socialProfiles={socialProfiles}
          iconOnly={true}
          className=""
        />
      </div>

      {!isVerified && !isAIEnabled && !isManagePage && (
        <div className="flex gap-2 mb-2">
          <div className="flex flex-col md:flex-row gap-2 justify-between bg-background border border-border rounded-[16px] p-4">
            <div className="flex flex-col">
              <p className="text-sm text-kitsa-navy font-semibold">
                Claim This Site
              </p>
              <p className="text-xs text-foreground">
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

      {/* QR Code Modal */}
      {qrCodeUrl && (
        <QRCodeModal
          isOpen={isQRCodeModalOpen}
          onClose={() => setIsQRCodeModalOpen(false)}
          qrCodeUrl={qrCodeUrl}
          alt="Site QR Code"
        />
      )}
    </div>
  );
};

export default SiteInfoHeader;
