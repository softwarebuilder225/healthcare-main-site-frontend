import React, { useState } from "react";
import {
  CloseOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  MinusCircleOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import MainCard from "@/components/ui/MainCard";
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
        return <SyncOutlined spin className="text-blue-600" />;
      case "queued":
        return <ClockCircleOutlined className="text-yellow-600" />;
      case "cancelled":
        return <MinusCircleOutlined className="text-gray-600" />;
      case "timeout":
        return <ClockCircleOutlined className="text-orange-600" />;
      default:
        return <ClockCircleOutlined className="text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "failed":
        return "bg-red-100 text-red-700";
      case "running":
        return "bg-blue-100 text-blue-700";
      case "queued":
        return "bg-yellow-100 text-yellow-700";
      case "cancelled":
        return "bg-gray-100 text-gray-700";
      case "timeout":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-gray-100 text-gray-700";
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden text-sm">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2 border-b">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">Run #{runDetails.id}</h2>
            <span
              className={`px-2 py-0.5 rounded text-xs font-medium flex items-center gap-1 ${getStatusColor(
                runDetails.status
              )}`}
            >
              {getStatusIcon(runDetails.status)}
              {runDetails.status.toUpperCase()}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined />
          </button>
        </div>

        {/* Content */}
        <div className="max-h-[80vh] overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <LoadingOutlined className="text-4xl text-blue-600" spin />
            </div>
          ) : (
            <>
              {/* Overview Section */}
              <MainCard className="p-3" border>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <div className="text-gray-500 text-xs">Pipeline</div>
                    <div className="font-medium">
                      {runDetails.pipeline_name}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500 text-xs">Owner</div>
                    <div>{runDetails.run_owner || "System"}</div>
                  </div>
                  <div>
                    <div className="text-gray-500 text-xs">Run Count</div>
                    <div>{runDetails.run_count || 0}</div>
                  </div>
                  <div>
                    <div className="text-gray-500 text-xs">Started</div>
                    <div>
                      {runDetails.started_at
                        ? formatRelativeTime(runDetails.started_at)
                        : "-"}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500 text-xs">Completed</div>
                    <div>
                      {runDetails.completed_at
                        ? formatRelativeTime(runDetails.completed_at)
                        : "-"}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500 text-xs">Duration</div>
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
              </MainCard>

              {/* Resource Config */}
              {runDetails.run_config?.resource_config && (
                <MainCard className="p-3" border>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-gray-500 text-xs">CPU</div>
                      <div>
                        {runDetails.run_config.resource_config.cpu} units
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-xs">Memory</div>
                      <div>
                        {runDetails.run_config.resource_config.memory} MB
                      </div>
                    </div>
                  </div>
                </MainCard>
              )}

              {/* Common Parameters */}
              {common.length > 0 && (
                <MainCard className="p-3" border>
                  <div className="mb-2 font-semibold text-gray-700">
                    Common Parameters
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {common.map((param) => (
                      <div
                        key={param.id}
                        className="border rounded p-2 bg-gray-50"
                      >
                        <div className="text-xs text-gray-500">
                          {param.name}
                        </div>
                        <div className="text-sm mt-0.5">
                          {getParamValue(param.name)}
                        </div>
                      </div>
                    ))}
                  </div>
                </MainCard>
              )}

              {/* Pipeline Stages */}
              {runDetails.stages && runDetails.stages.length > 0 && (
                <MainCard className="p-3" border>
                  <div className="mb-2 font-semibold text-gray-700">
                    Pipeline Stages
                  </div>
                  <div className="space-y-2">
                    {runDetails.stages.map((stage) => (
                      <div
                        key={stage.id}
                        className="border rounded p-2 bg-gray-50"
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
                            <div className="text-gray-500">Started</div>
                            <div>
                              {stage.started_at
                                ? formatRelativeTime(stage.started_at)
                                : "-"}
                            </div>
                          </div>
                          <div>
                            <div className="text-gray-500">Completed</div>
                            <div>
                              {stage.completed_at
                                ? formatRelativeTime(stage.completed_at)
                                : "-"}
                            </div>
                          </div>
                          <div>
                            <div className="text-gray-500">Duration</div>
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
                            <div className="text-xs font-semibold text-gray-600 mb-1">
                              Stage Parameters
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                              {byStage[stage.pipeline_stage_key].map(
                                (param) => (
                                  <div
                                    key={param.id}
                                    className="border rounded p-2 bg-gray-50"
                                  >
                                    <div className="text-xs text-gray-500">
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
                                    <div className="text-gray-500">{key}</div>
                                    <div>{String(value)}</div>
                                  </div>
                                )
                              )}
                            </div>
                          )}
                      </div>
                    ))}
                  </div>
                </MainCard>
              )}

              {/* Error Details */}
              {runDetails.error_details && (
                <MainCard className="p-3" border>
                  <div className="text-sm font-semibold text-red-600 mb-2">
                    Error Details
                  </div>
                  <pre className="bg-red-50 p-2 rounded text-xs text-red-700 max-h-40 overflow-auto border border-red-200">
                    {JSON.stringify(runDetails.error_details, null, 2)}
                  </pre>
                </MainCard>
              )}

              {/* Notes */}
              {runDetails.notes && (
                <MainCard className="p-3" border>
                  <div className="font-semibold mb-1">Notes</div>
                  <div className="text-sm text-gray-700">
                    {runDetails.notes}
                  </div>
                </MainCard>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
