"use client";

import React from "react";
import { EditOutlined } from "@ant-design/icons";
import ChipItems from "@/components/ui/ChipItems";
import { UserAnswer } from "@/types/user";

interface UserProfileExpertiseCardProps {
  answers: UserAnswer;
  editable?: boolean;
  onEdit?: () => void;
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
  const cardBase =
    "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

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
        {editable && (
          <button
            type="button"
            onClick={onEdit}
            className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            title="Edit expertise & skills"
          >
            <EditOutlined style={{ fontSize: "16px" }} />
          </button>
        )}
      </div>

      <div className="border-t border-gray-100 mx-5" />

      <div className="px-5 flex flex-col gap-5 pb-2">
        {hasAny ? (
          <>
            {!!specializations?.length && (
              <SectionBlock title="Specializations">
                <ChipItems items={specializations} size="medium" />
              </SectionBlock>
            )}
            {!!languages?.length && (
              <SectionBlock title="Languages">
                <ChipItems items={languages} size="medium" />
              </SectionBlock>
            )}
            {!!skills?.length && (
              <SectionBlock title="Skills">
                <ChipItems items={skills} size="medium" />
              </SectionBlock>
            )}
            {!!certifications?.length && (
              <SectionBlock title="Certifications &amp; Licenses">
                <ChipItems items={certifications.map((c) => (typeof c === "string" ? c : c.name ?? String(c)))} size="medium" />
              </SectionBlock>
            )}
          </>
        ) : (
          <EmptyHint text="No expertise or skills added yet." />
        )}
      </div>
    </div>
  );
}
