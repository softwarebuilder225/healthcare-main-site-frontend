import React, { useEffect } from "react";
import { MailOutlined, UserOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";

import Button from "@/components/ui/Button";
import ProfileImage from "@/components/ui/ProfileImage";

interface ContactDetailsModalProps {
  member: any | null;
  isOpen: boolean;
  onClose: () => void;
}

const ContactDetailsModal: React.FC<ContactDetailsModalProps> = ({
  member,
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscKey);
    document.body.style.overflow = isOpen ? "hidden" : "";

    return () => {
      window.removeEventListener("keydown", handleEscKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen || !member) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center w-full h-full overflow-hidden bg-black bg-opacity-40 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex flex-col w-11/12 max-w-md bg-white rounded-[16px] shadow-lg animate-slideIn">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">
            Contact Details
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close"
          >
            <Icon icon="tabler:x" className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          <div className="flex flex-col items-center gap-6">
            {/* Larger Profile Photo */}
            <div className="relative">
              <ProfileImage
                src={
                  member.profile_photo_thumbnail_url || "/images/profile.png"
                }
                fallbackSrc="/images/profile.png"
                alt={member.name || "Member"}
                className="w-32 h-32 rounded-full object-cover"
              />
            </div>

            {/* Name */}
            <div className="text-xl font-semibold text-center text-gray-800 break-all">
              {member.name || "N/A"}
            </div>

            {/* Details */}
            <div className="flex flex-col gap-4 w-full">
              {/* Email */}
              {member.email && (
                <div className="flex items-start gap-3 text-gray-700">
                  <span className="bg-blue-50 rounded-[8px] w-[40px] h-[40px] flex items-center justify-center flex-shrink-0">
                    <MailOutlined className="text-lg text-blue-500" />
                  </span>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-sm text-gray-500 font-medium">
                      Email
                    </span>
                    <span className="text-base font-medium text-link-300 break-all">
                      {member.email}
                    </span>
                  </div>
                </div>
              )}

              {/* Role */}
              {member.role && (
                <div className="flex items-start gap-3 text-gray-700">
                  <span className="bg-blue-50 rounded-[8px] w-[40px] h-[40px] flex items-center justify-center flex-shrink-0">
                    <UserOutlined className="text-lg text-blue-500" />
                  </span>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-sm text-gray-500 font-medium">
                      Role
                    </span>
                    <span className="text-base font-medium text-link-300 capitalize">
                      {member.role}
                    </span>
                  </div>
                </div>
              )}

              {/* Active Status */}
              <div className="flex items-start gap-3 text-gray-700">
                <span className="bg-blue-50 rounded-[8px] w-[40px] h-[40px] flex items-center justify-center flex-shrink-0">
                  <Icon
                    icon={
                      member.is_active
                        ? "tabler:circle-check"
                        : "tabler:circle-x"
                    }
                    className="text-lg text-blue-500"
                  />
                </span>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-sm text-gray-500 font-medium">
                    Status
                  </span>
                  <span className="text-base font-medium">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        member.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {member.is_active ? "Active" : "Inactive"}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end p-4 border-t border-gray-200">
          <Button
            title="Close"
            variant="secondary"
            size="medium"
            onClick={onClose}
          />
        </div>
      </div>
    </div>
  );
};

export default ContactDetailsModal;
