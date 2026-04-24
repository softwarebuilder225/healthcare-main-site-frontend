import React from "react";

import { EditOutlined } from "@ant-design/icons";
import { UserRound } from "lucide-react";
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
        <h3 className="text-[15px] font-bold text-[#133882] flex items-center gap-2">
            <UserRound className="h-4 w-4 text-blue-500" />
            About
          </h3>
      </div>
      <div className="px-[22px] pb-5">
        {answers?.basic_information?.personal_bio ? (
          <div className="bg-gray-50 border border-gray-100 rounded-lg px-4 py-3">
            <div
              className="text-[14px] text-[#374151] leading-relaxed prose prose-sm max-w-none [&_p]:my-1 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0"
              dangerouslySetInnerHTML={{ __html: answers.basic_information.personal_bio }}
            />
          </div>
        ) : (
          <span className="text-gray-400 text-[14px]">No bio added yet.</span>
        )}
      </div>
    </ProfileCard>
  );
}
