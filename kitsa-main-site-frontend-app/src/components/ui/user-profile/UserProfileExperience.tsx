import React from "react";

import { EditOutlined } from "@ant-design/icons";
import { UserAnswer } from "@/types/user";

interface UserProfileExperienceProps {
  answers: UserAnswer;
  editable?: boolean;
  setEditExperienceOpen?: (open: boolean) => void;
}

export default function UserProfileExperience({
  answers,
  editable = false,
  setEditExperienceOpen,
}: UserProfileExperienceProps) {
  const cardBase =
    "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

  const Divider = () => <div className="border-t border-gray-100 my-3" />;

  return (
    <div className={`${cardBase}`}>
      {editable && (
        <button
          onClick={() => setEditExperienceOpen?.(true)}
          className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10"
          title="Edit Experience"
        >
          <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
        </button>
      )}
      <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
        Experience
      </h3>
      <div className="flex flex-col gap-0 px-4 sm:px-8">
        {answers?.team_expertise?.personal_experience ? (
          answers?.team_expertise?.personal_experience?.map((exp, i) => (
            <div key={exp.id ?? i}>
              {i > 0 && <Divider />}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-[#101828]">
                  {exp.title}
                </span>
                {exp.is_current && (
                  <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-xl">
                    Current
                  </span>
                )}
              </div>
              <p className="text-sm text-[#3B82F6] mt-0.5">
                {exp.organization}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {exp.start_year} – {exp.is_current ? "Present" : exp.end_year}
              </p>
              {exp.description && (
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  {exp.description}
                </p>
              )}
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-600 leading-relaxed">
            <span className="text-gray-400">No experience yet.</span>
          </p>
        )}
      </div>
    </div>
  );
}
