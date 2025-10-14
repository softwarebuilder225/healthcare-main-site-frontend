"use client";
import React from "react";
import { XOutlined } from "@ant-design/icons";

import ChipItems from "@/components/ui/ChipItems";

interface ViewTeamMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  teamMember: any; // The team member data to view
}

const ViewTeamMemberModal = ({
  isOpen,
  onClose,
  teamMember,
}: ViewTeamMemberModalProps) => {
  if (!isOpen || !teamMember) return null;

  // Helper function to format boolean values
  const formatBoolean = (value: boolean | undefined): string => {
    if (value === undefined || value === null) return "N/A";
    return value ? "Yes" : "No";
  };

  // Helper function to format array values
  const formatArray = (value: string[] | undefined): string[] => {
    if (!value || !Array.isArray(value)) return [];
    return value.filter((item) => item && item.trim() !== "");
  };

  // Helper function to format qualifications
  const formatQualifications = (qualifications: any): string[] => {
    if (!qualifications || typeof qualifications !== "object") return [];
    if (qualifications.education && Array.isArray(qualifications.education)) {
      return qualifications.education.filter(
        (item: string) => item && item.trim() !== ""
      );
    }
    return [];
  };

  // Helper function to format social profiles
  const formatSocialProfiles = (
    socialProfiles: any
  ): { platform: string; url: string }[] => {
    if (!socialProfiles || typeof socialProfiles !== "object") return [];
    const profiles: { platform: string; url: string }[] = [];

    Object.entries(socialProfiles).forEach(([platform, url]) => {
      if (url && typeof url === "string" && url.trim() !== "") {
        profiles.push({
          platform: platform.charAt(0).toUpperCase() + platform.slice(1),
          url: url.trim(),
        });
      }
    });

    return profiles;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Team Member Details
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close modal"
          >
            <XOutlined className="text-gray-500" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 max-h-[calc(90vh-140px)] overflow-y-auto">
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  First Name
                </label>
                <p className="text-sm text-gray-900">
                  {teamMember.first_name || "N/A"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name
                </label>
                <p className="text-sm text-gray-900">
                  {teamMember.last_name || "N/A"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Middle Name
                </label>
                <p className="text-sm text-gray-900">
                  {teamMember.middle_name || "N/A"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <p className="text-sm text-gray-900">
                  {teamMember.title || "N/A"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <p className="text-sm text-gray-900">
                  {teamMember.email || "N/A"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <p className="text-sm text-gray-900">
                  {teamMember.phone || "N/A"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mobile Phone
                </label>
                <p className="text-sm text-gray-900">
                  {teamMember.mobile_phone || "N/A"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department
                </label>
                <p className="text-sm text-gray-900">
                  {teamMember.department || "N/A"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role
                </label>
                <p className="text-sm text-gray-900">
                  {teamMember.role || "N/A"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Job Title
                </label>
                <p className="text-sm text-gray-900">
                  {teamMember.job_title || "N/A"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Active Status
                </label>
                <p className="text-sm text-gray-900">
                  {formatBoolean(teamMember.is_active)}
                </p>
              </div>
            </div>

            {/* Credentials */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Credentials
              </label>
              {formatArray(teamMember.credentials).length > 0 ? (
                <ChipItems
                  items={formatArray(teamMember.credentials)}
                  chipColor="tag"
                  size="medium"
                />
              ) : (
                <p className="text-sm text-gray-500">
                  No credentials specified
                </p>
              )}
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tags
              </label>
              {formatArray(teamMember.tags).length > 0 ? (
                <ChipItems
                  items={formatArray(teamMember.tags)}
                  chipColor="tag"
                  size="medium"
                />
              ) : (
                <p className="text-sm text-gray-500">No tags specified</p>
              )}
            </div>

            {/* Qualifications */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Qualifications
              </label>
              {formatQualifications(teamMember.qualifications).length > 0 ? (
                <ChipItems
                  items={formatQualifications(teamMember.qualifications)}
                  chipColor="condition"
                  size="medium"
                />
              ) : (
                <p className="text-sm text-gray-500">
                  No qualifications specified
                </p>
              )}
            </div>

            {/* Social Profiles */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Social Profiles
              </label>
              {formatSocialProfiles(teamMember.social_profiles).length > 0 ? (
                <div className="space-y-2">
                  {formatSocialProfiles(teamMember.social_profiles).map(
                    (profile, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-700 min-w-[80px]">
                          {profile.platform}:
                        </span>
                        <a
                          href={profile.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:text-blue-800 underline break-all"
                        >
                          {profile.url}
                        </a>
                      </div>
                    )
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No social profiles specified
                </p>
              )}
            </div>

            {/* CV Information */}
            {(teamMember.cv_url || teamMember.cv_filename) && (
              <div className="space-y-3">
                {teamMember.cv_url && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      CV URL
                    </label>
                    <a
                      href={teamMember.cv_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:text-blue-800 underline break-all"
                    >
                      {teamMember.cv_url}
                    </a>
                  </div>
                )}
                {teamMember.cv_filename && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      CV Filename
                    </label>
                    <p className="text-sm text-gray-900">
                      {teamMember.cv_filename}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Notes */}
            {teamMember.notes && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Internal Notes
                </label>
                <p className="text-sm text-gray-900 whitespace-pre-wrap">
                  {teamMember.notes}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViewTeamMemberModal;
