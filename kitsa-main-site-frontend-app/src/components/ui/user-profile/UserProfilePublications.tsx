import React from "react";
import { EditOutlined, LinkOutlined } from "@ant-design/icons";
import { BookOpen } from "lucide-react";
import { UserAnswer } from "@/types/user";
import ProfileCard from "@/components/ui/user-profile/ProfileCard";

const formatPublicationDate = (value: string | undefined): string => {
  if (!value) return "";
  const [year, month] = value.split("-");
  if (!year) return value;
  if (!month) return year;
  const date = new Date(Number(year), Number(month) - 1);
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short" });
};

export default function UserProfilePublications({
  answers,
  editable = false,
  setEditResearchOpen,
}: {
  answers: UserAnswer;
  editable?: boolean;
  setEditResearchOpen?: (open: boolean) => void;
}) {
  const publications =
    answers?.team_expertise?.personal_research_publications ?? [];

  return (
    <ProfileCard>
      {editable && (
        <button
          onClick={() => setEditResearchOpen?.(true)}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-muted-foreground hover:text-muted-foreground hover:bg-muted transition-colors z-10"
          title="Edit Research & Publications"
        >
          <EditOutlined style={{ fontSize: "15px" }} />
        </button>
      )}
      <div className="px-6 pt-5 pb-3 flex items-center gap-2 border-b border-border">
        <div className="w-7 h-7 rounded-lg bg-primary/5 flex items-center justify-center flex-shrink-0">
          <BookOpen className="h-4 w-4 text-primary" />
        </div>
        <h3 className="text-[14px] font-semibold text-foreground">Research &amp; Publications</h3>
      </div>
      <div className="px-6 py-4 flex flex-col gap-[8px]">
        {publications.length ? (
          publications.map((pub, i) => (
            <div
              key={i}
              className="p-[10px_12px] rounded-lg bg-[#f8f9fb] border border-[#e8edf5] flex items-start gap-3"
            >
              {/* Right: content */}
              <div className="flex-1 min-w-0">
                {/* Line 1: title + link */}
                <div className="flex items-start gap-2">
                  <p className="text-[13px] font-semibold text-[#0f1a2e] leading-tight flex-1">
                    {pub.title}
                  </p>
                  {pub.url && (
                    <a
                      href={pub.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#3395FF] hover:text-primary flex-shrink-0 mt-[2px]"
                      title="Open publication"
                    >
                      <LinkOutlined style={{ fontSize: "11px" }} />
                    </a>
                  )}
                </div>
                {/* Line 2: publisher · year · authors */}
                <p className="text-[11.5px] text-[#9ca3af] truncate">
                  {[
                    pub.publisher,
                    formatPublicationDate(pub.year),
                    pub.authors?.filter(Boolean).join(", "),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {/* Line 3: description (truncated) */}
                {pub.description && (
                  <p className="text-[11.5px] text-[#6b7280] mt-[1px] truncate">
                    {pub.description}
                  </p>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center py-6 gap-2 text-center">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-1">
              <BookOpen className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">No publications added yet</p>
            <p className="text-xs text-muted-foreground">Add your research papers and publications.</p>
            {editable && (
              <button
                onClick={() => setEditResearchOpen?.(true)}
                className="mt-2 text-xs text-primary hover:text-primary font-medium transition-colors"
              >
                + Add publication
              </button>
            )}
          </div>
        )}
      </div>
    </ProfileCard>
  );
}
