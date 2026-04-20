import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { EditOutlined, CameraOutlined, EnvironmentOutlined, MailOutlined, PhoneOutlined, GlobalOutlined, LinkedinOutlined, XOutlined } from "@ant-design/icons";

import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import PhotoCropModal from "@/components/ui/profile/PhotoCropModal";
import QRCodeModal from "@/components/ui/manage/common/QRCodeModal";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import Spin from "@/components/ui/Spin";
import { updateUserPhoto } from "@/app/api/user/profile";
import { PersonalInfoFormData, UserAnswer } from "@/types/user";
import { getInitials } from "@/utils";

type UserProfileInfoHeaderProps = {
  profile: PersonalInfoFormData;
  editable?: boolean;
  answers: UserAnswer;
  getCountryNameFromCode: (code: string | null | undefined) => string;
  onEdit?: () => void;
  onEditProfileId?: () => void;
  onProfilePhotoUpdate?: (url: string) => void;
  isProfilePublic?: boolean;
  isProfilePublicToggling?: boolean;
  onToggleProfilePublic?: (newVal: boolean) => void;
  viewProfileHref?: string;
  qrCodeUrl?: string;
};

export default function UserProfileInfoHeader({
  profile,
  editable = false,
  answers,
  getCountryNameFromCode,
  onEdit = () => { },
  onEditProfileId,
  onProfilePhotoUpdate = (url: string) => { },
  isProfilePublic = false,
  isProfilePublicToggling = false,
  onToggleProfilePublic = (newVal) => { },
  viewProfileHref,
  qrCodeUrl,
}: UserProfileInfoHeaderProps) {
  const router = useRouter();

  // ── Photo upload state ────────────────────────────────────────────────
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showCropModal, setShowCropModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isQRCodeModalOpen, setIsQRCodeModalOpen] = useState(false);

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedImage(file);
      setShowCropModal(true);
    } else if (file) {
      showErrorToast("Please select a valid image file.");
    }
    e.target.value = "";
  };

  const handleCropComplete = async (croppedImageBlob: Blob) => {
    try {
      setIsUploading(true);
      const { profile_photo_medium_url = "" } = await updateUserPhoto(
        croppedImageBlob
      );
      if (profile_photo_medium_url) {
        onProfilePhotoUpdate(profile_photo_medium_url);
        showSuccessToast("Profile photo updated successfully!");
      }
      setShowCropModal(false);
      setSelectedImage(null);
    } catch (error: any) {
      showErrorToast(
        error?.message || "Failed to upload photo. Please try again."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleCropCancel = () => {
    setShowCropModal(false);
    setSelectedImage(null);
  };
  // ─────────────────────────────────────────────────────────────────────

  const locationParts = [
    profile.city,
    profile.state,
    profile.postal_code,
    getCountryNameFromCode(profile.country),
  ].filter(Boolean);
  const fullAddress = locationParts.join(", ");

  const initials = getInitials(profile.name || "?");

  return (
    <>
      <div className="flex items-start gap-[18px]">
        {/* Avatar — rounded square */}
        <div className="relative flex-shrink-0 group">
          {profile.profile_photo_medium_url ? (
            <img
              src={profile.profile_photo_medium_url}
              alt={profile.name}
              className="w-20 h-20 rounded-xl object-cover"
            />
          ) : (
            <div className="w-20 h-20 rounded-xl bg-[#133882] flex items-center justify-center text-white text-[26px] font-bold select-none">
              {initials}
            </div>
          )}
          {editable && (
            <>
              <div
                className="absolute inset-0 rounded-xl bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                onClick={handlePhotoClick}
              >
                <CameraOutlined style={{ fontSize: "18px", color: "white" }} />
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileSelect}
              />
            </>
          )}
        </div>

        {/* Name + title + location */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              {/* Name + toggle on the same line */}
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-[22px] font-bold text-[#0f1a2e] leading-tight tracking-tight">
                  {profile.name || "—"}
                </h1>
                {editable && (
                  <div className="flex items-center gap-1.5">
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
                  </div>
                )}
              </div>
              {answers?.basic_information?.personal_job_title && (
                <p className="text-[14px] text-[#4a5568] mt-1">
                  {answers.basic_information.personal_job_title}
                </p>
              )}
              {fullAddress && (
                <p className="text-[13px] text-[#6b7280] mt-[6px] flex items-center gap-1">
                  <EnvironmentOutlined style={{ fontSize: "13px" }} />
                  {fullAddress}
                </p>
              )}
            </div>
            {editable && (
              <button
                onClick={onEdit}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0 mt-1"
                title="Edit profile information"
              >
                <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
              </button>
            )}
          </div>

          {/* Editable-only: profile ID + view public profile link */}
          {editable && profile.profile_id && (
            <div className="flex items-center gap-2 mt-2">
              <p className="text-[13px] text-[#6b7280]">ID: {String(profile.profile_id)}</p>
              {onEditProfileId && (
                <button
                  onClick={(e) => { e.stopPropagation(); onEditProfileId(); }}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Edit profile ID"
                >
                  <EditOutlined style={{ fontSize: "13px", color: "#4A5565" }} />
                </button>
              )}
            </div>
          )}
          {editable && viewProfileHref && (
            <div className="flex items-center gap-2 mt-2">
              {isProfilePublic ? (
                <a
                  href={viewProfileHref}
                  onClick={(e) => { e.preventDefault(); router.push(viewProfileHref); }}
                  className="inline-flex items-center gap-1 px-3 py-[3px] text-xs font-medium rounded-full border border-gray-300 bg-white text-gray-800 shadow-sm hover:bg-gray-50 transition-colors"
                >
                  View Public Profile
                </a>
              ) : (
                <span className="inline-flex items-center px-3 py-[3px] text-xs font-medium rounded-full border border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed select-none">
                  Profile is Private
                </span>
              )}
            </div>
          )}
        </div>

        {/* QR Code */}
        {qrCodeUrl && (
          <div className="flex-shrink-0 flex flex-col items-center gap-1">
            <div
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsQRCodeModalOpen(true); }}
              className="cursor-pointer hover:opacity-80 transition-opacity"
              title="Click to view enlarged QR code"
            >
              <Image
                src={qrCodeUrl}
                alt="QR Code"
                width={90}
                height={90}
                className="rounded-lg border border-[#dde3ef]"
              />
            </div>
            <span className="text-[9px] font-semibold text-[#b0bac9] uppercase tracking-wider">
              Scan / Share
            </span>
          </div>
        )}
      </div>

      {/* Contact + social row */}
      {(profile.phone_primary || profile.email || answers?.social_profiles?.website_url || answers?.social_profiles?.twitter_profile_url || answers?.social_profiles?.linkedin_profile_url) && (
        <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-[#f1f4f9]">
          {profile.phone_primary && (
            <a
              href={`tel:${profile.phone_primary}`}
              className="inline-flex items-center gap-[6px] px-3 py-[5px] rounded-full border border-[#e5e7eb] bg-white text-[13px] font-medium text-[#374151] hover:border-[#86efac] hover:bg-[#f0fdf4] hover:text-[#15803d] transition-colors"
            >
              <PhoneOutlined style={{ fontSize: "12px", color: "#16a34a" }} />
              {profile.phone_primary}
            </a>
          )}
          {profile.email && (
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-[6px] px-3 py-[5px] rounded-full border border-[#e5e7eb] bg-white text-[13px] font-medium text-[#374151] hover:border-[#93c5fd] hover:bg-[#eff6ff] hover:text-[#1d4ed8] transition-colors"
            >
              <MailOutlined style={{ fontSize: "12px", color: "#2563eb" }} />
              {profile.email}
            </a>
          )}
          {answers?.social_profiles?.website_url && (
            <a
              href={answers.social_profiles.website_url.startsWith("http") ? answers.social_profiles.website_url : `https://${answers.social_profiles.website_url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-[6px] px-3 py-[5px] rounded-full border border-[#e5e7eb] bg-white text-[13px] font-medium text-[#374151] hover:border-[#94a3b8] hover:bg-[#f8fafc] hover:text-[#334155] transition-colors"
            >
              <GlobalOutlined style={{ fontSize: "12px", color: "#64748b" }} />
              {answers.social_profiles.website_url.replace(/^https?:\/\//, "")}
            </a>
          )}
          {answers?.social_profiles?.twitter_profile_url && (
            <a
              href={answers.social_profiles.twitter_profile_url.startsWith("http") ? answers.social_profiles.twitter_profile_url : `https://${answers.social_profiles.twitter_profile_url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-[6px] px-3 py-[5px] rounded-full border border-[#e5e7eb] bg-white text-[13px] font-medium text-[#374151] hover:border-[#9ca3af] hover:bg-[#f9fafb] hover:text-[#111827] transition-colors"
            >
              <XOutlined style={{ fontSize: "12px", color: "#111827" }} />
              Twitter / X
            </a>
          )}
          {answers?.social_profiles?.linkedin_profile_url && (
            <a
              href={answers.social_profiles.linkedin_profile_url.startsWith("http") ? answers.social_profiles.linkedin_profile_url : `https://${answers.social_profiles.linkedin_profile_url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-[6px] px-3 py-[5px] rounded-full border border-[#e5e7eb] bg-white text-[13px] font-medium text-[#374151] hover:border-[#93c5fd] hover:bg-[#eff6ff] hover:text-[#0a66c2] transition-colors"
            >
              <LinkedinOutlined style={{ fontSize: "12px", color: "#0a66c2" }} />
              LinkedIn
            </a>
          )}
        </div>
      )}

      {/* Modals */}
      {showCropModal && selectedImage && (
        <PhotoCropModal
          image={selectedImage}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
          isUploading={isUploading}
        />
      )}
      {qrCodeUrl && (
        <QRCodeModal
          isOpen={isQRCodeModalOpen}
          onClose={() => setIsQRCodeModalOpen(false)}
          qrCodeUrl={qrCodeUrl}
          alt="Profile QR Code"
        />
      )}
    </>
  );
}
