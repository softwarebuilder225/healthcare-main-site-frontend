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
          className="absolute top-4 right-4 p-1.5 rounded-lg text-muted-foreground hover:text-muted-foreground hover:bg-muted transition-colors z-10"
          title="Edit About"
        >
          <EditOutlined style={{ fontSize: "15px" }} />
        </button>
      )}
      <div className="px-6 pt-5 pb-3 flex items-center gap-2 border-b border-border">
        <div className="w-7 h-7 rounded-lg bg-primary/5 flex items-center justify-center flex-shrink-0">
          <UserRound className="h-4 w-4 text-primary" />
        </div>
        <h3 className="text-[14px] font-semibold text-foreground">About</h3>
      </div>
      <div className="px-6 py-4">
        {answers?.basic_information?.personal_bio ? (
          <div
            className="text-[14px] text-foreground leading-relaxed prose prose-sm max-w-none [&_p]:my-1 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0"
            dangerouslySetInnerHTML={{ __html: answers.basic_information.personal_bio }}
          />
        ) : (
          <div className="flex flex-col items-center py-6 gap-2 text-center">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-1">
              <UserRound className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">No bio added yet</p>
            <p className="text-xs text-muted-foreground">Share your background, focus areas, and interests.</p>
            {editable && (
              <button
                onClick={() => setEditAboutOpen?.(true)}
                className="mt-2 text-xs text-primary hover:text-primary font-medium transition-colors"
              >
                + Add bio
              </button>
            )}
          </div>
        )}
      </div>
    </ProfileCard>
  );
}
