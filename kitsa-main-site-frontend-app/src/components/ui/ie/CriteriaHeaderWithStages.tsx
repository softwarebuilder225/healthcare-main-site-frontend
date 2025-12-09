import React from "react";
import Link from "next/link";

interface IEStage {
  stage_id: string;
  stage_name: string;
  is_current: boolean;
  is_completed: boolean;
  route: string;
}

interface CriteriaHeaderWithStagesProps {
  trialId: number;
  trialIdentifier: string | null;
  currentStage: "split" | "map" | "interim";
  split_yn?: boolean;
  query_mapped_yn?: boolean;
  actions?: React.ReactNode; // Optional action buttons
}

export interface TrialInfoSimple {
  trial_identifier: string;
  split_yn: boolean;
  query_mapped_yn: boolean;
}

export default function CriteriaHeaderWithStages({
  trialId,
  trialIdentifier,
  currentStage,
  split_yn = false,
  query_mapped_yn = false,
  actions,
}: CriteriaHeaderWithStagesProps) {
  const ieStages: IEStage[] = [
    {
      stage_id: "split",
      stage_name: "Split",
      is_current: currentStage === "split",
      is_completed: split_yn,
      route: `/kitsa-admin/manage-ie/source/${trialId}/split`,
    },
    {
      stage_id: "query",
      stage_name: "Query Mapping",
      is_current: currentStage === "map",
      is_completed: query_mapped_yn,
      route: `/kitsa-admin/manage-ie/source/${trialId}/map`,
    },
    {
      stage_id: "interim",
      stage_name: "Interim Criteria",
      is_current: currentStage === "interim",
      is_completed: false,
      route: `/kitsa-admin/manage-ie/source/${trialId}/interim`,
    },
  ];

  const getStageIcon = (stageId: string) => {
    switch (stageId) {
      case "split":
        return (
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M16 3h5v5" />
            <path d="M8 3H3v5" />
            <path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3" />
            <path d="m15 9 6-6" />
          </svg>
        );
      case "query":
        return (
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
        );
      case "interim":
        return (
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex justify-between items-center mb-6">
      <div className="flex items-center gap-4">
        <div className="text-lg font-normal text-gray-900">
          {trialIdentifier || `Trial ${trialId}`}
        </div>

        {/* IE Processing Stages */}
        <div className="p-1 rounded-xl bg-gray-50">
          <div className="flex items-center gap-1">
            {ieStages.map((stage, idx) => (
              <React.Fragment key={stage.stage_id}>
                <Link
                  href={stage.route}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5 ${
                    stage.is_current
                      ? "bg-white text-blue-500 shadow-sm"
                      : stage.is_completed
                      ? "bg-white text-gray-600 hover:text-blue-500"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  {getStageIcon(stage.stage_id)}
                  {stage.stage_name}
                </Link>
                {idx < ieStages.length - 1 && (
                  <div className="w-4 flex items-center justify-center">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-gray-400"
                    >
                      <polyline points="9 6 15 12 9 18" />
                    </svg>
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Optional Action Buttons */}
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}
