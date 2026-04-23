import React from "react";

import { EditOutlined } from "@ant-design/icons";
import { Award } from "lucide-react";
import { UserInfoProfile } from "@/types/user-profile";
import ChipItems from "@/components/ui/ChipItems";
import ProfileCard from "@/components/ui/user-profile/ProfileCard";

export default function UserProfileSpecialization({
  userInfo,
  setEditSpecializationsOpen,
}: {
  userInfo: UserInfoProfile;
  setEditSpecializationsOpen: (open: boolean) => void;
}) {
  return (
    <ProfileCard>
      <button
        onClick={() => setEditSpecializationsOpen(true)}
        className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10"
        title="Edit Specializations"
      >
        <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
      </button>
      <h3 className="flex text-sm px-5 font-semibold uppercase tracking-wide text-website-100 dark:text-primary-300 items-center gap-2">
        <Award className="h-4 w-4 text-blue-500 normal-case" />
        Specializations
      </h3>
      {userInfo.specializations?.length ? (
        <div className="px-5">
          <ChipItems items={userInfo.specializations} size="medium" />
        </div>
      ) : (
        <p className="text-sm text-gray-400 px-5">None added</p>
      )}
    </ProfileCard>
  );
}
