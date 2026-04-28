import React, { useState, useRef } from "react";

import {
  EnvironmentOutlined,
  MailOutlined,
  PhoneOutlined,
  CameraOutlined,
} from "@ant-design/icons";

import { updateUserPhoto } from "@/app/api/user/profile";

import { User } from "@/types/auth";
import { Profile } from "@/types/user";

import Button from "../Button";
import MainCard from "../MainCard";
import ProfileImage from "../ProfileImage";
import PhotoCropModal from "./PhotoCropModal";
import CloudFrontImage from "../CloudFrontImage";

interface ContactInfoProps {
  editMode: boolean;
  profile: Profile;
  currentUser: User;
  getCountryNameFromCode: (countryCode: string | null | undefined) => string;
  handleCancelEdit: () => void;
  handleEditToggle: () => void;
  onProfilePhotoUpdate: (newPhotoUrl: string) => void; // New prop for updating profile photo
}

export default function ContactInfo({
  editMode,
  profile,
  currentUser,
  getCountryNameFromCode,
  handleCancelEdit,
  handleEditToggle,
  onProfilePhotoUpdate,
}: ContactInfoProps) {
  const [showCropModal, setShowCropModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoClick = () => {
    if (editMode) {
      fileInputRef.current?.click();
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedImage(file);
      setShowCropModal(true);
    } else if (file) {
      alert("Please select a valid image file");
    }
    // Reset the input value to allow selecting the same file again
    event.target.value = "";
  };

  const handleCropComplete = async (croppedImageBlob: Blob) => {
    try {
      setIsUploading(true);

      // Create FormData for the API request
      const { profile_photo_medium_url = "" } = await updateUserPhoto(
        croppedImageBlob
      );

      if (profile_photo_medium_url) {
        onProfilePhotoUpdate(profile_photo_medium_url);
      }
      setShowCropModal(false);
      setSelectedImage(null);
    } catch (error) {
      console.error("Error uploading photo:", error);
      alert("Failed to upload photo. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCropCancel = () => {
    setShowCropModal(false);
    setSelectedImage(null);
  };

  return (
    <>
      <MainCard
        className="flex flex-col items-center w-full lg:w-1/3 p-4 sm:p-6 lg:p-8"
        border={true}
      >
        <div className="relative mb-3">
          {/* <CloudFrontImage
            src={profile?.profile_photo_medium_url || "/images/profile.png"}
            fallbackSrc="/images/profile.png"
            alt="Profile"
            className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover transition-all duration-200 ${
              editMode ? "cursor-pointer hover:opacity-75" : ""
            }`}
            onClick={handlePhotoClick}
          /> */}
          <ProfileImage
            src={profile.profile_photo_medium_url || "/images/profile.png"}
            fallbackSrc="/images/profile.png"
            alt="Profile"
            className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover transition-all duration-200 ${
              editMode ? "cursor-pointer hover:opacity-75" : ""
            }`}
            onClick={handlePhotoClick}
          />
          {editMode && (
            <div
              className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full opacity-0 hover:opacity-100 transition-opacity duration-200 cursor-pointer"
              onClick={handlePhotoClick}
            >
              <CameraOutlined className="text-white text-lg" />
            </div>
          )}

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        <div className="text-lg sm:text-xl lg:text-2xl font-semibold text-center mb-4 break-words leading-tight max-w-full overflow-hidden">
          {profile.name}
        </div>

        <div className="flex flex-col gap-3 sm:gap-4 w-full mb-4 sm:mb-6">
          {/* Email */}
          {currentUser?.email && (
            <div className="flex items-start gap-3 text-foreground">
              <span className="bg-primary/5 rounded-[8px] w-[32px] h-[32px] sm:w-[38px] sm:h-[38px] flex items-center justify-center flex-shrink-0">
                <MailOutlined className="text-sm sm:text-lg text-primary" />
              </span>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-xs text-muted-foreground font-medium">Email</span>
                <span className="text-xs sm:text-sm font-medium text-foreground break-all">
                  {currentUser.email}
                </span>
              </div>
            </div>
          )}

          {/* Phone */}
          {profile.phone_primary && (
            <div className="flex items-start gap-3 text-foreground">
              <span className="bg-primary/5 rounded-[8px] w-[32px] h-[32px] sm:w-[38px] sm:h-[38px] flex items-center justify-center flex-shrink-0">
                <PhoneOutlined className="text-sm sm:text-lg text-primary" />
              </span>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-xs text-muted-foreground font-medium">Phone</span>
                <span className="text-xs sm:text-sm font-medium text-foreground">
                  {profile.phone_primary}
                </span>
              </div>
            </div>
          )}

          {/* Location */}
          {profile.city && profile.state && profile.country && (
            <div className="flex items-start gap-3 text-foreground">
              <span className="bg-primary/5 rounded-[8px] w-[32px] h-[32px] sm:w-[38px] sm:h-[38px] flex items-center justify-center flex-shrink-0">
                <EnvironmentOutlined className="text-sm sm:text-lg text-primary" />
              </span>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-xs text-muted-foreground font-medium">
                  Location
                </span>
                <span className="text-xs sm:text-sm font-medium text-foreground">
                  {profile.city}, {profile.state},{" "}
                  {getCountryNameFromCode(profile.country)}
                </span>
              </div>
            </div>
          )}
        </div>

        <Button
          title={editMode ? "Cancel Edit" : "Edit Profile"}
          variant="tertiary"
          size="large"
          onClick={editMode ? handleCancelEdit : handleEditToggle}
          className="w-full sm:w-auto"
        />
      </MainCard>

      {/* Photo Crop Modal */}
      {showCropModal && selectedImage && (
        <PhotoCropModal
          image={selectedImage}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
          isUploading={isUploading}
        />
      )}
    </>
  );
}
