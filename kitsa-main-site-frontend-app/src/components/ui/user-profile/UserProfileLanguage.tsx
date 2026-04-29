import React from "react";

import { EditOutlined } from "@ant-design/icons";
import { Languages } from "lucide-react";
import { UserInfoProfile } from "@/types/user-profile";
import ChipItems from "@/components/ui/ChipItems";
import ProfileCard from "@/components/ui/user-profile/ProfileCard";

export default function UserProfileLanguage({
  userInfo,
  setEditLanguagesOpen,
}: {
  userInfo: UserInfoProfile;
  setEditLanguagesOpen: (open: boolean) => void;
}) {
  return (
    <ProfileCard>
      <button
        onClick={() => setEditLanguagesOpen(true)}
        className="absolute top-4 right-4 p-1 text-muted-foreground hover:text-muted-foreground transition-colors z-10"
        title="Edit Languages"
      >
        <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
      </button>
      <h3 className="flex text-sm px-5 font-semibold uppercase tracking-wide text-kitsa-navy dark:text-primary/60 items-center gap-2">
        <Languages className="h-4 w-4 text-primary normal-case" />
        Languages
      </h3>
      {userInfo.languages?.length ? (
        <div className="px-5">
          <ChipItems items={userInfo.languages} size="medium" />
        </div>
      ) : (
        <p className="text-sm text-muted-foreground px-5">None added</p>
      )}
    </ProfileCard>
  );
}
