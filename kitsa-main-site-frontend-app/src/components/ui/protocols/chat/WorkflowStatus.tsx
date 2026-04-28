import React from "react";
import { CheckCircleOutlined, EyeOutlined } from "@ant-design/icons";
import { WorkflowStage } from "@/types/protocol-agent";

interface WorkflowStatusProps {
  workflowStages: WorkflowStage[];
}
export default function WorkflowStatus({
  workflowStages,
}: WorkflowStatusProps) {
  const getStageIcon = (stageType: string) => {
    switch (stageType) {
      case "author":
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
      case "review":
        return <EyeOutlined className="text-xs" />;
      case "approve":
        return <CheckCircleOutlined className="text-xs" />;
      default:
        null;
    }
  };
  return (
    <div className="p-1 rounded-xl bg-background">
      <div className="flex items-center gap-1">
        {workflowStages.map((stage, idx) => (
          <React.Fragment key={idx}>
            <div
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5 ${
                stage.is_current
                  ? "bg-card text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {getStageIcon(stage.stage_type)}
              {stage.stage_name}
            </div>
            {idx < workflowStages.length - 1 && (
              <div className="w-4">
                <div className={`h-full w-0`}>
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
                    <polyline points="9 6 15 12 9 18" />
                  </svg>
                </div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
