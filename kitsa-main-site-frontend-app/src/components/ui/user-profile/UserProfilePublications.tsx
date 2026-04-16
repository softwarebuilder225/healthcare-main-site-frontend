import React from "react";

import { EditOutlined, LinkOutlined } from "@ant-design/icons";
import { UserAnswer } from "@/types/user";

const formatPublicationDate = (value: string | undefined): string => {
  if (!value) return "";
  const [year, month] = value.split("-");
  if (!year) return value;
  if (!month) return year;
  const date = new Date(Number(year), Number(month) - 1);
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short" });
};

const EmptyHint = ({ text }: { text: string }) => (
  <p className="text-sm text-gray-400 italic">{text}</p>
);

export default function UserProfilePublications({
  answers,
  editable = false,
  setEditResearchOpen,
}: {
  answers: UserAnswer;
  editable?: boolean;
  setEditResearchOpen?: (open: boolean) => void;
}) {
  const cardBase =
    "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

  const publications =
    answers?.team_expertise?.personal_research_publications ?? [];

  return (
    <div className={`${cardBase}`}>
      {editable && (
        <button
          onClick={() => setEditResearchOpen?.(true)}
          className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10"
          title="Edit Research & Publications"
        >
          <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
        </button>
      )}
      <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
        Research &amp; Publications
      </h3>
      <div className="px-4 sm:px-8">
        {publications.length ? (
          <div className="flex flex-col">
            {publications.map((pub, i) => (
              <React.Fragment key={i}>
                {i > 0 && <div className="border-t border-gray-100 my-4" />}
                <div className="flex flex-col gap-1">
                  {/* Title + link */}
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-semibold text-[#101828] leading-snug">
                      {pub.title}
                    </p>
                    {pub.url && (
                      <a
                        href={pub.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:text-blue-700 flex-shrink-0"
                        title="Open publication"
                      >
                        <LinkOutlined style={{ fontSize: "12px" }} />
                      </a>
                    )}
                  </div>

                  {/* Publisher */}
                  {pub.publisher && (
                    <p className="text-xs text-gray-600">{pub.publisher}</p>
                  )}

                  {/* Author · Date */}
                  {(pub.authors?.length || pub.year) && (
                    <p className="text-xs text-gray-400">
                      {[pub.authors?.filter(Boolean).join(", "), formatPublicationDate(pub.year)]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}

                  {/* Description */}
                  {pub.description && (
                    <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                      {pub.description}
                    </p>
                  )}
                </div>
              </React.Fragment>
            ))}
          </div>
        ) : (
          <EmptyHint text="No publications yet." />
        )}
      </div>
    </div>
  );
}
