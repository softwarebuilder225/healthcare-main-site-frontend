"use client";

import React from "react";
import { EditOutlined } from "@ant-design/icons";
import ChipItems from "@/components/ui/ChipItems";
import { UserInfoProfile } from "@/types/user-profile";

interface UserProfileExpertiseCardProps {
  userInfo: UserInfoProfile;
  cardBase: string;
  onEdit: () => void;
}

const SectionBlock = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div>
    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
      {title}
    </p>
    {children}
  </div>
);

const EmptyHint = ({ text }: { text: string }) => (
  <p className="text-sm text-gray-400 italic">{text}</p>
);

export default function UserProfileExpertiseCard({
  userInfo,
  cardBase,
  onEdit,
}: UserProfileExpertiseCardProps) {
  const { specializations, languages, skills, certifications } = userInfo;

  const hasAny =
    specializations?.length ||
    languages?.length ||
    skills?.length ||
    certifications?.length;

  return (
    <div className={cardBase}>
      {/* Card header */}
      <div className="flex items-center justify-between px-5 pt-1">
        <h2 className="text-base font-semibold text-[#133882]">
          Expertise &amp; Skills
        </h2>
        <button
          type="button"
          onClick={onEdit}
          className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          title="Edit expertise & skills"
        >
          <EditOutlined style={{ fontSize: "16px" }} />
        </button>
      </div>

      <div className="border-t border-gray-100 mx-5" />

      <div className="px-5 flex flex-col gap-5 pb-2">
        {/* Specializations */}
        <SectionBlock title="Specializations">
          {specializations?.length ? (
            <ChipItems items={specializations} size="medium" />
          ) : (
            <EmptyHint text="No specializations added yet." />
          )}
        </SectionBlock>

        {/* Languages */}
        <SectionBlock title="Languages">
          {languages?.length ? (
            <ChipItems items={languages} size="medium" />
          ) : (
            <EmptyHint text="No languages added yet." />
          )}
        </SectionBlock>

        {/* Skills */}
        <SectionBlock title="Skills">
          {skills?.length ? (
            <ChipItems items={skills} size="medium" />
          ) : (
            <EmptyHint text="No skills added yet." />
          )}
        </SectionBlock>

        {/* Certifications */}
        <SectionBlock title="Certifications &amp; Licenses">
          {certifications?.length ? (
            <ChipItems items={certifications} size="medium" />
          ) : (
            <EmptyHint text="No certifications added yet." />
          )}
        </SectionBlock>
      </div>
    </div>
  );
}
