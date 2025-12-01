import React, { useEffect, useState } from "react";

import { CloseOutlined } from "@ant-design/icons";
import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";

import { ParameterConfigurator } from "@/components/ui/kitsa-admin/pipelines";
import {
  Parameter,
  PipelineDefinition,
  StageReference,
} from "@/types/pipelines";

// Initialize the countries library
countries.registerLocale(en);

// Add/Edit Organization Modal Component
export default function PipelineParameterModal({
  isOpen,
  onClose,
  definition,
  loading,
  setLoading,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  definition: PipelineDefinition;
  onSave: (data: Parameter[]) => void;
  loading: boolean;
  setLoading: (val: boolean) => void;
}) {
  const [parameters, setParameters] = useState<Parameter[]>([]);

  // Message state
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  useEffect(() => {
    setParameters(definition.parameters);
  }, [definition]);

  const onSubmit = async (data: Parameter[]) => {
    setLoading(true);

    try {
      await onSave(data);

      onClose();
    } catch (error) {
      let errorMessage = `Failed to configure pipeline parameters. Please try again.`;

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes("network")) {
          errorMessage =
            "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes("validation")) {
          errorMessage =
            "Please check your pipeline parameters information and try again.";
        } else if (error.message.toLowerCase().includes("duplicate")) {
          errorMessage =
            "An pipeline parameters with this name already exists.";
        } else if (error.message.toLowerCase().includes("permission")) {
          errorMessage = "You don't have permission to perform this action.";
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header - Fixed */}
        <div className="flex items-center justify-between p-6 border-b flex-shrink-0">
          <h2 className="text-xl font-semibold">{`Configure parameters for ${definition.pipeline_id}`}</h2>
          <button
            onClick={() => onClose()}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Pipeline Information - Scrollable */}
        <div className="overflow-y-auto flex-1">
          <MainCard className="p-6" border={true}>
            <ParameterConfigurator
              parameters={parameters}
              stageOptions={definition.stages.map(
                (item) =>
                  ({ id: item.id, stage_id: item.stage_id } as StageReference)
              )}
              onChange={setParameters}
              disabled={loading}
            />
          </MainCard>
        </div>

        {/* Modal Footer - Fixed */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50 flex-shrink-0">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={loading}
          />
          <Button
            title={loading ? "Saving changes..." : "Save Changes"}
            variant="secondary"
            size="large"
            onClick={() => {
              onSubmit(parameters);
            }}
            disabled={loading}
          />
        </div>
      </div>
    </div>
  );
}
