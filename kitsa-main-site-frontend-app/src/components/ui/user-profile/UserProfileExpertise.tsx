"use client";

import React from "react";
import { EditOutlined, LinkOutlined } from "@ant-design/icons";
import { UserAnswer } from "@/types/user";
import { CertificationEntry } from "@/types/user-profile";
import ChipItems from "@/components/ui/ChipItems";

// ─── Month label helper ───────────────────────────────────────────────────────

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function formatMonthYear(value?: string): string {
  if (!value) return "";
  const [year, month] = value.split("-");
  const idx = parseInt(month, 10) - 1;
  if (isNaN(idx) || idx < 0 || idx > 11) return year ?? "";
  return `${MONTHS[idx]} ${year}`;
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface UserProfileExpertiseCardProps {
  answers: UserAnswer;
  editable?: boolean;
  onEdit?: () => void;
}

// ─── Small helpers ────────────────────────────────────────────────────────────

const SectionLabel = ({ text }: { text: string }) => (
  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
    {text}
  </p>
);

const Divider = () => <div className="border-t border-gray-100 my-3" />;

// ─── Component ────────────────────────────────────────────────────────────────

export default function UserProfileExpertiseCard({
  answers,
  editable = false,
  onEdit = () => { },
}: UserProfileExpertiseCardProps) {
  const {
    personal_specializations: specializations = [],
    personal_languages: languages = [],
    personal_skills: skills = [],
    personal_certifications: certifications = [],
  } = answers?.team_expertise || {};

  const certs = certifications as CertificationEntry[];

  const hasAny =
    !!specializations?.length ||
    !!languages?.length ||
    !!skills?.length ||
    !!certs?.length;

  return (
    <div className="flex flex-col rounded-[12px] bg-white border border-solid border-[#DDDDDD] shadow-md overflow-hidden">

      {/* ── Header ── */}
      <div className="flex items-center justify-between px-5 pt-4 pb-1">
        <h2 className="text-base font-medium text-[#133882]">Expertise &amp; Skills</h2>
        {editable && (
          <button
            type="button"
            onClick={onEdit}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            title="Edit Expertise & Skills"
          >
            <EditOutlined style={{ fontSize: "16px" }} />
          </button>
        )}
      </div>

      {/* ── Body ── */}
      <div className="px-[22px] pb-4 pt-2 pl-8">
        {hasAny ? (
          <>
            {/* Specializations */}
            {!!specializations?.length && (
              <div>
                <SectionLabel text="Specializations" />
                <ChipItems items={specializations} size="small" />
              </div>
            )}

            {!!specializations?.length && (!!languages?.length || !!skills?.length || !!certs?.length) && <Divider />}

            {/* Languages */}
            {!!languages?.length && (
              <div>
                <SectionLabel text="Languages" />
                <ChipItems items={languages} size="small" />
              </div>
            )}

            {!!languages?.length && (!!skills?.length || !!certs?.length) && <Divider />}

            {/* Skills */}
            {!!skills?.length && (
              <div>
                <SectionLabel text="Skills" />
                <ChipItems items={skills} size="small" />
              </div>
            )}

            {!!skills?.length && !!certs?.length && <Divider />}

            {/* Certifications & Licenses */}
            {!!certs?.length && (
              <div>
                <SectionLabel text="Certifications &amp; Licenses" />
                <div className="flex flex-col">
                  {certs.map((c, i) => {
                    const issueLabel = formatMonthYear(c.issue_date);
                    const expiryLabel = formatMonthYear(c.expiry_date);
                    const dateRange =
                      issueLabel && expiryLabel
                        ? `Issued ${issueLabel} · Expires ${expiryLabel}`
                        : issueLabel
                          ? `Issued ${issueLabel}`
                          : expiryLabel
                            ? `Expires ${expiryLabel}`
                            : null;

                    return (
                      <div
                        key={c.id ?? i}
                        className={`flex gap-3 ${i > 0 ? "pt-3 mt-3 border-t border-gray-100" : ""}`}
                      >
                        {/* Initial badge */}
                        <div className="flex-shrink-0 w-8 h-8 rounded-md bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-500 font-bold text-xs select-none">
                          {(c.name?.[0] ?? "C").toUpperCase()}
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 leading-snug">{c.name}</p>
                          {c.issuer && (
                            <p className="text-xs text-gray-500 mt-0.5">{c.issuer}</p>
                          )}
                          {dateRange && (
                            <p className="text-xs text-gray-400 mt-0.5">{dateRange}</p>
                          )}
                          {c.credential_id && (
                            <p className="text-xs text-gray-400 mt-0.5">
                              Credential ID:&nbsp;
                              <span className="font-medium text-gray-600">{c.credential_id}</span>
                            </p>
                          )}
                          {c.credential_url && (
                            <a
                              href={c.credential_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 mt-1 text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
                            >
                              <LinkOutlined style={{ fontSize: "11px" }} />
                              Show credential
                            </a>
                          )}
                          {!!c.skills?.length && (
                            <div className="mt-1.5">
                              <ChipItems items={c.skills} size="small" chipColor="sponsor" />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-gray-400 italic">No expertise or skills added yet.</p>
        )}
      </div>
    </div>
  );
}
