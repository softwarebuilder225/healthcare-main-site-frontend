import React from "react";

import { EditOutlined } from "@ant-design/icons";
import { UserInfoProfile } from "@/types/user-profile";
import ChipItems from "@/components/ui/ChipItems";

export default function UserProfileSpecialization({
  userInfo,
  setEditSpecializationsOpen,
}: {
  userInfo: UserInfoProfile;
  setEditSpecializationsOpen: (open: boolean) => void;
}) {
  const cardBase =
    "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

  const Divider = () => <div className="border-t border-gray-100 my-3" />;

  return (
    <div className={`${cardBase}`}>
      <button
        onClick={() => setEditSpecializationsOpen(true)}
        className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10"
        title="Edit Specializations"
      >
        <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
      </button>
      <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
        Specializations
      </h3>
      {userInfo.specializations?.length ? (
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
          <div className="flex items-center flex-1 text-left px-4 sm:px-8">
            <ChipItems items={userInfo.specializations} size="medium" />
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-400 px-4 sm:px-8">None added</p>
      )}
    </div>
  );
}
