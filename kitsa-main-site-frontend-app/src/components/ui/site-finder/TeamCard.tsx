import React, { ReactNode } from "react";
import { EditOutlined } from "@ant-design/icons";
import { Users } from "lucide-react";

import ChipItems from "@/components/ui/ChipItems";

interface TeamCardProps {
  className?: string;
  title: string;
  onClick?: () => void;
  icon?: React.ReactNode;
  qaData?: any;
  showWhenEmpty?: boolean;
  onEditClick?: () => void;
  showEditIcon?: boolean;
}

const SectionLabel = ({ text }: { text: string }) => (
  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
    {text}
  </p>
);

const Divider = () => <div className="border-t border-border my-3" />;

const TeamCard: React.FC<TeamCardProps> = ({
  className = "",
  onClick,
  title,
  icon,
  qaData,
  showWhenEmpty = false,
  onEditClick,
  showEditIcon = false,
}) => {
  const interactiveStyles = onClick ? "cursor-pointer hover:shadow-lg" : "";

  const teamData = qaData?.team_expertise;
  const hasData = teamData && Object.keys(teamData).length > 0;

  if (!showWhenEmpty && (!teamData || Object.keys(teamData).length === 0)) {
    return null;
  }

  const totalTeam = teamData?.total_team;
  const totalPi = teamData?.total_pi;
  const totalCrc = teamData?.total_crc;
  const languagesSpoken = teamData?.languages_spoken;

  const languagesArray: string[] = [];
  if (languagesSpoken?.standard) {
    languagesArray.push(...(Array.from(new Set(languagesSpoken.standard)) as string[]));
  }
  if (languagesSpoken?.custom) {
    languagesArray.push(...(Array.from(new Set(languagesSpoken.custom)) as string[]));
  }

  const stats = [
    { value: totalTeam, label: "Team Members" },
    { value: totalPi, label: "Principal Investigators" },
    { value: totalCrc, label: "Clinical Research Coordinators" },
  ].filter((s) => s.value !== undefined && s.value !== null && s.value !== "");

  const hasContent = stats.length > 0 || languagesArray.length > 0;

  return (
    <div
      className={`flex flex-col rounded-[12px] bg-card border border-solid border-border shadow-md overflow-hidden transition-shadow duration-200 hover:shadow-lg ${interactiveStyles} ${className}`}
      onClick={onClick}
    >
      {/* Header */}
      <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-border">
        <div className="flex items-center gap-2">
          {icon && (
            <div className="w-7 h-7 rounded-lg bg-primary/5 flex items-center justify-center flex-shrink-0">
              {icon}
            </div>
          )}
          <h3 className="text-[14px] font-semibold text-foreground">{title}</h3>
        </div>
        {showEditIcon && onEditClick && (
          <button
            onClick={(e) => { e.stopPropagation(); onEditClick(); }}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-muted-foreground hover:bg-muted transition-colors"
            title={`Edit ${title}`}
          >
            <EditOutlined style={{ fontSize: "14px" }} />
          </button>
        )}
      </div>

      {/* Body */}
      <div className="px-6 py-4">
        {hasContent ? (
          <>
            {/* Stats */}
            {stats.length > 0 && (
              <div>
                <SectionLabel text="Team Overview" />
                <div className="flex flex-wrap gap-3">
                  {stats.map((s) => (
                    <div
                      key={s.label}
                      className="flex flex-col gap-0.5 px-4 py-3 rounded-lg border border-border bg-background min-w-[110px]"
                    >
                      <span className="text-xl font-bold text-foreground">{s.value}</span>
                      <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {stats.length > 0 && languagesArray.length > 0 && <Divider />}

            {/* Languages */}
            {languagesArray.length > 0 && (
              <div>
                <SectionLabel text="Languages Spoken" />
                <ChipItems items={languagesArray} size="small" />
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center py-6 gap-2 text-center">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-1">
              <Users className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">No team data added yet</p>
            <p className="text-xs text-muted-foreground">Add team members, PIs, and languages spoken.</p>
            {showEditIcon && onEditClick && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onEditClick(); }}
                className="mt-2 text-xs text-primary hover:text-primary font-medium transition-colors"
              >
                + Add team info
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamCard;
