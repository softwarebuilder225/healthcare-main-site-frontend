import React from "react";
import { EditOutlined, LinkOutlined } from "@ant-design/icons";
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
          className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10"
          title="Edit Research & Publications"
        >
          <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
        </button>
      )}
      <div className="px-[22px] pt-5 pb-1">
        <h3 className="text-[15px] font-bold text-[#133882]">Research &amp; Publications</h3>
      </div>
      <div className="px-[22px] pb-4 flex flex-col gap-[8px]">
        {publications.length ? (
          publications.map((pub, i) => (
            <div
              key={i}
              className="p-[10px_12px] rounded-lg bg-[#f8f9fb] border border-[#e8edf5]"
            >
              <div className="flex items-start gap-[6px]">
                <p className="text-[13px] font-semibold text-[#0f1a2e] leading-snug flex-1">
                  {pub.title}
                </p>
                {pub.url && (
                  <a
                    href={pub.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#3395FF] hover:text-blue-700 flex-shrink-0 mt-[1px]"
                    title="Open publication"
                  >
                    <LinkOutlined style={{ fontSize: "12px" }} />
                  </a>
                )}
              </div>
              {pub.publisher && (
                <p className="text-[12px] text-[#4b5563] mt-[3px]">{pub.publisher}</p>
              )}
              {(pub.authors?.length || pub.year) && (
                <p className="text-[11px] text-[#9ca3af] mt-[3px]">
                  {[pub.authors?.filter(Boolean).join(", "), formatPublicationDate(pub.year)]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
              {pub.description && (
                <p className="text-[13px] text-[#6b7280] mt-[5px] leading-relaxed">
                  {pub.description}
                </p>
              )}
            </div>
          ))
        ) : (
          <p className="text-[14px] text-gray-400">No publications yet.</p>
        )}
      </div>
    </ProfileCard>
  );
}
