import React from "react";
import { EditOutlined } from "@ant-design/icons";
import { GraduationCap } from "lucide-react";
import { UserAnswer } from "@/types/user";
import ProfileCard from "@/components/ui/user-profile/ProfileCard";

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
  const educations = answers?.team_expertise?.personal_education ?? [];

  return (
    <ProfileCard>
      {editable && (
        <button
          onClick={() => setEditEducationOpen?.(true)}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-muted-foreground hover:text-muted-foreground hover:bg-muted transition-colors z-10"
          title="Edit Education"
        >
          <EditOutlined style={{ fontSize: "15px" }} />
        </button>
      )}
      <div className="px-6 pt-5 pb-3 flex items-center gap-2 border-b border-border">
        <div className="w-7 h-7 rounded-lg bg-primary/5 flex items-center justify-center flex-shrink-0">
          <GraduationCap className="h-4 w-4 text-primary" />
        </div>
        <h3 className="text-[14px] font-semibold text-foreground">Education</h3>
      </div>
      <div className="px-6 py-4 flex flex-col gap-3">
        {educations.length ? (
          educations.map((edu, i) => (
            <div key={edu.id ?? i} className="flex gap-3 pt-3 border-t border-[#f1f4f9] first:border-t-0 first:pt-0">
              {/* Year badge — no icon */}
              <div className="text-[11px] font-bold text-kitsa-navy min-w-[36px] text-right pt-[3px] flex-shrink-0">
                {edu.end_year ? edu.end_year.split("-")[0] : edu.start_year?.split("-")[0] ?? ""}
              </div>
              {/* Content */}
              <div className="flex-1">
                {/* Line 1: institution */}
                <p className="text-[14px] font-semibold text-[#0f1a2e] leading-tight">{edu.institution}</p>
                {/* Line 2: degree, field · date range */}
                {(edu.degree || edu.start_year || edu.end_year) && (
                  <p className="text-[12px] text-[#4b5563] mt-[2px]">
                    {edu.degree && <span>{edu.degree}{edu.field_of_study ? `, ${edu.field_of_study}` : ""}</span>}
                    {edu.degree && (edu.start_year || edu.end_year) && <span className="mx-1 text-[#9ca3af]">·</span>}
                    {(edu.start_year || edu.end_year) && (
                      <span className="text-[#9ca3af]">
                        {formatDate(edu.start_year)}{edu.end_year ? ` – ${formatDate(edu.end_year)}` : ""}
                      </span>
                    )}
                  </p>
                )}
                {/* Line 3: grade · activities (truncated) */}
                {(edu.grade || edu.activities) && (
                  <p className="text-[12px] text-[#6b7280] mt-[2px] truncate">
                    {edu.grade && <span>Grade: {edu.grade}</span>}
                    {edu.grade && edu.activities && <span className="mx-1">·</span>}
                    {edu.activities && <span>Activities: <span className="font-medium text-[#4b5563]">{edu.activities}</span></span>}
                  </p>
                )}
                {/* Line 4: description (single truncated line) */}
                {edu.description && (
                  <p className="text-[12px] text-[#6b7280] mt-[2px] truncate">{edu.description}</p>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center py-6 gap-2 text-center">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-1">
              <GraduationCap className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">No education added yet</p>
            <p className="text-xs text-muted-foreground">Add your academic background and degrees.</p>
            {editable && (
              <button
                onClick={() => setEditEducationOpen?.(true)}
                className="mt-2 text-xs text-primary hover:text-primary font-medium transition-colors"
              >
                + Add education
              </button>
            )}
          </div>
        )}
      </div>
    </ProfileCard>
  );
}
