import React, { useState } from "react";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  MinusCircleOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import { FileText } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { PipelineRun } from "@/types/pipelines";
import { formatRelativeTime } from "@/utils";

interface RunDetailsModalProps {
  runDetails: PipelineRun;
  isOpen: boolean;
  onClose: () => void;
}

export default function RunDetailsModal({
  runDetails,
  isOpen,
  onClose,
}: RunDetailsModalProps) {
  const [loading, setLoading] = useState(false);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircleOutlined className="text-green-600" />;
      case "failed":
        return <CloseCircleOutlined className="text-red-600" />;
      case "running":
        return <SyncOutlined spin className="text-primary" />;
      case "queued":
        return <ClockCircleOutlined className="text-yellow-600" />;
      case "cancelled":
        return <MinusCircleOutlined className="text-muted-foreground" />;
      case "timeout":
        return <ClockCircleOutlined className="text-orange-600" />;
      default:
        return <ClockCircleOutlined className="text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "failed":
        return "bg-red-100 text-red-700";
      case "running":
        return "bg-primary/10 text-primary";
      case "queued":
        return "bg-yellow-100 text-yellow-700";
      case "cancelled":
        return "bg-muted text-foreground";
      case "timeout":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-muted text-foreground";
    }
  };

  const formatDuration = (startedAt: string, completedAt?: string) => {
    const start = new Date(startedAt);
    const end = completedAt ? new Date(completedAt) : new Date();
    const durationMs = end.getTime() - start.getTime();

    const seconds = Math.floor(durationMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const getParametersByStage = () => {
    if (!runDetails?.parameters) return { common: [], byStage: {} };

    const common = runDetails.parameters.filter(
      (param) => !param.stages || param.stages.length === 0
    );

    const byStage: Record<string, typeof runDetails.parameters> = {};
    runDetails.parameters.forEach((param) => {
      if (param.stages && param.stages.length > 0) {
        param.stages.forEach((stage) => {
          if (!byStage[stage.stage_id]) {
            byStage[stage.stage_id] = [];
          }
          byStage[stage.stage_id].push(param);
        });
      }
    });

    return { common, byStage };
  };

  const getParamValue = (paramName: string) => {
    if (!runDetails?.run_config?.payload) return "N/A";

    if (runDetails.run_config.payload.common?.[paramName]) {
      return runDetails.run_config.payload.common[paramName];
    }

    for (const stageKey in runDetails.run_config.payload) {
      if (
        stageKey !== "common" &&
        runDetails.run_config.payload[stageKey]?.[paramName]
      ) {
        return runDetails.run_config.payload[stageKey][paramName];
      }
    }

    return "N/A";
  };

  const { common, byStage } = runDetails
    ? getParametersByStage()
    : { common: [], byStage: {} };

  if (!isOpen) return null;

  const titleWithStatus = (
    <div className="flex items-center gap-2">
      <span>Run #{runDetails.id}</span>
      <span
        className={`px-2 py-0.5 rounded text-xs font-medium flex items-center gap-1 ${getStatusColor(
          runDetails.status
        )}`}
      >
        {getStatusIcon(runDetails.status)}
        {runDetails.status.toUpperCase()}
      </span>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Run #${runDetails.id}`}
      headerIcon={<FileText className="h-5 w-5" />}
      size="xl"
      bodyClassName="p-4"
    >
      <div className="space-y-3 text-sm">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <LoadingOutlined className="text-4xl text-primary" spin />
            </div>
          ) : (
            <>
              {/* Overview Section */}
              <div className="border border-border rounded-lg p-3">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <div className="text-muted-foreground text-xs">Pipeline</div>
                    <div className="font-medium">
                      {runDetails.pipeline_name}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs">Owner</div>
                    <div>{runDetails.run_owner || "System"}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs">Run Count</div>
                    <div>{runDetails.run_count || 0}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs">Started</div>
                    <div>
                      {runDetails.started_at
                        ? formatRelativeTime(runDetails.started_at)
                        : "-"}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs">Completed</div>
                    <div>
                      {runDetails.completed_at
                        ? formatRelativeTime(runDetails.completed_at)
                        : "-"}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs">Duration</div>
                    <div>
                      {runDetails.started_at && runDetails.completed_at
                        ? formatDuration(
                            runDetails.started_at,
                            runDetails.completed_at
                          )
                        : "-"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Resource Config */}
              {runDetails.run_config?.resource_config && (
                <div className="border border-border rounded-lg p-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-muted-foreground text-xs">CPU</div>
                      <div>
                        {runDetails.run_config.resource_config.cpu} units
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground text-xs">Memory</div>
                      <div>
                        {runDetails.run_config.resource_config.memory} MB
                      </div>
                    </div>
                  </div>
              </div>
              )}

              {/* Common Parameters */}
              {common.length > 0 && (
                <div className="border border-border rounded-lg p-3">
                  <div className="mb-2 font-semibold text-foreground">
                    Common Parameters
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {common.map((param) => (
                      <div
                        key={param.id}
                        className="border rounded p-2 bg-background"
                      >
                        <div className="text-xs text-muted-foreground">
                          {param.name}
                        </div>
                        <div className="text-sm mt-0.5">
                          {getParamValue(param.name)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Pipeline Stages */}
              {runDetails.stages && runDetails.stages.length > 0 && (
                <div className="border border-border rounded-lg p-3">
                  <div className="mb-2 font-semibold text-foreground">
                    Pipeline Stages
                  </div>
                  <div className="space-y-2">
                    {runDetails.stages.map((stage) => (
                      <div
                        key={stage.id}
                        className="border rounded p-2 bg-background"
                      >
                        <div className="flex justify-between items-center">
                          <div className="font-medium">
                            {stage.pipeline_stage_name}
                          </div>
                          <span
                            className={`px-2 py-0.5 text-xs rounded ${getStatusColor(
                              stage.stage_status
                            )}`}
                          >
                            {stage.stage_status.toUpperCase()}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs mt-2">
                          <div>
                            <div className="text-muted-foreground">Started</div>
                            <div>
                              {stage.started_at
                                ? formatRelativeTime(stage.started_at)
                                : "-"}
                            </div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">Completed</div>
                            <div>
                              {stage.completed_at
                                ? formatRelativeTime(stage.completed_at)
                                : "-"}
                            </div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">Duration</div>
                            <div>
                              {stage.started_at && stage.completed_at
                                ? formatDuration(
                                    stage.started_at,
                                    stage.completed_at
                                  )
                                : "-"}
                            </div>
                          </div>
                        </div>

                        {/* Stage-specific params */}
                        {byStage[stage.pipeline_stage_key]?.length > 0 && (
                          <div className="mt-2">
                            <div className="text-xs font-semibold text-muted-foreground mb-1">
                              Stage Parameters
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                              {byStage[stage.pipeline_stage_key].map(
                                (param) => (
                                  <div
                                    key={param.id}
                                    className="border rounded p-2 bg-background"
                                  >
                                    <div className="text-xs text-muted-foreground">
                                      {param.name}
                                    </div>
                                    <div className="text-sm mt-0.5">
                                      {getParamValue(param.name)}
                                    </div>
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        )}
                        {stage.details &&
                          Object.entries(stage.details).length > 0 && (
                            <div className="grid grid-cols-3 gap-2 text-xs mt-2">
                              {Object.entries(stage.details).map(
                                ([key, value]) => (
                                  <div key={key}>
                                    <div className="text-muted-foreground">{key}</div>
                                    <div>{String(value)}</div>
                                  </div>
                                )
                              )}
                            </div>
                          )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Error Details */}
              {runDetails.error_details && (
                <div className="border border-border rounded-lg p-3">
                  <div className="text-sm font-semibold text-red-600 mb-2">
                    Error Details
                  </div>
                  <pre className="bg-red-50 p-2 rounded text-xs text-red-700 max-h-40 overflow-auto border border-red-200">
                    {JSON.stringify(runDetails.error_details, null, 2)}
                  </pre>
                </div>
              )}

              {/* Notes */}
              {runDetails.notes && (
                <div className="border border-border rounded-lg p-3">
                  <div className="font-semibold mb-1">Notes</div>
                  <div className="text-sm text-foreground">
                    {runDetails.notes}
                  </div>
                </div>
              )}
            </>
          )}
      </div>
    </Modal>
  );
}
