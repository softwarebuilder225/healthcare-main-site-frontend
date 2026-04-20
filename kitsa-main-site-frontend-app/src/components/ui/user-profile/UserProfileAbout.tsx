import React from "react";

import { EditOutlined } from "@ant-design/icons";
import { UserAnswer } from "@/types/user";
import ProfileCard from "@/components/ui/user-profile/ProfileCard";

interface UserProfileAboutProps {
  answers: UserAnswer;
  editable?: boolean;
  setEditAboutOpen?: (open: boolean) => void;
}

export default function UserProfileAbout({
  answers,
  editable = false,
  setEditAboutOpen,
}: UserProfileAboutProps) {
  return (
    <ProfileCard>
      {editable && (
        <button
          onClick={() => setEditAboutOpen?.(true)}
          className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10"
          title="Edit About"
        >
          <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
        </button>
      )}
      <div className="px-[22px] pt-5 pb-1">
        <h3 className="text-[15px] font-bold text-[#133882]">About</h3>
      </div>
      <div className="px-[22px] pb-5">
        <p className="text-[14px] text-[#374151] leading-relaxed">
          {answers?.basic_information?.personal_bio || (
            <span className="text-gray-400">No bio added yet.</span>
          )}
        </p>
      </div>
    </ProfileCard>
  );
}
