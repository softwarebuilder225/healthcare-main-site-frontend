import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  EditOutlined,
  MailOutlined,
  PhoneOutlined,
  GlobalOutlined,
  EnvironmentOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import { Icon } from "@iconify/react";
import QRCodeModal from "@/components/ui/manage/common/QRCodeModal";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import Spin from "@/components/ui/Spin";
import { normalizeUrl, parseSocialProfileValue } from "@/utils/index";

interface SiteInfoHeaderProps {
  orgName: string;
  profileId?: string;
  locationLine?: string;
  phone?: string;
  email?: string;
  websiteUrl?: string;
  socialProfiles?: Record<string, string>;
  isManagePage?: boolean;
  viewProfileHref?: string;
  onEdit?: () => void;
  onEditProfileId?: () => void;
  isVerified?: boolean;
  isAIEnabled?: boolean;
  qrCodeUrl?: string;
  isProfilePublic?: boolean;
  isProfilePublicToggling?: boolean;
  onToggleProfilePublic?: (value: boolean) => void;
  onImportFromMaps?: () => void;
}

const socialConfig = [
  { key: "facebook_page_url",     label: "Facebook",  icon: "simple-icons:facebook",  color: "#1877F2" },
  { key: "instagram_profile_url", label: "Instagram", icon: "simple-icons:instagram", color: "#E4405F" },
  { key: "yelp_business_page_url",label: "Yelp",      icon: "simple-icons:yelp",      color: "#FF1A1A" },
  { key: "twitter_profile_url",   label: "Twitter",   icon: "simple-icons:twitter",   color: "#000000" },
  { key: "linkedIn_page_url",     label: "LinkedIn",  icon: "simple-icons:linkedin",  color: "#0A66C2" },
  { key: "youtube_channel_url",   label: "YouTube",   icon: "simple-icons:youtube",   color: "#FF0000" },
];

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
  isProfilePublic = true,
  isProfilePublicToggling = false,
  onToggleProfilePublic,
  onImportFromMaps,
}) => {
  const router = useRouter();
  const [isQRCodeModalOpen, setIsQRCodeModalOpen] = useState(false);

  const activeSocials = socialConfig
    .map((cfg) => {
      const raw = socialProfiles[cfg.key];
      const parsed = parseSocialProfileValue(raw);
      if (!parsed) return null;
      return { ...cfg, url: normalizeUrl(parsed) };
    })
    .filter((s): s is NonNullable<typeof s> => s !== null);

  const hasContactRow = !!(phone || email || websiteUrl);
  const hasSocials = activeSocials.length > 0;

  return (
    <div className="flex-1 min-w-0">
      <div className="flex items-start gap-3">

        {/* ── Info column ── */}
        <div className="flex-1 min-w-0">

          {/* Org name + visibility inline */}
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-[22px] font-bold text-[#0f1a2e] leading-tight tracking-tight">
              {orgName}
            </h1>
            {isManagePage && onToggleProfilePublic ? (
              <>
                {viewProfileHref &&
                  (isProfilePublic ? (
                    <a
                      href={viewProfileHref}
                      onClick={(e) => { e.preventDefault(); router.push(viewProfileHref!); }}
                      className="inline-flex items-center gap-1 px-3 py-[3px] text-xs font-medium rounded-full border border-gray-300 bg-white text-gray-800 shadow-sm hover:bg-gray-50 transition-colors"
                    >
                      View Public Profile
                    </a>
                  ) : (
                    <span className="inline-flex items-center px-3 py-[3px] text-xs font-medium rounded-full border border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed select-none">
                      Profile is Private
                    </span>
                  ))}
                <ToggleSwitch
                  checked={isProfilePublic}
                  onChange={onToggleProfilePublic}
                  disabled={isProfilePublicToggling}
                  className="h-5 w-9"
                />
                {isProfilePublicToggling ? (
                  <Spin size="small" />
                ) : (
                  <span className="text-xs text-gray-500">
                    {isProfilePublic ? "Public" : "Private"}
                  </span>
                )}
              </>
            ) : (
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                isProfilePublic ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"
              }`}>
                {isProfilePublic ? "Public" : "Private"}
              </span>
            )}
          </div>

          {/* Profile ID (manage only) */}
          {isManagePage && profileId && (
            <div className="flex items-center gap-1 mt-[3px]">
              <span className="text-[13px] text-[#6b7280]">ID: {String(profileId)}</span>
              {onEditProfileId && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onEditProfileId(); }}
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                  aria-label="Edit profile ID"
                >
                  <EditOutlined style={{ fontSize: "11px" }} />
                </button>
              )}
            </div>
          )}

          {/* Location + Import from Maps inline */}
          {locationLine && (
            <div className="flex items-center gap-2 mt-[6px] flex-wrap">
              <p className="text-[13px] text-[#6b7280] flex items-center gap-1">
                <EnvironmentOutlined style={{ fontSize: "13px" }} />
                {locationLine}
              </p>
              {isManagePage && onImportFromMaps && (
                <button
                  type="button"
                  onClick={onImportFromMaps}
                  className="inline-flex items-center gap-[5px] px-2.5 py-[3px] rounded-full border border-[#e5e7eb] bg-white text-[12px] font-medium text-[#6b7280] hover:bg-[#f0fdf4] hover:border-[#86efac] hover:text-[#15803d] transition-colors"
                >
                  <DownloadOutlined style={{ fontSize: "10px" }} />
                  Import from Maps
                </button>
              )}
            </div>
          )}

          {/* Social pills — directly after location, no gap from QR */}
          {hasSocials && (
            <div className="flex flex-wrap items-center gap-2 mt-2">
              {activeSocials.map((s) => (
                <a
                  key={s.key}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-[6px] px-3 py-[5px] rounded-full border border-[#e5e7eb] bg-white text-[13px] font-medium text-[#374151] hover:border-[#c7d2fe] hover:bg-[#f5f3ff] transition-colors"
                >
                  <Icon icon={s.icon} style={{ fontSize: "13px", color: s.color, flexShrink: 0 }} />
                  {s.label}
                </a>
              ))}
            </div>
          )}

          {/* Contact pills */}
          {hasContactRow && (
            <div className={`flex flex-wrap items-center gap-2 ${
              hasSocials ? "mt-2 pt-2 border-t border-[#f1f4f9]" : "mt-2 pt-2 border-t border-[#f1f4f9]"
            }`}>
              {phone && (
                <a
                  href={`tel:${phone}`}
                  className="inline-flex items-center gap-[6px] px-3 py-[5px] rounded-full border border-[#e5e7eb] bg-white text-[13px] font-medium text-[#374151] hover:border-[#86efac] hover:bg-[#f0fdf4] hover:text-[#15803d] transition-colors"
                >
                  <PhoneOutlined style={{ fontSize: "12px", color: "#16a34a" }} />
                  {phone}
                </a>
              )}
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-[6px] px-3 py-[5px] rounded-full border border-[#e5e7eb] bg-white text-[13px] font-medium text-[#374151] hover:border-[#93c5fd] hover:bg-[#eff6ff] hover:text-[#1d4ed8] transition-colors"
                >
                  <MailOutlined style={{ fontSize: "12px", color: "#2563eb" }} />
                  {email}
                </a>
              )}
              {websiteUrl && (
                <a
                  href={websiteUrl.startsWith("http") ? websiteUrl : `https://${websiteUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-[6px] px-3 py-[5px] rounded-full border border-[#e5e7eb] bg-white text-[13px] font-medium text-[#374151] hover:border-[#94a3b8] hover:bg-[#f8fafc] hover:text-[#334155] transition-colors"
                >
                  <GlobalOutlined style={{ fontSize: "12px", color: "#64748b" }} />
                  {websiteUrl.replace(/^https?:\/\//, "")}
                </a>
              )}
            </div>
          )}
        </div>

        {/* ── Actions + QR column ── */}
        <div className="flex items-start gap-2 flex-shrink-0">
          {isManagePage && onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors mt-1"
              aria-label="Edit profile information"
            >
              <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
            </button>
          )}

          {!isManagePage && (isVerified || isAIEnabled) && (
            <div className="flex items-center gap-2 mt-1">
              {isVerified && (
                <Image src="/images/Sites/verified_badge.svg" alt="Verified" width={40} height={40} />
              )}
              {isAIEnabled && (
                <Image src="/images/Sites/ai_enabled_badge.svg" alt="AI Enabled" width={40} height={40} />
              )}
            </div>
          )}

          {qrCodeUrl && (
            <div className="flex-shrink-0 flex flex-col items-center gap-1">
              <button
                type="button"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsQRCodeModalOpen(true); }}
                className="cursor-pointer hover:opacity-80 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3395FF] focus-visible:ring-offset-2 rounded-lg"
                aria-label="View QR code enlarged"
              >
                <Image
                  src={qrCodeUrl}
                  alt="QR Code"
                  width={90}
                  height={90}
                  className="rounded-lg border border-[#dde3ef]"
                />
              </button>
              <span className="text-[9px] font-semibold text-[#b0bac9] uppercase tracking-wider">
                Scan / Share
              </span>
            </div>
          )}
        </div>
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
