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
import { PipelineRun, PipelineRunStatus } from "@/types/pipelines";
import { formatDate } from "@/utils/datetime";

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

  const fetchRunDetails = async (id: string) => {
    setLoading(true);
    try {
      // Replace with your actual API call
      // const response = await getPipelineRunDetails(id);
      // setRunDetails(response.data);

      // Temporary mock - remove this and uncomment above
      console.log("Fetching details for run:", id);
    } catch (error) {
      console.error("Failed to fetch run details:", error);
    } finally {
      setLoading(false);
    }
  };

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

  // Group parameters by common vs stage-specific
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

    // Check common params
    if (runDetails.run_config.payload.common?.[paramName]) {
      return runDetails.run_config.payload.common[paramName];
    }

    // Check stage-specific params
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold">
              Pipeline Run #{runDetails.id}
            </h2>
            {runDetails && (
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(
                  runDetails.status
                )}`}
              >
                {getStatusIcon(runDetails.status)}
                {runDetails.status.toUpperCase()}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Content */}
        <div className="max-h-[70vh] overflow-y-auto p-6">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <LoadingOutlined className="text-4xl text-blue-600" spin />
            </div>
          ) : runDetails ? (
            <div className="space-y-6">
              {/* Run Overview */}
              <MainCard className="p-4" border>
                <h3 className="text-base font-semibold mb-4">Run Overview</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">
                      Pipeline Name
                    </div>
                    <div className="font-medium">
                      {runDetails.pipeline_name}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {runDetails.pipeline_id}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Run Owner</div>
                    <div className="font-medium">
                      {runDetails.run_owner || "System"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Started At</div>
                    <div className="font-medium">
                      {runDetails.started_at
                        ? formatDate(runDetails.started_at)
                        : "Not started"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">
                      Completed At
                    </div>
                    <div className="font-medium">
                      {runDetails.completed_at
                        ? formatDate(runDetails.completed_at)
                        : "-"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Duration</div>
                    <div className="font-medium">
                      {runDetails.started_at && runDetails.completed_at
                        ? formatDuration(
                            runDetails.started_at,
                            runDetails.completed_at
                          )
                        : "-"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Run Count</div>
                    <div className="font-medium">
                      {runDetails.run_count || 0}
                    </div>
                  </div>
                </div>
              </MainCard>

              {/* Resource Configuration */}
              {runDetails.run_config?.resource_config && (
                <MainCard className="p-4" border>
                  <h3 className="text-base font-semibold mb-4">
                    Resource Configuration
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">CPU</div>
                      <div className="font-medium">
                        {runDetails.run_config.resource_config.cpu} units
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Memory</div>
                      <div className="font-medium">
                        {runDetails.run_config.resource_config.memory} MB
                      </div>
                    </div>
                  </div>
                </MainCard>
              )}

              {/* Common Parameters */}
              {common.length > 0 && (
                <MainCard className="p-4" border>
                  <h3 className="text-base font-semibold mb-4">
                    Common Parameters
                  </h3>
                  <div className="space-y-3">
                    {common.map((param) => (
                      <div
                        key={param.id}
                        className="border-b border-gray-100 last:border-0 pb-3 last:pb-0"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="font-medium text-sm">
                              {param.name}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Type:{" "}
                              <span className="px-2 py-0.5 bg-gray-100 rounded text-xs">
                                {param.param_type}
                              </span>
                              {param.default && (
                                <span className="ml-2">
                                  Default: {param.default}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-sm font-semibold text-blue-600">
                            {getParamValue(param.name)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </MainCard>
              )}

              {/* Pipeline Stages */}
              {runDetails.stages && runDetails.stages.length > 0 && (
                <MainCard className="p-4" border>
                  <h3 className="text-base font-semibold mb-4">
                    Pipeline Stages
                  </h3>
                  <div className="space-y-4">
                    {runDetails.stages.map((stage, index) => (
                      <div key={stage.id} className="relative pl-8">
                        {/* Timeline connector */}
                        {index !== runDetails.stages.length - 1 && (
                          <div className="absolute left-3 top-8 bottom-0 w-0.5 bg-gray-200" />
                        )}

                        {/* Timeline dot */}
                        <div className="absolute left-0 top-1 w-6 h-6 flex items-center justify-center">
                          {getStatusIcon(stage.stage_status)}
                        </div>

                        {/* Stage content */}
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <div className="font-semibold text-base">
                                {stage.pipeline_stage_name}
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                Key: {stage.pipeline_stage_key} | Order:{" "}
                                {stage.stage_order}
                              </div>
                            </div>
                            <span
                              className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                                stage.stage_status
                              )}`}
                            >
                              {stage.stage_status.toUpperCase()}
                            </span>
                          </div>

                          <div className="grid grid-cols-3 gap-3 text-xs bg-white p-3 rounded border">
                            <div>
                              <div className="text-gray-500 mb-1">Started</div>
                              <div className="font-medium">
                                {stage.started_at
                                  ? formatDate(stage.started_at)
                                  : "Not started"}
                              </div>
                            </div>
                            <div>
                              <div className="text-gray-500 mb-1">
                                Completed
                              </div>
                              <div className="font-medium">
                                {stage.completed_at
                                  ? formatDate(stage.completed_at)
                                  : "-"}
                              </div>
                            </div>
                            <div>
                              <div className="text-gray-500 mb-1">Duration</div>
                              <div className="font-medium">
                                {stage.started_at && stage.completed_at
                                  ? formatDuration(
                                      stage.started_at,
                                      stage.completed_at
                                    )
                                  : "-"}
                              </div>
                            </div>
                          </div>

                          {/* Stage-specific parameters */}
                          {byStage[stage.pipeline_stage_key] &&
                            byStage[stage.pipeline_stage_key].length > 0 && (
                              <div className="mt-3">
                                <div className="text-xs font-semibold text-gray-600 mb-2">
                                  Stage Parameters
                                </div>
                                <div className="space-y-2">
                                  {byStage[stage.pipeline_stage_key].map(
                                    (param) => (
                                      <div
                                        key={param.id}
                                        className="flex justify-between items-center text-xs bg-blue-50 p-2 rounded"
                                      >
                                        <div>
                                          <span className="font-medium">
                                            {param.name}
                                          </span>
                                          <span className="text-gray-500 ml-2">
                                            ({param.param_type})
                                          </span>
                                        </div>
                                        <div className="font-semibold text-blue-600">
                                          {getParamValue(param.name)}
                                        </div>
                                      </div>
                                    )
                                  )}
                                </div>
                              </div>
                            )}

                          {stage.run_count > 0 && (
                            <div className="mt-2 text-xs text-gray-500">
                              Run Count: {stage.run_count}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </MainCard>
              )}

              {/* Error Details */}
              {runDetails.error_details && (
                <MainCard className="p-4" border>
                  <h3 className="text-base font-semibold mb-4 text-red-600">
                    Error Details
                  </h3>
                  <pre className="text-xs bg-red-50 p-3 rounded overflow-auto max-h-48 text-red-700 border border-red-200">
                    {JSON.stringify(runDetails.error_details, null, 2)}
                  </pre>
                </MainCard>
              )}

              {/* Notes */}
              {runDetails.notes && (
                <MainCard className="p-4" border>
                  <h3 className="text-base font-semibold mb-4">Notes</h3>
                  <div className="text-sm text-gray-700">
                    {runDetails.notes}
                  </div>
                </MainCard>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              No details available
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
