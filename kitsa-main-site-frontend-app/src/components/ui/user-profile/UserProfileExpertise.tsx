"use client";

import React from "react";
import { EditOutlined } from "@ant-design/icons";
import { UserAnswer } from "@/types/user";
import ProfileCard from "@/components/ui/user-profile/ProfileCard";

interface UserProfileExpertiseCardProps {
  answers: UserAnswer;
  editable?: boolean;
  onEdit?: () => void;
}

const GroupLabel = ({ text }: { text: string }) => (
  <p className="text-[11px] font-semibold text-[#9ca3af] uppercase tracking-wider mb-[7px]">
    {text}
  </p>
);

const TagList = ({ items }: { items: string[] }) => (
  <div className="flex flex-wrap gap-[6px]">
    {items.map((item, i) => (
      <span
        key={i}
        className="text-[13px] font-medium px-3 py-[5px] rounded-md bg-[#f3f4f6] text-[#374151] border border-[#e5e7eb]"
      >
        {item}
      </span>
    ))}
  </div>
);

export default function UserProfileExpertiseCard({
  answers,
  editable = false,
  onEdit = () => {},
}: UserProfileExpertiseCardProps) {
  const {
    personal_specializations: specializations = [],
    personal_languages: languages = [],
    personal_skills: skills = [],
    personal_certifications: certifications = [],
  } = answers?.team_expertise || {};

  const hasAny =
    specializations?.length ||
    languages?.length ||
    skills?.length ||
    certifications?.length;

  return (
    <ProfileCard>
      <div className="flex items-center justify-between px-[22px] pt-5 pb-1">
        <h3 className="text-[15px] font-bold text-[#133882]">Skills &amp; Expertise</h3>
        {editable && (
          <button
            type="button"
            onClick={onEdit}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            title="Edit Expertise & Skills"
          >
            <EditOutlined style={{ fontSize: "16px" }} />
          </button>
        )}
      </div>
      <div className="px-[22px] pb-5 flex flex-col gap-[14px]">
        {hasAny ? (
          <>
            {!!specializations?.length && (
              <div>
                <GroupLabel text="Specializations" />
                <TagList items={specializations as string[]} />
              </div>
            )}
            {!!languages?.length && (
              <div>
                <GroupLabel text="Languages" />
                <TagList items={languages as string[]} />
              </div>
            )}
            {!!skills?.length && (
              <div>
                <GroupLabel text="Skills" />
                <TagList items={skills as string[]} />
              </div>
            )}
            {!!certifications?.length && (
              <div>
                <GroupLabel text="Certifications &amp; Licenses" />
                <TagList
                  items={certifications.map((c) => c.name)}
                />
              </div>
            )}
          </>
        ) : (
          <p className="text-[14px] text-gray-400">No expertise or skills added yet.</p>
        )}
      </div>
    </ProfileCard>
  );
}
