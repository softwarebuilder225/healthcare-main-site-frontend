"use client";

import { MapPin, Users, Calendar, Clock, DollarSign } from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────

interface TrialData {
  title: string;
  indication: string;
  description: string;
  tags: string[];
  targetEnrollment: string;
  startDate: string;
  studyDuration: string;
  siteCompensation: string;
  regions: string[];
}

interface KitsaField {
  key: string;
  value: string;
}

interface KitsaBox {
  name: string;
  fields: KitsaField[];
}

interface KitsaData {
  category: string;
  title: string;
  subtitle: string;
  description: string;
  boxes: KitsaBox[];
  keyTakeaway: string;
}

export interface StructuredPost {
  __kitsa_structured__: true;
  type: "trial_announcement" | "kitsa_announcement" | string;
  data: TrialData | KitsaData;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

export function parseStructuredContent(content: string): StructuredPost | null {
  try {
    const trimmed = (content || "").trim();
    if (!trimmed.startsWith('{"__kitsa_structured__"')) return null;
    const parsed = JSON.parse(trimmed);
    if (parsed.__kitsa_structured__ === true) return parsed as StructuredPost;
  } catch {
    /* not structured JSON */
  }
  return null;
}

// ── Stat Card ─────────────────────────────────────────────────────────────────

function StatCard({
  icon,
  label,
  value,
  green,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  green?: boolean;
}) {
  return (
    <div className="border border-gray-200 rounded-xl p-3 flex items-center gap-2.5 bg-white">
      <div className="p-1.5 bg-blue-50 rounded-lg flex-shrink-0">{icon}</div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className={`text-sm font-bold ${green ? "text-green-600" : "text-gray-900"}`}>
          {value}
        </p>
      </div>
    </div>
  );
}

// ── Trial Announcement Card ───────────────────────────────────────────────────

function TrialCard({ data }: { data: TrialData }) {
  return (
    <div className="space-y-3">
      {/* Tags */}
      {data.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {data.tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full border border-gray-200"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Title */}
      <h3 className="font-bold text-gray-900 text-base leading-snug">{data.title}</h3>

      {/* Indication */}
      {data.indication && (
        <p className="text-sm text-gray-800">
          <span className="font-semibold">Indication:</span> {data.indication}
        </p>
      )}

      {/* Description */}
      {data.description && (
        <div
          className="post-content text-sm text-gray-700 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: data.description }}
        />
      )}

      {/* Stats 2×2 */}
      {(data.targetEnrollment || data.startDate || data.studyDuration || data.siteCompensation) && (
        <div className="grid grid-cols-2 gap-2">
          {data.targetEnrollment && (
            <StatCard
              icon={<Users className="w-4 h-4 text-blue-500" />}
              label="Target Enrollment"
              value={data.targetEnrollment}
            />
          )}
          {data.startDate && (
            <StatCard
              icon={<Calendar className="w-4 h-4 text-blue-500" />}
              label="Expected Start"
              value={data.startDate}
            />
          )}
          {data.studyDuration && (
            <StatCard
              icon={<Clock className="w-4 h-4 text-blue-500" />}
              label="Study Duration"
              value={data.studyDuration}
            />
          )}
          {data.siteCompensation && (
            <StatCard
              icon={<DollarSign className="w-4 h-4 text-green-500" />}
              label="Site Compensation"
              value={data.siteCompensation}
              green
            />
          )}
        </div>
      )}

      {/* Target Regions */}
      {data.regions?.length > 0 && (
        <div className="border border-gray-200 rounded-xl p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <MapPin className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-semibold text-gray-800">Target Regions</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {data.regions.map((r) => (
              <span
                key={r}
                className="px-2.5 py-1 border border-gray-200 rounded-full text-xs text-gray-700 bg-gray-50"
              >
                {r}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── KITSA Announcement Card ───────────────────────────────────────────────────

function valueColor(val: string) {
  const v = (val || "").trim();
  if (v.startsWith("-")) return "text-red-500";
  if (v.startsWith("+")) return "text-green-500";
  return "text-gray-800";
}

function KitsaCard({ data }: { data: KitsaData }) {
  const validBoxes = (data.boxes ?? []).filter(
    (b) => b.name?.trim() || b.fields?.some((f) => f.key || f.value)
  );

  return (
    <div className="space-y-3">
      {/* Category badge */}
      {data.category && (
        <span className="inline-block px-2.5 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full border border-gray-200">
          {data.category}
        </span>
      )}

      {/* Title */}
      <h3 className="font-bold text-gray-900 text-base leading-snug">{data.title}</h3>

      {/* Subtitle */}
      {data.subtitle && <p className="text-sm text-gray-600">{data.subtitle}</p>}

      {/* Description */}
      {data.description && (
        <div
          className="post-content text-sm text-gray-700 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: data.description }}
        />
      )}

      {/* Dynamic data boxes grid */}
      {validBoxes.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {validBoxes.map((box, i) => (
            <div key={i} className="border border-gray-200 rounded-xl p-3 bg-blue-50/30">
              {box.name && (
                <div className="flex items-center gap-1.5 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                  <span className="text-xs font-semibold text-gray-800">{box.name}</span>
                </div>
              )}
              <div className="space-y-1">
                {(box.fields ?? [])
                  .filter((f) => f.key || f.value)
                  .map((field, fi) => (
                    <div key={fi} className="flex items-center justify-between text-xs gap-2">
                      <span className="text-gray-500 truncate">{field.key}</span>
                      <span className={`font-medium flex-shrink-0 ${valueColor(field.value)}`}>
                        {field.value}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Key Takeaway */}
      {data.keyTakeaway && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
          <p className="text-xs font-semibold text-blue-600 mb-1">Key Takeaway</p>
          <p className="text-sm text-gray-700 leading-relaxed">{data.keyTakeaway}</p>
        </div>
      )}
    </div>
  );
}

// ── Main Export ───────────────────────────────────────────────────────────────

export default function StructuredPostCard({ type, data }: { type: string; data: any }) {
  if (type === "trial_announcement") return <TrialCard data={data as TrialData} />;
  if (type === "kitsa_announcement") return <KitsaCard data={data as KitsaData} />;
  return null;
}
