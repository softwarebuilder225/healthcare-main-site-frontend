"use client";

import React from "react";
import { UserOutlined } from "@ant-design/icons";

// Simple Avatar component
interface AvatarProps {
  children?: React.ReactNode;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "primary" | "secondary" | "success" | "error" | "warning" | "info";
}

const Avatar: React.FC<AvatarProps> = ({
  children,
  size = "md",
  color = "primary",
}) => {
  const sizeClasses = {
    xs: "w-6 h-6 text-xs",
    sm: "w-8 h-8 text-sm",
    md: "w-10 h-10 text-base",
    lg: "w-13 h-13 text-lg",
    xl: "w-16 h-16 text-xl",
  };

  const colorClasses = {
    primary: "bg-blue-500 text-white",
    secondary: "bg-gray-500 text-white",
    success: "bg-green-500 text-white",
    error: "bg-red-500 text-white",
    warning: "bg-yellow-500 text-white",
    info: "bg-cyan-500 text-white",
  };

  return (
    <div
      className={`rounded-full flex items-center justify-center ${sizeClasses[size]} ${colorClasses[color]}`}
    >
      {children}
    </div>
  );
};

interface DemographicData {
  birth_date?: string;
  age?: string;
  gender?: string;
  marital_status?: string;
  display_demographic_details?: {
    display_name?: string;
    display_race?: string;
    display_ethnicity?: string;
    display_address_info?: {
      address?: string;
    };
    email?: string;
    phone_number?: string;
    preferred_communication?: string;
    high_risk_status?: string;
  };
}

interface ProfileModalProps {
  selectedVid?: string;
  profileOpen: boolean;
  setProfileOpen: (open: boolean) => void;
  demographicData?: DemographicData;
}

const ProfileModal: React.FC<ProfileModalProps> = ({
  selectedVid,
  profileOpen,
  setProfileOpen,
  demographicData,
}) => {
  const handleProfileDialogClose = () => {
    setProfileOpen(false);
  };

  if (!profileOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen p-4">
        {/* Background overlay */}
        <div
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={handleProfileDialogClose}
        />

        {/* Modal panel */}
        <div className="relative z-10 inline-block w-full max-w-4xl p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-2xl">
          <div className="relative">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-base font-medium text-[#212121] cursor-move">
                Electronic Health Record
              </h2>
              <div className="flex items-center space-x-3 p-2">
                <Avatar size="md" color="primary">
                  <UserOutlined />
                </Avatar>
                <span className="text-sm text-[#212121] select-text cursor-text">
                  {selectedVid}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="space-y-4">
                <h3 className="text-base font-semibold text-[#212121]">
                  Demographic Details
                </h3>
                <div className="border-t border-gray-200 my-3" />

                {/* Demographic Fields */}
                <div className="space-y-3">
                  {demographicData?.display_demographic_details
                    ?.display_name && (
                    <div className="flex">
                      <div className="w-1/4">
                        <span className="text-sm text-[#212121]">Name:</span>
                      </div>
                      <div className="w-3/4">
                        <span className="text-sm text-[#212121] font-medium">
                          {
                            demographicData.display_demographic_details
                              .display_name
                          }
                        </span>
                      </div>
                    </div>
                  )}

                  {demographicData?.birth_date && (
                    <div className="flex">
                      <div className="w-1/4">
                        <span className="text-sm text-[#212121]">
                          BirthDay:
                        </span>
                      </div>
                      <div className="w-3/4">
                        <span className="text-sm text-[#212121] font-medium">
                          {demographicData.birth_date}
                        </span>
                      </div>
                    </div>
                  )}

                  {demographicData?.age && (
                    <div className="flex">
                      <div className="w-1/4">
                        <span className="text-sm text-[#212121]">Age:</span>
                      </div>
                      <div className="w-3/4">
                        <span className="text-sm text-[#212121] font-medium">
                          {demographicData.age}
                        </span>
                      </div>
                    </div>
                  )}

                  {demographicData?.gender && (
                    <div className="flex">
                      <div className="w-1/4">
                        <span className="text-sm text-[#212121]">Gender:</span>
                      </div>
                      <div className="w-3/4">
                        <span className="text-sm text-[#212121] font-medium">
                          {demographicData.gender}
                        </span>
                      </div>
                    </div>
                  )}

                  {demographicData?.display_demographic_details
                    ?.display_race && (
                    <div className="flex">
                      <div className="w-1/4">
                        <span className="text-sm text-[#212121]">Race:</span>
                      </div>
                      <div className="w-3/4">
                        <span className="text-sm text-[#212121] font-medium">
                          {
                            demographicData.display_demographic_details
                              .display_race
                          }
                        </span>
                      </div>
                    </div>
                  )}

                  {demographicData?.display_demographic_details
                    ?.display_ethnicity && (
                    <div className="flex">
                      <div className="w-1/4">
                        <span className="text-sm text-[#212121]">
                          Ethnicity:
                        </span>
                      </div>
                      <div className="w-3/4">
                        <span className="text-sm text-[#212121] font-medium">
                          {
                            demographicData.display_demographic_details
                              .display_ethnicity
                          }
                        </span>
                      </div>
                    </div>
                  )}

                  {demographicData?.marital_status && (
                    <div className="flex">
                      <div className="w-1/4">
                        <span className="text-sm text-[#212121]">
                          Marital Status:
                        </span>
                      </div>
                      <div className="w-3/4">
                        <span className="text-sm text-[#212121] font-medium">
                          {demographicData.marital_status}
                        </span>
                      </div>
                    </div>
                  )}

                  {demographicData?.display_demographic_details
                    ?.display_address_info?.address && (
                    <div className="flex">
                      <div className="w-1/4">
                        <span className="text-sm text-[#212121]">Address:</span>
                      </div>
                      <div className="w-3/4">
                        <span className="text-sm text-[#212121] font-medium">
                          {
                            demographicData.display_demographic_details
                              .display_address_info.address
                          }
                        </span>
                      </div>
                    </div>
                  )}

                  {demographicData?.display_demographic_details?.email && (
                    <div className="flex">
                      <div className="w-1/4">
                        <span className="text-sm text-[#212121]">Email:</span>
                      </div>
                      <div className="w-3/4">
                        <span className="text-sm text-[#212121] font-medium">
                          {demographicData.display_demographic_details.email}
                        </span>
                      </div>
                    </div>
                  )}

                  {demographicData?.display_demographic_details
                    ?.phone_number && (
                    <div className="flex">
                      <div className="w-1/4">
                        <span className="text-sm text-[#212121]">
                          Phone Number:
                        </span>
                      </div>
                      <div className="w-3/4">
                        <span className="text-sm text-[#212121] font-medium">
                          {
                            demographicData.display_demographic_details
                              .phone_number
                          }
                        </span>
                      </div>
                    </div>
                  )}

                  {demographicData?.display_demographic_details
                    ?.preferred_communication && (
                    <div className="flex">
                      <div className="w-1/4">
                        <span className="text-sm text-[#212121]">
                          Preferred Communication:
                        </span>
                      </div>
                      <div className="w-3/4">
                        <span className="text-sm text-[#212121] font-medium">
                          {
                            demographicData.display_demographic_details
                              .preferred_communication
                          }
                        </span>
                      </div>
                    </div>
                  )}

                  {demographicData?.display_demographic_details
                    ?.high_risk_status && (
                    <div className="flex">
                      <div className="w-1/4">
                        <span className="text-sm text-[#212121]">
                          High Risk Status:
                        </span>
                      </div>
                      <div className="w-3/4">
                        <span className="text-sm text-[#212121] font-medium">
                          {
                            demographicData.display_demographic_details
                              .high_risk_status
                          }
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end mt-6">
              <button
                onClick={handleProfileDialogClose}
                className="px-4 py-2 border border-red-500 text-red-500 rounded-lg hover:bg-red-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
