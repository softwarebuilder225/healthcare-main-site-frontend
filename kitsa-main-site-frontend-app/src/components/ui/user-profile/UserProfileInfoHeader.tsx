import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  EditOutlined,
  CameraOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  MailOutlined,
  GlobalOutlined,
} from "@ant-design/icons";

import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import ContactInfo from "@/components/ui/ContactInfo";
import SocialProfiles from "@/components/ui/manage/common/SocialProfiles";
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

  const socialProfiles: Record<string, string> = {};
  if (answers?.social_profiles?.linkedin_profile_url)
    socialProfiles.linkedin_profile_url =
      answers.social_profiles.linkedin_profile_url;
  if (answers?.social_profiles?.twitter_profile_url)
    socialProfiles.twitter_profile_url =
      answers.social_profiles.twitter_profile_url;

  return (
    <>
      <div className="flex-1 flex flex-col">
        {/* Top row: Avatar + all header content side by side */}
        <div className="flex items-start gap-4 mb-1">
          {/* Avatar with camera overlay */}
          <div className="relative flex-shrink-0 group">
            {profile.profile_photo_medium_url ? (
              <img
                src={profile.profile_photo_medium_url}
                alt={profile.name}
                className="w-16 h-16 rounded-full object-cover"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#3B82F6] flex items-center justify-center text-white text-xl font-semibold select-none">
                {initials}
              </div>
            )}
            {editable && (
              <>
                <div
                  className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  onClick={handlePhotoClick}
                >
                  <CameraOutlined
                    style={{ fontSize: "18px", color: "white" }}
                  />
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

          {/* Right of avatar: name row + job title */}
          <div className="flex-1">
            {/* Name + toggle + View Public Profile + edit button — all in one line */}
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-semibold text-gray-800">
                  {profile.name || "—"}
                </h1>

                {/* Public / Private toggle + loading + View Public Profile */}
                {editable && (
                  <div className="flex items-center gap-1.5">
                    {/* View Public Profile / Profile is Private button */}
                    {viewProfileHref && (
                      isProfilePublic ? (
                        <a
                          href={viewProfileHref}
                          rel="noopener noreferrer"
                          onClick={(e) => {
                            e.preventDefault();
                            router.push(viewProfileHref);
                          }}
                          className="inline-flex items-center gap-1 justify-center whitespace-nowrap px-3.5 py-[3px] text-xs font-normal rounded-full border border-gray-300 bg-white text-gray-900 shadow-sm hover:bg-gray-50 active:bg-gray-100 transition-all duration-500 ease-in-out"
                        >
                          View Public Profile
                        </a>
                      ) : (
                        <span
                          title="Toggle the switch to make your profile public and visible to others."
                          className="inline-flex items-center gap-1 justify-center whitespace-nowrap px-3.5 py-[3px] text-xs font-normal rounded-full border border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed select-none"
                        >
                          Profile is Private
                        </span>
                      )
                    )}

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

              {/* Edit button */}
              {editable && (
                <button
                  onClick={onEdit}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
                  title="Edit profile information"
                >
                  <EditOutlined
                    style={{ fontSize: "16px", color: "#4A5565" }}
                  />
                </button>
              )}
            </div>

            {/* Job title */}
            {answers?.basic_information?.personal_job_title && (
              <p className="text-sm text-[#3E3E3E] mb-1">
                {answers?.basic_information?.personal_job_title}
              </p>
            )}

            {/* Profile ID */}
            {editable && profile.profile_id && (
              <div className="flex items-center gap-2 mb-2">
                <p className="text-[#3E3E3E] text-sm">
                  Profile ID: {String(profile.profile_id)}
                </p>
                {onEditProfileId && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditProfileId();
                    }}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
                    title="Edit profile ID"
                  >
                    <EditOutlined
                      style={{ fontSize: "14px", color: "#4A5565" }}
                    />
                  </button>
                )}
              </div>
            )}

            {/* Address */}
            {fullAddress && (
              <div className="text-[#3E3E3E] text-sm mb-2 flex items-start gap-2">
                <EnvironmentOutlined className="text-[#3E3E3E] mt-0.5 flex-shrink-0" />
                <span className="break-words leading-relaxed">
                  {fullAddress}
                </span>
              </div>
            )}

            {/* Contact + QR Code row */}
            <div className="flex items-start gap-4 pr-8">
              {/* Left: Contact & Social */}
              <div className="flex-1">
                {/* Contact */}
                <div className="mb-2">
                  <div className="flex gap-3 flex-wrap">
                    {profile.phone_primary && (
                      <ContactInfo
                        icon={
                          <PhoneOutlined className="text-sm text-[#4A5565]" />
                        }
                        title="Phone"
                        value={profile.phone_primary}
                        linkType="tel"
                        showTitle={false}
                      />
                    )}
                    {profile.email && (
                      <ContactInfo
                        icon={
                          <MailOutlined className="text-sm text-[#4A5565]" />
                        }
                        title="Email"
                        value={profile.email}
                        linkType="mailto"
                        showTitle={false}
                      />
                    )}
                    {answers?.social_profiles?.website_url && (
                      <ContactInfo
                        icon={
                          <GlobalOutlined className="text-sm text-[#4A5565]" />
                        }
                        title="Website"
                        value={answers.social_profiles.website_url}
                        linkType="url"
                        showTitle={false}
                      />
                    )}
                  </div>
                </div>

                {/* Social profiles */}
                {Object.keys(socialProfiles).length > 0 && (
                  <div className="flex gap-3 items-center mb-2">
                    <SocialProfiles
                      socialProfiles={socialProfiles}
                      iconOnly={true}
                      className=""
                    />
                  </div>
                )}
              </div>

              {/* Right: QR Code */}
              {qrCodeUrl && (
                <div className="flex-shrink-0">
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
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Photo Crop Modal */}
      {showCropModal && selectedImage && (
        <PhotoCropModal
          image={selectedImage}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
          isUploading={isUploading}
        />
      )}

      {/* QR Code Modal */}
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
