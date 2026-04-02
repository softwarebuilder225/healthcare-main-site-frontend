"use client";

import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";

export interface TrialAnnouncementData {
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

export const DEFAULT_TRIAL_DATA: TrialAnnouncementData = {
  title: "",
  indication: "",
  description: "",
  tags: [],
  targetEnrollment: "",
  startDate: "",
  studyDuration: "",
  siteCompensation: "",
  regions: [],
};

const PHASE_PRESETS = ["Phase I", "Phase II", "Phase III", "Phase IV"];
const STUDY_TYPE_PRESETS = ["Randomized", "Double-blind", "Placebo-controlled", "Open-label"];
const REGION_PRESETS = ["North America", "Europe", "Asia Pacific", "Latin America", "Middle East & Africa"];

const inputCls =
  "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-50";
const labelCls = "block text-xs font-semibold text-gray-600 mb-1";

interface Props {
  value: TrialAnnouncementData;
  onChange: (data: TrialAnnouncementData) => void;
  disabled?: boolean;
}

export default function TrialAnnouncementForm({ value, onChange, disabled }: Props) {
  const update = (field: keyof TrialAnnouncementData, val: any) =>
    onChange({ ...value, [field]: val });

  const toggleRegion = (region: string) => {
    const has = value.regions.includes(region);
    update("regions", has ? value.regions.filter((r) => r !== region) : [...value.regions, region]);
  };

  return (
    <div className="space-y-4">
      {/* Tags */}
      <div>
        <label className={labelCls}>
          Tags <span className="font-normal text-gray-400">(phase, study type, therapy area)</span>
        </label>
        <CreatableAutocomplete
          isMulti
          options={[...PHASE_PRESETS, ...STUDY_TYPE_PRESETS].map((t) => ({ label: t, value: t }))}
          value={value.tags.map((t) => ({ label: t, value: t }))}
          onChange={(newValues: any) =>
            update("tags", (newValues || []).map((v: any) => v.value))
          }
          placeholder="Select or type a tag…"
          isDisabled={disabled}
          className="w-full"
        />
      </div>

      {/* Title */}
      <div>
        <label className={labelCls}>
          Study Title <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          disabled={disabled}
          value={value.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder="e.g. Phase III Study of Novel JAK Inhibitor in Rheumatoid Arthritis"
          className={inputCls}
        />
      </div>

      {/* Indication */}
      <div>
        <label className={labelCls}>
          Indication <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          disabled={disabled}
          value={value.indication}
          onChange={(e) => update("indication", e.target.value)}
          placeholder="e.g. Rheumatoid Arthritis"
          className={inputCls}
        />
      </div>

      {/* Description */}
      <div>
        <label className={labelCls}>
          Description <span className="text-red-400">*</span>
        </label>
        <textarea
          disabled={disabled}
          value={value.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="Describe the trial, what you're seeking, eligibility criteria…"
          rows={4}
          className={`${inputCls} resize-none`}
        />
      </div>

      {/* Trial details 2×2 grid */}
      <div>
        <label className={labelCls}>Trial Details</label>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Target Enrollment</label>
            <input
              type="text"
              disabled={disabled}
              value={value.targetEnrollment}
              onChange={(e) => update("targetEnrollment", e.target.value)}
              placeholder="e.g. 1,200"
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Expected Start</label>
            <input
              type="text"
              disabled={disabled}
              value={value.startDate}
              onChange={(e) => update("startDate", e.target.value)}
              placeholder="e.g. Q3 2026"
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Study Duration</label>
            <input
              type="text"
              disabled={disabled}
              value={value.studyDuration}
              onChange={(e) => update("studyDuration", e.target.value)}
              placeholder="e.g. 24 months"
              className={inputCls}
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Site Compensation</label>
            <input
              type="text"
              disabled={disabled}
              value={value.siteCompensation}
              onChange={(e) => update("siteCompensation", e.target.value)}
              placeholder="e.g. $3,500 / patient"
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {/* Target Regions */}
      <div>
        <label className={labelCls}>Target Regions</label>
        <div className="flex flex-wrap gap-1.5">
          {REGION_PRESETS.map((region) => (
            <button
              key={region}
              type="button"
              disabled={disabled}
              onClick={() => toggleRegion(region)}
              className={`px-2.5 py-1 text-xs rounded-full border font-medium transition-colors ${
                value.regions.includes(region)
                  ? "bg-teal-600 text-white border-teal-600"
                  : "bg-white text-gray-600 border-gray-300 hover:border-teal-400 hover:text-teal-600"
              }`}
            >
              {region}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
