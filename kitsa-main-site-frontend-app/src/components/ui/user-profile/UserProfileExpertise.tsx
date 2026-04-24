"use client";

import React from "react";
import { EditOutlined, LinkOutlined } from "@ant-design/icons";
import { Sparkles, Award } from "lucide-react";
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
      <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
            <Sparkles className="h-4 w-4 text-blue-500" />
          </div>
          <h3 className="text-[14px] font-semibold text-gray-800">Expertise &amp; Skills</h3>
        </div>
        {editable && (
          <button
            type="button"
            onClick={onEdit}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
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
                        {/* Cert icon */}
                        <div className="flex-shrink-0 w-8 h-8 rounded-md bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-500 select-none">
                          <Award className="h-4 w-4" />
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          {/* Line 1: name */}
                          <p className="text-sm font-semibold text-gray-900 leading-tight">{c.name}</p>
                          {/* Line 2: issuer · date range */}
                          {(c.issuer || dateRange) && (
                            <p className="text-xs text-gray-400 mt-0.5">
                              {c.issuer && <span className="text-gray-500">{c.issuer}</span>}
                              {c.issuer && dateRange && <span className="mx-1">·</span>}
                              {dateRange && <span>{dateRange}</span>}
                            </p>
                          )}
                          {/* Line 3: credential ID · show credential link */}
                          {(c.credential_id || c.credential_url) && (
                            <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1 flex-wrap">
                              {c.credential_id && (
                                <span>Credential ID: <span className="font-medium text-gray-600">{c.credential_id}</span></span>
                              )}
                              {c.credential_id && c.credential_url && <span>·</span>}
                              {c.credential_url && (
                                <a
                                  href={c.credential_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-0.5 font-medium text-blue-600 hover:text-blue-700 hover:underline"
                                >
                                  <LinkOutlined style={{ fontSize: "11px" }} />
                                  Show credential
                                </a>
                              )}
                            </p>
                          )}
                          {/* Skills chips */}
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
          <div className="flex flex-col items-center py-6 gap-2 text-center">
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mb-1">
              <Sparkles className="h-5 w-5 text-gray-400" />
            </div>
            <p className="text-sm font-medium text-gray-500">No expertise added yet</p>
            <p className="text-xs text-gray-400">Add your specializations, skills, and certifications.</p>
            {editable && (
              <button
                type="button"
                onClick={onEdit}
                className="mt-2 text-xs text-blue-500 hover:text-blue-600 font-medium transition-colors"
              >
                + Add expertise
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
