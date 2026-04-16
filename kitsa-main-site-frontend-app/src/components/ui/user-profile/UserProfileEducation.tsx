import React from "react";

import { EditOutlined } from "@ant-design/icons";
import { UserAnswer } from "@/types/user";

interface UserProfileEducationProps {
  answers: UserAnswer;
  editable?: boolean;
  setEditEducationOpen?: (check: boolean) => void;
}

const MONTH_NAMES = [
  "", "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function formatDate(val?: string): string {
  if (!val) return "";
  const [year, month] = val.split("-");
  if (month) {
    const m = parseInt(month, 10);
    return `${MONTH_NAMES[m] ?? ""} ${year}`.trim();
  }
  return year;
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
        {answers?.team_expertise?.personal_education?.length ? (
          answers.team_expertise.personal_education.map((edu, i) => (
            <div key={edu.id ?? i}>
              {i > 0 && <Divider />}
              <p className="text-sm font-semibold text-[#101828]">{edu.institution}</p>
              {edu.degree && (
                <p className="text-sm text-gray-700">
                  {edu.degree}
                  {edu.field_of_study ? `, ${edu.field_of_study}` : ""}
                </p>
              )}
              {(edu.start_year || edu.end_year) && (
                <p className="text-xs text-gray-400 mt-0.5">
                  {formatDate(edu.start_year)}
                  {edu.end_year ? ` – ${formatDate(edu.end_year)}` : ""}
                </p>
              )}
              {edu.grade && (
                <p className="text-xs text-gray-500 mt-0.5">Grade: {edu.grade}</p>
              )}
              {edu.activities && (
                <p className="text-xs text-gray-500 mt-0.5">
                  Activities: {edu.activities}
                </p>
              )}
              {edu.description && (
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">{edu.description}</p>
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
