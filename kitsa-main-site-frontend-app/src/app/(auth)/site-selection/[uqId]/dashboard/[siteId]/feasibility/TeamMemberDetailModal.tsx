import React from "react";
import {
  MailOutlined,
  PhoneOutlined,
  MobileOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  EyeOutlined,
  UserOutlined,
  FileOutlined,
} from "@ant-design/icons";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";

interface TeamMemberDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  teamMember: any | null;
}

export default function TeamMemberDetailModal({
  isOpen,
  onClose,
  teamMember,
}: TeamMemberDetailModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Team Member Details"
      size="xl"
      footer={
        <div className="flex justify-end gap-3">
          <Button
            variant="primary"
            title="Close"
            onClick={onClose}
            className="px-6 py-2"
          />
        </div>
      }
    >
      {teamMember && (
        <div className="px-6 py-4">
          {/* Header Section */}
          <div className="pb-6 border-b border-gray-200">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {teamMember.display_name || teamMember.full_name}
                  </h3>
                  {!teamMember.is_active && (
                    <Chip label="Inactive" status="error" />
                  )}
                </div>

                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-sm text-gray-600">
                  {teamMember.role && (
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-medium">Role:</span>
                      <Chip label={teamMember.role} status="primary" />
                    </div>
                  )}
                  {teamMember.job_title && (
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-medium">Job Title:</span>
                      <span className="truncate">{teamMember.job_title}</span>
                    </div>
                  )}
                  {teamMember.department && (
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-medium">Department:</span>
                      <span className="truncate">{teamMember.department}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Contact Information Section */}
          <div className="mt-6 space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <MailOutlined className="text-blue-600" />
              Contact Information
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {teamMember.email && (
                <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <MailOutlined className="text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                        Email
                      </p>
                      <a
                        href={`mailto:${teamMember.email}`}
                        className="text-blue-600 hover:text-blue-700 font-medium truncate block"
                        title={teamMember.email}
                      >
                        {teamMember.email}
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {teamMember.phone && (
                <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <PhoneOutlined className="text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                        Phone
                      </p>
                      <a
                        href={`tel:${teamMember.phone}`}
                        className="text-green-600 hover:text-green-700 font-medium truncate block"
                        title={teamMember.phone}
                      >
                        {teamMember.phone}
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {teamMember.mobile_phone && (
                <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <MobileOutlined className="text-purple-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                        Mobile
                      </p>
                      <a
                        href={`tel:${teamMember.mobile_phone}`}
                        className="text-purple-600 hover:text-purple-700 font-medium truncate block"
                        title={teamMember.mobile_phone}
                      >
                        {teamMember.mobile_phone}
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Credentials Section */}
          {teamMember.credentials?.length > 0 && (
            <div className="mt-6 space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FileTextOutlined className="text-blue-600" />
                Credentials
              </h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex flex-wrap gap-2">
                  {teamMember.credentials.map((cred: string, index: number) => (
                    <Chip key={index} label={cred} status="success" />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Qualifications Section */}
          {Object.keys(teamMember.qualifications || {}).length > 0 && (
            <div className="mt-6 space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FileTextOutlined className="text-blue-600" />
                Qualifications
              </h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="space-y-3">
                  {Object.entries(teamMember.qualifications).map(
                    ([key, value]: [string, any], index) => (
                      <div
                        key={index}
                        className="bg-white rounded-lg p-3 border border-gray-200"
                      >
                        <p className="text-sm font-semibold text-gray-900 mb-2 capitalize">
                          {key}
                        </p>
                        {Array.isArray(value) ? (
                          <ul className="space-y-1">
                            {value.map((item: any, idx: number) => (
                              <li
                                key={idx}
                                className="text-sm text-gray-700 flex items-start gap-2"
                              >
                                <span className="text-blue-500 mt-1">•</span>
                                <span>{String(item)}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-gray-700">{String(value)}</p>
                        )}
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

          {/* CV / Resume Section */}
          {teamMember.cv_url && (
            <div className="mt-6 space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FilePdfOutlined className="text-blue-600" />
                CV / Resume
              </h4>
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                <a
                  href={teamMember.cv_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-sm">
                      <FilePdfOutlined className="text-2xl text-red-500" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                        {teamMember.cv_filename || "Curriculum Vitae"}
                      </p>
                      <p className="text-xs text-gray-500">
                        Click to view or download
                      </p>
                    </div>
                  </div>
                  <EyeOutlined className="text-xl text-blue-600 group-hover:text-blue-700" />
                </a>
                {teamMember.cv_info?.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-blue-200">
                    <p className="text-xs text-gray-600 mb-2 font-medium">
                      CV Information:
                    </p>
                    <div className="space-y-1">
                      {teamMember.cv_info.map((info: any, index: number) => (
                        <p key={index} className="text-xs text-gray-700">
                          • {String(info)}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tags Section */}
          {teamMember.tags?.length > 0 && (
            <div className="mt-6 space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <span className="text-blue-600">#</span>
                Tags
              </h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex flex-wrap gap-2">
                  {teamMember.tags.map((tag: string, index: number) => (
                    <Chip key={index} label={`#${tag}`} status="tag" />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Notes Section */}
          {teamMember.notes && (
            <div className="mt-6 space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FileTextOutlined className="text-indigo-600" />
                Notes
              </h4>
              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed text-sm">
                  {teamMember.notes}
                </p>
              </div>
            </div>
          )}

          {/* Social Profiles Section */}
          {Object.keys(teamMember.social_profiles || {}).length > 0 && (
            <div className="mt-6 space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <UserOutlined className="text-blue-600" />
                Social Profiles
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.entries(teamMember.social_profiles).map(
                  ([platform, url]: [string, any], index) => (
                    <a
                      key={index}
                      href={String(url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200 group"
                    >
                      <span className="capitalize font-medium text-gray-900">
                        {platform}
                      </span>
                      <EyeOutlined className="text-blue-600 group-hover:text-blue-700" />
                    </a>
                  )
                )}
              </div>
            </div>
          )}

          {/* External References Section */}
          {Object.keys(teamMember.external_references || {}).length > 0 && (
            <div className="mt-6 space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FileOutlined className="text-blue-600" />
                External References
              </h4>
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="space-y-2">
                  {Object.entries(teamMember.external_references).map(
                    ([key, value]: [string, any], index) => (
                      <div
                        key={index}
                        className="flex items-start justify-between py-2 border-b border-gray-200 last:border-0"
                      >
                        <span className="text-sm font-medium text-gray-700 capitalize">
                          {key}:
                        </span>
                        <span className="text-sm text-gray-600 text-right max-w-[60%]">
                          {String(value)}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}