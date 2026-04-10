import React from "react";

import { EditOutlined } from "@ant-design/icons";
import { UserAnswer } from "@/types/user";

interface UserProfileEducationProps {
  answers: UserAnswer;
  editable?: boolean;
  setEditEducationOpen?: (check: boolean) => void;
}
export default function UserProfileEducation({
  answers,
  editable = false,
  setEditEducationOpen,
}: UserProfileEducationProps) {
  const cardBase =
    "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

  const Divider = () => <div className="border-t border-gray-100 my-3" />;

  return (
    <div className={`${cardBase}`}>
      {editable && (
        <button
          onClick={() => setEditEducationOpen?.(true)}
          className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10"
          title="Edit Education"
        >
          <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
        </button>
      )}
      <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
        Education
      </h3>
      <div className="flex flex-col gap-0 px-4 sm:px-8">
        {answers?.team_expertise?.personal_education ? (
          answers.team_expertise.personal_education.map((edu, i) => (
            <div key={edu.id ?? i}>
              {i > 0 && <Divider />}
              <p className="text-sm font-semibold text-[#101828]">
                {edu.degree}
              </p>
              <p className="text-sm text-[#3B82F6]">{edu.institution}</p>
              {edu.start_year && (
                <p className="text-xs text-gray-400 mt-0.5">{edu.start_year}</p>
              )}
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-600 leading-relaxed">
            <span className="text-gray-400">No education yet.</span>
          </p>
        )}
      </div>
    </div>
  );
}
