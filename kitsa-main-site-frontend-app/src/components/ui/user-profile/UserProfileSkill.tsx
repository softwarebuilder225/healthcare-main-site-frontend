import React from "react";

import { EditOutlined } from "@ant-design/icons";
import { UserInfoProfile } from "@/types/user-profile";
import ChipItems from "@/components/ui/ChipItems";

export default function UserProfileSkill({
  userInfo,
  setEditSkillsOpen,
}: {
  userInfo: UserInfoProfile;
  setEditSkillsOpen: (open: boolean) => void;
}) {
  const cardBase =
    "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

  return (
    <div className={`${cardBase}`}>
      <button
        onClick={() => setEditSkillsOpen(true)}
        className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10"
        title="Edit Skills"
      >
        <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
      </button>
      <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
        Skills
      </h3>
      {userInfo.skills?.length ? (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
          <div className="flex items-center flex-1 text-left px-4 sm:px-8">
            <ChipItems items={userInfo.skills} size="medium" />
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-400 px-4 sm:px-8">None added</p>
      )}
    </div>
  );
}
