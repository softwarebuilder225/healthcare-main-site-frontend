import React from "react";
import { EditOutlined } from "@ant-design/icons";
import { Briefcase } from "lucide-react";
import { UserAnswer } from "@/types/user";
import ProfileCard from "@/components/ui/user-profile/ProfileCard";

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
  const experiences = answers?.team_expertise?.personal_experience ?? [];

  return (
    <ProfileCard>
      {editable && (
        <button
          onClick={() => setEditExperienceOpen?.(true)}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-muted-foreground hover:text-muted-foreground hover:bg-muted transition-colors z-10"
          title="Edit Experience"
        >
          <EditOutlined style={{ fontSize: "15px" }} />
        </button>
      )}
      <div className="px-6 pt-5 pb-3 flex items-center gap-2 border-b border-border">
        <div className="w-7 h-7 rounded-lg bg-primary/5 flex items-center justify-center flex-shrink-0">
          <Briefcase className="h-4 w-4 text-primary" />
        </div>
        <h3 className="text-[14px] font-semibold text-foreground">Experience</h3>
      </div>
      <div className="px-6 py-4">
        {experiences.length ? (
          experiences.map((exp, i) => (
            <div key={exp.id ?? i} className="flex gap-[14px] py-3 border-t border-[#f1f4f9] first:border-t-0 first:pt-0">
              {/* Timeline dot + connector */}
              <div className="flex flex-col items-center pt-[5px] w-[14px] flex-shrink-0">
                <div
                  className={`w-[9px] h-[9px] rounded-full flex-shrink-0 ${
                    exp.is_current ? "bg-[#3395FF]" : "bg-[#d1d5db]"
                  }`}
                />
                {i < experiences.length - 1 && (
                  <div className="flex-1 w-px bg-[#e4e8f0] mt-[3px]" />
                )}
              </div>
              {/* Content */}
              <div className="flex-1 pb-1">
                {/* Line 1: title + badge */}
                <div className="flex items-center gap-[7px] flex-wrap">
                  <span className="text-[14px] font-semibold text-[#0f1a2e]">
                    {exp.title}
                  </span>
                  {exp.is_current && (
                    <span className="text-[10.5px] font-semibold px-2 py-[1px] rounded-full bg-[#ecfdf5] text-[#047857] border border-[#a7f3d0]">
                      Current
                    </span>
                  )}
                </div>
                {/* Line 2: org · date range */}
                <p className="text-[12px] text-[#9ca3af] mt-[2px]">
                  {exp.organization && (
                    <span className="text-[#3395FF] font-medium">{exp.organization}</span>
                  )}
                  {exp.organization && <span className="mx-1">·</span>}
                  {exp.start_year} – {exp.is_current ? "Present" : exp.end_year}
                </p>
                {/* Line 3: description (single line, truncated) */}
                {exp.description && (
                  <p className="text-[12px] text-[#6b7280] mt-[3px] truncate">
                    {exp.description}
                  </p>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center py-6 gap-2 text-center">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-1">
              <Briefcase className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">No experience added yet</p>
            <p className="text-xs text-muted-foreground">Add your work history and professional roles.</p>
            {editable && (
              <button
                onClick={() => setEditExperienceOpen?.(true)}
                className="mt-2 text-xs text-primary hover:text-primary font-medium transition-colors"
              >
                + Add experience
              </button>
            )}
          </div>
        )}
      </div>
    </ProfileCard>
  );
}
